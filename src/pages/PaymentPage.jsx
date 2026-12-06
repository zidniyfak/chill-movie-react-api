import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { MdCheckCircle } from 'react-icons/md';

import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import PlanSummaryCard from '../components/payment/PlanSummaryCard';
import { createTransaction } from '../services/paymentService';
import { getCurrentUser } from '../utils/watchlist';

const ADMIN_FEE = 3000;

const PAYMENT_METHODS = [
  {
    id: 'credit-card',
    label: 'Kartu Debit/Kredit',
    type: 'card',
    logos: ['VISA', 'Mastercard', 'JCB', 'Amex'],
  },
  {
    id: 'bca',
    label: 'BCA Virtual Account',
    type: 'va',
    logos: ['BCA'],
  },
];

const VOUCHERS = {
  CHILL10: 0.1,
  HEMAT20: 0.2,
};

const formatRupiah = (value) => `Rp${value.toLocaleString('id-ID')}`;

const PaymentPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.movie);
  const plan = location.state?.plan || {
    id: 'individual',
    name: 'Individual',
    price: 49900,
    accounts: '1 Akun',
    features: ['Tidak ada iklan', 'Kualitas 720p', 'Download konten pilihan'],
  };

  const [selectedMethodId, setSelectedMethodId] = useState('credit-card');
  const [voucherCode, setVoucherCode] = useState('');
  const [appliedVoucherCode, setAppliedVoucherCode] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [voucherError, setVoucherError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const selectedMethod =
    PAYMENT_METHODS.find((m) => m.id === selectedMethodId) || PAYMENT_METHODS[0];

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
      setAppliedVoucherCode('');
      return;
    }
    if (VOUCHERS[code]) {
      setAppliedVoucher(VOUCHERS[code]);
      setAppliedVoucherCode(code);
      setVoucherError('');
    } else {
      setAppliedVoucher(null);
      setAppliedVoucherCode('');
      setVoucherError('Kode voucher tidak valid');
    }
  };

  const handleProceedToPayment = async () => {
    setIsProcessing(true);
    try {
      const displayUser = user || getCurrentUser();
      const transaction = await createTransaction({
        plan,
        user: displayUser,
        paymentMethod: selectedMethod,
        voucherCode: appliedVoucherCode || null,
        discount,
      });
      navigate(`/payment/detail/${transaction.id}`);
    } catch (error) {
      console.error('[PaymentPage] Failed to create transaction:', error);
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-900 text-white">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-8">
        <h1 className="mb-8 text-2xl font-bold sm:text-3xl">
          Ringkasan Pembayaran
        </h1>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Kolom Kiri: Kartu Paket Pilihan */}
          <div className="lg:col-span-4">
            <PlanSummaryCard plan={plan} />
          </div>

          {/* Kolom Kanan: Formulir Transaksi */}
          <div className="lg:col-span-8">
            {/* Metode Pembayaran */}
            <section>
              <h3 className="mb-3 text-sm font-semibold text-zinc-200">
                Metode Pembayaran
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {PAYMENT_METHODS.map((method) => {
                  const isSelected = selectedMethodId === method.id;
                  return (
                    <label
                      key={method.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border bg-zinc-900/60 p-3 transition ${
                        isSelected
                          ? 'border-blue-500'
                          : 'border-zinc-700 hover:border-zinc-500'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment-method"
                        value={method.id}
                        checked={isSelected}
                        onChange={() => setSelectedMethodId(method.id)}
                        className="sr-only"
                      />
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                          isSelected ? 'border-blue-500' : 'border-zinc-500'
                        }`}
                      >
                        {isSelected && (
                          <span className="h-2 w-2 rounded-full bg-blue-500" />
                        )}
                      </span>
                      <div className="flex flex-1 items-center justify-between gap-2">
                        <span className="text-sm font-semibold">
                          {method.label}
                        </span>
                        <span className="flex items-center gap-1">
                          {method.logos.map((logo) => (
                            <span
                              key={logo}
                              className="rounded bg-zinc-800 px-1.5 py-0.5 text-[9px] font-bold text-zinc-300"
                            >
                              {logo}
                            </span>
                          ))}
                        </span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </section>

            {/* Kode Voucher */}
            <section className="mt-6">
              <h3 className="mb-3 text-sm font-semibold text-zinc-200">
                Kode Voucher (Jika ada)
              </h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={voucherCode}
                  onChange={(e) => setVoucherCode(e.target.value)}
                  placeholder="Masukkan kode voucher"
                  className="flex-1 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={handleApplyVoucher}
                  className="cursor-pointer rounded-full bg-zinc-800 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-700"
                >
                  Gunakan
                </button>
              </div>
              {voucherError && (
                <p className="mt-2 text-xs text-red-400">{voucherError}</p>
              )}
              {appliedVoucher && (
                <p className="mt-2 text-xs text-emerald-400">
                  Voucher berhasil digunakan (
                  {Math.round(appliedVoucher * 100)}% diskon)
                </p>
              )}
            </section>

            {/* Ringkasan Transaksi */}
            <section className="mt-6">
              <h3 className="mb-3 text-sm font-semibold text-zinc-200">
                Ringkasan Transaksi
              </h3>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between text-zinc-300">
                  <dt>Paket Premium {plan.name}</dt>
                  <dd>{formatRupiah(plan.price)}</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <dt>Diskon Voucher</dt>
                    <dd>-{formatRupiah(discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between text-zinc-300">
                  <dt>Biaya Admin</dt>
                  <dd>{formatRupiah(ADMIN_FEE)}</dd>
                </div>
                <div className="mt-3 flex justify-between border-t border-zinc-700 pt-3 text-base font-bold text-white">
                  <dt>Total Pembayaran</dt>
                  <dd>{formatRupiah(total)}</dd>
                </div>
              </dl>
            </section>

            {/* Tombol Bayar */}
            <button
              type="button"
              onClick={handleProceedToPayment}
              disabled={isProcessing}
              className="mt-6 flex cursor-pointer items-center gap-2 rounded-full bg-blue-800 px-8 py-2.5 text-sm font-bold text-white shadow-md transition-all hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isProcessing ? 'Memproses...' : 'Bayar'}
              <MdCheckCircle className="h-4 w-4" />
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PaymentPage;
