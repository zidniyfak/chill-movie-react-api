import mockAPI from './api';
import { safeGetJSON, safeSetJSON } from '../utils/storage';
import { getCurrentUser } from '../utils/watchlist';
import { store } from '../store/store';
import { updateUserSubscription } from '../store/movieSlice';

const TRANSACTIONS_KEY = 'chill_transactions';
const ADMIN_FEE = 3000;
const EXPIRY_HOURS = 24;

const readTransactions = () => safeGetJSON(TRANSACTIONS_KEY, []) || [];
const writeTransactions = (transactions) =>
  safeSetJSON(TRANSACTIONS_KEY, transactions);

const generateTransactionId = () => {
  const now = new Date();
  const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `INV-CHILL-${ymd}-${rand}`;
};

const randomDigits = (length) =>
  Array.from({ length }, () => Math.floor(Math.random() * 10)).join('');

// Generate nomor VA / kode bayar sesuai metode pembayaran yang dipilih
const generatePayCode = (method) => {
  if (!method) return randomDigits(10);

  switch (method.id) {
    case 'bca':
      return `8808${randomDigits(8)}`;
    case 'mandiri':
      return `8810${randomDigits(8)}`;
    case 'bri':
      return `8820${randomDigits(8)}`;
    case 'bni':
      return `8815${randomDigits(8)}`;
    case 'gopay':
    case 'ovo':
    case 'shopeepay':
      return `08${randomDigits(10)}`;
    case 'credit-card':
      return `**** **** **** ${randomDigits(4)}`;
    default:
      return randomDigits(10);
  }
};

const syncToMockAPI = async (fn, fallback) => {
  try {
    return await fn();
  } catch (error) {
    console.warn('[paymentService] MockAPI sync failed, using localStorage fallback:', error.message);
    return fallback;
  }
};

export const createTransaction = async ({
  plan,
  user,
  paymentMethod,
  voucherCode = null,
  discount = 0,
}) => {
  const now = new Date();
  const planPrice = Number(plan?.price) || 0;
  const safeDiscount = Math.max(0, Math.min(Number(discount) || 0, planPrice));
  const total = planPrice - safeDiscount + ADMIN_FEE;

  const transaction = {
    id: generateTransactionId(),
    plan: {
      id: plan?.id || 'individual',
      name: plan?.name || 'Individual',
      price: planPrice,
      accounts: plan?.accounts || '',
      features: plan?.features || [],
    },
    userId: user?.id || null,
    userName: user?.name || user?.username || user?.email || 'User',
    paymentMethod: paymentMethod || null,
    planPrice,
    voucherCode,
    discount: safeDiscount,
    adminFee: ADMIN_FEE,
    total,
    payCode: generatePayCode(paymentMethod),
    payCodeType: paymentMethod?.type || 'va',
    status: 'pending',
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + EXPIRY_HOURS * 60 * 60 * 1000).toISOString(),
  };

  const transactions = readTransactions();
  transactions.unshift(transaction);
  writeTransactions(transactions);

  await syncToMockAPI(
    () => mockAPI.post('/transactions', transaction),
    null,
  );

  return transaction;
};

export const getTransactionById = async (id) => {
  const local = readTransactions().find((tx) => tx.id === id);
  if (local) return local;

  try {
    const { data } = await mockAPI.get(`/transactions/${id}`);
    return data;
  } catch {
    console.warn('[paymentService] Transaction not found:', id);
    return null;
  }
};

export const updateTransactionStatus = async (id, newStatus) => {
  const transactions = readTransactions();
  const index = transactions.findIndex((tx) => tx.id === id);
  if (index === -1) return null;

  transactions[index] = {
    ...transactions[index],
    status: newStatus,
    updatedAt: new Date().toISOString(),
  };
  writeTransactions(transactions);

  await syncToMockAPI(
    () => mockAPI.put(`/transactions/${id}`, { status: newStatus }),
    null,
  );

  return transactions[index];
};

export const confirmPaymentAndUpgradeUser = async (id) => {
  const transaction = await getTransactionById(id);
  if (!transaction) {
    throw new Error('Transaksi tidak ditemukan');
  }
  if (transaction.status === 'success') {
    return transaction;
  }

  const updatedTransaction = await updateTransactionStatus(id, 'success');

  const subscriptionData = {
    isSubscribed: true,
    subscriptionPlan: transaction.plan?.name || 'Premium',
    subscriptionPrice: transaction.plan?.price || 0,
  };

  const currentUser = transaction.userId
    ? { ...(getCurrentUser() || {}), id: transaction.userId }
    : getCurrentUser();

  if (currentUser?.id) {
    try {
      await store
        .dispatch(
          updateUserSubscription({
            userId: currentUser.id,
            subscriptionData,
          }),
        )
        .unwrap();
    } catch (error) {
      console.warn('[paymentService] Redux subscription update failed, fallback to localStorage:', error);
      const mergedUser = { ...currentUser, ...subscriptionData };
      safeSetJSON('chill_user', mergedUser);
      const usersList = safeGetJSON('users_list', []) || [];
      safeSetJSON(
        'users_list',
        usersList.map((u) =>
          String(u.id) === String(mergedUser.id) || u.email === mergedUser.email
            ? mergedUser
            : u,
        ),
      );
    }
  } else {
    // Tidak ada user login -> simpan sesi lokal saja
    const mergedUser = { ...(currentUser || {}), ...subscriptionData };
    safeSetJSON('chill_user', mergedUser);
  }

  return updatedTransaction;
};
