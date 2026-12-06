import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  MdContentCopy,
  MdCheckCircle,
  MdExpandMore,
  MdExpandLess,
} from 'react-icons/md';

import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import PlanSummaryCard from '../components/payment/PlanSummaryCard';
import {
  getTransactionById,
  confirmPaymentAndUpgradeUser,
} from '../services/paymentService';

const ADMIN_FEE = 3000;

const PAYMENT_STEPS = {
  va: [
    'Buka aplikasi BCA Mobile Banking atau akses BCA Internet Banking.',
    'Login ke akun Anda.',
    'Pilih menu "Transfer" atau "Pembayaran".',
    'Pilih opsi "Virtual Account" atau "Virtual Account Number".',
    'Masukkan nomor virtual account dan jumlah pembayaran, lalu konfirmasi pembayaran.',
  ],
  card: [
    'Pastikan kartu debit/kredit Anda aktif dan memiliki saldo yang cukup.',
    'Siapkan data kartu: nomor kartu, tanggal kedaluwarsa, dan CVV.',
    'Ikuti proses verifikasi 3D Secure dari bank penerbit kartu.',
    'Masukkan kode OTP yang dikirimkan ke nomor HP terdaftar.',
    'Pembayaran akan diproses otomatis setelah verifikasi berhasil.',
  ],
  ewallet: [
    'Buka aplikasi e-wallet Anda dan pastikan saldo mencukupi.',
    'Pilih menu pembayaran tagihan atau scan kode pembayaran.',
    'Masukkan nominal pembayaran sesuai tagihan.',
    'Konfirmasi pembayaran dengan PIN atau biometrik.',
    'Simpan bukti pembayaran yang muncul setelah transaksi berhasil.',
  ],
};

const formatRupiah = (value) => `Rp${value.toLocaleString('id-ID')}`;

const pad = (n) => String(n).padStart(2, '0');

const formatPurchaseDate = (isoString) => {
  if (!isoString) return '-';
  return new Date(isoString).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

const PaymentDetailPage = () => {
  const { transactionId } = useParams();
  const navigate = useNavigate();

  const [transaction, setTransaction] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [remainingMs, setRemainingMs] = useState(null);
  const [copied, setCopied] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [openStep, setOpenStep] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const tx = await getTransactionById(transactionId);
      if (!cancelled) {
        setTransaction(tx);
        setRemainingMs(
          tx ? new Date(tx.expiresAt).getTime() - Date.now() : null,
        );
        setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [transactionId]);

  useEffect(() => {
    const timer = setInterval(
      () => setRemainingMs((prev) => (prev === null ? prev : prev - 1000)),
      1000,
    );
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => setCopied(false), 2500);
      return () => clearTimeout(timer);
    }
  }, [copied]);

  const handleCopy = async () => {
    if (!transaction?.payCode) return;
    try {
      await navigator.clipboard.writeText(transaction.payCode);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = transaction.payCode;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
  };

  const handleCompletePayment = async () => {
    setIsProcessing(true);
    try {
      await confirmPaymentAndUpgradeUser(transactionId);
      setIsSuccess(true);
      setTimeout(() => navigate('/'), 2500);
    } catch (error) {
      console.error('[PaymentDetailPage] Confirm failed:', error);
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col bg-zinc-900 text-white">
        <Navbar />
        <main className="flex flex-1 items-center justify-center">
          <p className="text-sm text-zinc-400">Memuat detail pembayaran...</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (!transaction) {
    return (
      <div className="flex min-h-screen flex-col bg-zinc-900 text-white">
        <Navbar />
        <main className="mx-auto flex w-full max-w-[800px] flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
          <h1 className="text-2xl font-bold">Transaksi Tidak Ditemukan</h1>
          <p className="text-sm text-zinc-400">
            Transaksi dengan ID {transactionId} tidak tersedia atau sudah
            kedaluwarsa.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="cursor-pointer rounded-full bg-white px-6 py-2.5 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
          >
            Kembali ke Beranda
          </button>
        </main>
        <Footer />
      </div>
    );
  }

  const isExpired = remainingMs !== null && remainingMs <= 0;
  const isPaid = transaction.status === 'success';
  const totalSeconds = remainingMs === null ? 0 : Math.max(0, Math.floor(remainingMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const steps =
    PAYMENT_STEPS[transaction.payCodeType] || PAYMENT_STEPS.va;
  const discount = Number(transaction.discount) || 0;

  return (
    <div className="min-h-screen bg-zinc-900 text-white">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-8">
        {/* Countdown Timer Banner */}
        {!isPaid && (
          <div className="mx-auto mb-8 w-full max-w-4xl rounded-xl border border-zinc-700/60 bg-zinc-800/80 p-4 text-center">
            <p className="mb-2 text-xs text-zinc-300">
              Lakukan Pembayaran Sebelum
            </p>
            <div className="flex items-center justify-center gap-2">
              <span className="rounded-md border border-zinc-700 bg-zinc-900 px-4 py-2 font-mono text-sm font-bold text-white">
                {pad(hours)} Jam
              </span>
              <span className="font-mono text-sm font-bold text-zinc-400">:</span>
              <span className="rounded-md border border-zinc-700 bg-zinc-900 px-4 py-2 font-mono text-sm font-bold text-white">
                {pad(minutes)} Menit
              </span>
              <span className="font-mono text-sm font-bold text-zinc-400">:</span>
              <span className="rounded-md border border-zinc-700 bg-zinc-900 px-4 py-2 font-mono text-sm font-bold text-white">
                {pad(seconds)} Detik
              </span>
            </div>
            {isExpired && (
              <p className="mt-2 text-xs font-semibold text-red-400">
                Waktu pembayaran telah habis
              </p>
            )}
          </div>
        )}

        <h1 className="mb-8 text-2xl font-bold sm:text-3xl">
          Ringkasan Pembayaran
        </h1>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Kolom Kiri: Kartu Paket Pilihan */}
          <div className="lg:col-span-4">
            <PlanSummaryCard
              plan={{
                name: transaction.plan?.name,
                price: transaction.plan?.price,
                accounts: transaction.plan?.accounts,
                features: transaction.plan?.features,
              }}
            />
          </div>

          {/* Kolom Kanan: Detail & Instruksi Pembayaran */}
          <div className="lg:col-span-8">
            {/* Metode Pembayaran Aktif */}
            <section>
              <div className="flex items-center gap-3 rounded-lg border border-zinc-700 bg-zinc-900/60 p-3">
                <span className="flex h-4 w-4 items-center justify-center rounded-full border-2 border-blue-500">
                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                </span>
                <span className="text-sm font-semibold">
                  {transaction.paymentMethod?.label || 'Virtual Account'}
                </span>
                {isPaid && (
                  <span className="ml-auto rounded-full bg-emerald-500/20 px-3 py-1 text-[10px] font-bold text-emerald-400">
                    LUNAS
                  </span>
                )}
              </div>
            </section>

            {/* Metadata Pembelian */}
            <section className="mt-6 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Tanggal Pembelian</span>
                <span className="font-semibold text-white">
                  {formatPurchaseDate(transaction.createdAt)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Kode Pembayaran</span>
                <span className="flex items-center gap-2 font-mono font-bold text-white">
                  {transaction.payCode}
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="flex cursor-pointer items-center gap-1 rounded-full bg-zinc-800 px-3 py-1 text-[10px] font-bold text-zinc-300 transition hover:bg-zinc-700"
                  >
                    <MdContentCopy className="h-3 w-3" />
                    Salin
                  </button>
                </span>
              </div>
              {copied && (
                <p className="text-right text-xs text-emerald-400">
                  Kode berhasil disalin!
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
                  <dt>Paket Premium {transaction.plan?.name}</dt>
                  <dd>{formatRupiah(transaction.planPrice)}</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <dt>
                      Diskon Voucher
                      {transaction.voucherCode
                        ? ` (${transaction.voucherCode})`
                        : ''}
                    </dt>
                    <dd>-{formatRupiah(discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between text-zinc-300">
                  <dt>Biaya Admin</dt>
                  <dd>{formatRupiah(transaction.adminFee ?? ADMIN_FEE)}</dd>
                </div>
                <div className="mt-3 flex justify-between border-t border-zinc-700 pt-3 text-base font-bold text-white">
                  <dt>Total Pembayaran</dt>
                  <dd>{formatRupiah(transaction.total)}</dd>
                </div>
              </dl>
            </section>

            {/* Tata Cara Pembayaran (Accordion) */}
            <section className="mt-6">
              <h3 className="mb-3 text-sm font-semibold text-zinc-200">
                Tata Cara Pembayaran
              </h3>
              <div className="overflow-hidden rounded-lg border border-zinc-700">
                {steps.map((step, index) => {
                  const isOpen = openStep === index;
                  return (
                    <div
                      key={step}
                      className={
                        index < steps.length - 1
                          ? 'border-b border-zinc-700'
                          : ''
                      }
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setOpenStep(isOpen ? -1 : index)
                        }
                        className="flex w-full cursor-pointer items-center justify-between gap-3 bg-zinc-900/60 px-4 py-3 text-left text-sm font-semibold text-zinc-200 transition hover:bg-zinc-800"
                        aria-expanded={isOpen}
                      >
                        <span className="flex items-center gap-3">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                            {index + 1}
                          </span>
                          Langkah {index + 1}
                        </span>
                        {isOpen ? (
                          <MdExpandLess className="h-5 w-5 shrink-0 text-zinc-400" />
                        ) : (
                          <MdExpandMore className="h-5 w-5 shrink-0 text-zinc-400" />
                        )}
                      </button>
                      {isOpen && (
                        <div className="bg-zinc-900/40 px-4 py-3 pl-12 text-sm text-zinc-400">
                          {step}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Tombol Bayar */}
            {!isPaid && (
              <button
                type="button"
                onClick={handleCompletePayment}
                disabled={isProcessing || isExpired}
                className="mt-8 cursor-pointer rounded-full bg-blue-800 px-8 py-2.5 text-sm font-bold text-white shadow-md transition-all hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isProcessing
                  ? 'Memproses...'
                  : 'Simulasi Bayar Selesai'}
              </button>
            )}
          </div>
        </div>
      </main>

      {/* Modal Sukses */}
      {isSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="w-full max-w-sm rounded-2xl bg-zinc-900 p-8 text-center shadow-2xl">
            <MdCheckCircle className="mx-auto mb-4 h-16 w-16 text-emerald-500" />
            <h2 className="mb-2 text-xl font-bold">Pembayaran Berhasil!</h2>
            <p className="text-sm text-zinc-400">
              Paket {transaction.plan?.name} Anda telah aktif. Mengalihkan ke
              beranda...
            </p>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default PaymentDetailPage;
