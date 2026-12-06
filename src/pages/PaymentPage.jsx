import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MdCheckCircle } from 'react-icons/md';

import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { getCurrentUser } from '../utils/watchlist';
import { safeGetJSON, safeSetJSON } from '../utils/storage';

const ADMIN_FEE = 3000;

const VOUCHERS = {
  CHILL10: 0.1,
  HEMAT20: 0.2,
};

const PAYMENT_METHODS = [
  { id: 'kartu', name: 'Kartu Debit/Kredit', desc: 'Visa, Mastercard, JCB' },
  { id: 'bca-va', name: 'BCA Virtual Account', desc: 'Bayar via ATM / mobile banking' },
];

const formatRupiah = (value) => `Rp${value.toLocaleString('id-ID')}`;

const PaymentPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const plan = location.state?.plan || {
    id: 'individual',
    name: 'Individual',
    price: 49900,
    period: 'bln',
  };

  const [paymentMethod, setPaymentMethod] = useState('kartu');
  const [voucherCode, setVoucherCode] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [voucherError, setVoucherError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const discount = useMemo(() => {
    if (!appliedVoucher) return 0;
    return Math.floor(plan.price * appliedVoucher);
  }, [appliedVoucher, plan.price]);

  const total = plan.price - discount + ADMIN_FEE;

  const handleApplyVoucher = () => {
    const code = voucherCode.trim().toUpperCase();
    if (!code) {
      setVoucherError('Masukkan kode voucher');
      setAppliedVoucher(null);
      return;
    }
    if (VOUCHERS[code]) {
      setAppliedVoucher(VOUCHERS[code]);
      setVoucherError('');
    } else {
      setAppliedVoucher(null);
      setVoucherError('Kode voucher tidak valid');
    }
  };

  const handlePayment = () => {
    setIsProcessing(true);

    setTimeout(() => {
      // Update status langganan user di localStorage
      const activeUser = getCurrentUser();
      if (activeUser) {
        const updatedUser = {
          ...activeUser,
          isSubscribed: true,
          subscriptionPlan: plan.name,
          subscriptionPrice: plan.price,
        };
        safeSetJSON('current_user', updatedUser);

        const usersList = safeGetJSON('users_list', []) || [];
        safeSetJSON(
          'users_list',
          usersList.map((user) =>
            user.email === updatedUser.email ? updatedUser : user,
          ),
        );
      }

      setIsProcessing(false);
      setIsSuccess(true);
      setTimeout(() => navigate('/profile'), 2000);
    }, 1200);
  };

  if (isSuccess) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#181A1C] px-4 text-center text-white">
        <MdCheckCircle className="h-16 w-16 text-green-500" />
        <h1 className="text-2xl font-bold">Pembayaran Berhasil!</h1>
        <p className="text-sm text-gray-400">
          Paket {plan.name} Anda sudah aktif. Mengalihkan ke halaman profil...
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#181A1C] text-white">
      <Navbar />

      <main className="mx-auto w-full max-w-[1100px] flex-1 px-4 py-8 md:px-8">
        <h1 className="mb-8 text-2xl font-bold md:text-3xl">
          Ringkasan Pembayaran
        </h1>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Kiri: Ringkasan Paket */}
          <section className="rounded-2xl border border-gray-800 bg-[#22282A] p-6">
            <h2 className="mb-4 text-lg font-bold">Paket Dipilih</h2>
            <div className="flex items-center justify-between rounded-xl bg-[#181A1C] p-4">
              <div>
                <h3 className="font-bold">{plan.name}</h3>
                <p className="text-xs text-gray-400">
                  Langganan bulanan • {plan.period}
                </p>
              </div>
              <p className="text-lg font-extrabold text-primary-300">
                {formatRupiah(plan.price)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/langganan')}
              className="mt-4 text-xs text-primary-300 hover:underline"
            >
              Ganti Paket
            </button>
          </section>

          {/* Kanan: Metode Bayar + Voucher + Ringkasan */}
          <div className="flex flex-col gap-6">
            <section className="rounded-2xl border border-gray-800 bg-[#22282A] p-6">
              <h2 className="mb-4 text-lg font-bold">Metode Pembayaran</h2>
              <div className="flex flex-col gap-3">
                {PAYMENT_METHODS.map((method) => (
                  <label
                    key={method.id}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                      paymentMethod === method.id
                        ? 'border-primary-300 bg-primary-300/10'
                        : 'border-gray-700 hover:border-gray-500'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment-method"
                      value={method.id}
                      checked={paymentMethod === method.id}
                      onChange={() => setPaymentMethod(method.id)}
                      className="accent-primary-300"
                    />
                    <div>
                      <p className="text-sm font-bold">{method.name}</p>
                      <p className="text-xs text-gray-400">{method.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-gray-800 bg-[#22282A] p-6">
              <h2 className="mb-4 text-lg font-bold">Voucher</h2>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={voucherCode}
                  onChange={(e) => setVoucherCode(e.target.value)}
                  placeholder="Masukkan kode voucher"
                  className="w-full rounded-lg border border-gray-700 bg-[#181A1C] px-4 py-2.5 text-sm outline-none focus:border-primary-300"
                />
                <button
                  type="button"
                  onClick={handleApplyVoucher}
                  className="shrink-0 rounded-lg bg-primary-300 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-primary-400"
                >
                  Gunakan
                </button>
              </div>
              {voucherError && (
                <p className="mt-2 text-xs text-red-400">{voucherError}</p>
              )}
              {appliedVoucher && (
                <p className="mt-2 text-xs text-green-400">
                  Voucher berhasil digunakan ({Math.round(appliedVoucher * 100)}% diskon)
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-gray-800 bg-[#22282A] p-6">
              <h2 className="mb-4 text-lg font-bold">Ringkasan Transaksi</h2>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between text-gray-300">
                  <dt>Harga Paket</dt>
                  <dd>{formatRupiah(plan.price)}</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-400">
                    <dt>Diskon Voucher</dt>
                    <dd>-{formatRupiah(discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between text-gray-300">
                  <dt>Biaya Admin</dt>
                  <dd>{formatRupiah(ADMIN_FEE)}</dd>
                </div>
                <div className="mt-3 flex justify-between border-t border-gray-700 pt-3 text-base font-bold">
                  <dt>Total Pembayaran</dt>
                  <dd className="text-primary-300">{formatRupiah(total)}</dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={handlePayment}
                disabled={isProcessing}
                className="mt-6 w-full rounded-full bg-primary-300 py-3 text-sm font-bold text-white transition hover:bg-primary-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isProcessing ? 'Memproses...' : `Bayar ${formatRupiah(total)}`}
              </button>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PaymentPage;
