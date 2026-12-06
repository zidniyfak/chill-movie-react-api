import { useNavigate } from 'react-router-dom';
import {
  MdDownload,
  MdBlock,
  MdPlayCircleOutline,
  MdHighQuality,
  MdDevices,
  MdSubtitles,
  MdCheck,
} from 'react-icons/md';

import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

const BENEFITS = [
  { icon: MdDownload, title: 'Download', desc: 'Simpan film & series untuk ditonton offline' },
  { icon: MdBlock, title: 'Tanpa Iklan', desc: 'Nikmati tontonan tanpa gangguan iklan' },
  { icon: MdPlayCircleOutline, title: 'Tonton Semua Konten', desc: 'Akses penuh ribuan film & series' },
  { icon: MdHighQuality, title: 'Kualitas 4K', desc: 'Streaming ultra jernih hingga 4K' },
  { icon: MdDevices, title: 'Multi-device', desc: 'Tonton di HP, tablet, dan TV' },
  { icon: MdSubtitles, title: 'Subtitle', desc: 'Subtitle lengkap dalam berbagai bahasa' },
];

const PLANS = [
  {
    id: 'individual',
    name: 'Individual',
    price: 49900,
    period: 'bln',
    features: ['1 Akun', 'Kualitas HD', '1 Device'],
    popular: false,
  },
  {
    id: 'berdua',
    name: 'Berdua',
    price: 73900,
    period: 'bln',
    features: ['2 Akun', 'Kualitas 4K', '2 Device'],
    popular: true,
  },
  {
    id: 'keluarga',
    name: 'Keluarga',
    price: 159900,
    period: 'bln',
    features: ['5 Akun', 'Kualitas 4K', '5 Device', 'Profil Anak'],
    popular: false,
  },
];

const formatRupiah = (value) =>
  `Rp${value.toLocaleString('id-ID')}`;

const SubscriptionPage = () => {
  const navigate = useNavigate();

  const handleSelectPlan = (plan) => {
    navigate('/pembayaran', { state: { plan } });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#181A1C] text-white">
      <Navbar />

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 md:px-8">
        <h1 className="mb-2 text-2xl font-bold md:text-3xl">
          Ubah Premium
        </h1>
        <p className="mb-8 text-sm text-gray-400">
          Nikmati semua keuntungan berlangganan Chill Premium.
        </p>

        {/* Keunggulan */}
        <section className="mb-10">
          <h2 className="mb-4 text-lg font-bold">Kenapa Harus Berlangganan?</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {BENEFITS.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <div
                  key={benefit.title}
                  className="flex flex-col items-center gap-2 rounded-xl border border-gray-800 bg-[#22282A] p-4 text-center"
                >
                  <Icon className="h-8 w-8 text-primary-300" />
                  <h3 className="text-xs font-bold">{benefit.title}</h3>
                  <p className="text-[11px] leading-snug text-gray-400">
                    {benefit.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Pilihan Paket */}
        <section>
          <h2 className="mb-4 text-lg font-bold">Pilih Paket Langganan</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {PLANS.map((plan) => (
              <div
                key={plan.id}
                className={`relative flex flex-col rounded-2xl border p-6 ${
                  plan.popular
                    ? 'border-primary-300 bg-[#22282A] shadow-lg shadow-primary-300/10'
                    : 'border-gray-800 bg-[#22282A]'
                }`}
              >
                {plan.popular && (
                  <span className="bg-primary-300 absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-[10px] font-bold whitespace-nowrap text-white">
                    PALING POPULER
                  </span>
                )}

                <h3 className="text-lg font-bold">{plan.name}</h3>
                <p className="mt-2 text-2xl font-extrabold">
                  {formatRupiah(plan.price)}
                  <span className="text-sm font-normal text-gray-400">
                    /{plan.period}
                  </span>
                </p>

                <ul className="mt-4 mb-6 flex-1 space-y-2">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center gap-2 text-sm text-gray-300"
                    >
                      <MdCheck className="h-4 w-4 shrink-0 text-primary-300" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => handleSelectPlan(plan)}
                  className={`w-full rounded-full py-2.5 text-sm font-bold transition ${
                    plan.popular
                      ? 'bg-primary-300 hover:bg-primary-400 text-white'
                      : 'border border-outline-border bg-extra-background hover:bg-white/10 text-white'
                  }`}
                >
                  Langganan
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default SubscriptionPage;
