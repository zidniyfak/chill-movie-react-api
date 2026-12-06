import { useNavigate } from 'react-router-dom';
import {
  MdDownload,
  MdBlock,
  MdMovie,
  MdHighQuality,
  MdDevices,
  MdSubtitles,
  MdCheck,
} from 'react-icons/md';

import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

const BENEFITS = [
  { icon: MdDownload, title: 'Download Konten Pilihan' },
  { icon: MdBlock, title: 'Tidak Ada Iklan' },
  { icon: MdMovie, title: 'Tonton Semua Konten' },
  { icon: MdHighQuality, title: 'Kualitas Maksimal Sampai Dengan 4K' },
  { icon: MdDevices, title: 'Tonton di Tv, Tablet, Mobile, dan Laptop' },
  { icon: MdSubtitles, title: 'Subtitle Untuk Konten Pilihan' },
];

const PLANS = [
  {
    id: 'individual',
    name: 'Individual',
    price: 49900,
    accounts: '1 Akun',
    features: ['Tidak ada iklan', 'Kualitas 720p', 'Download konten pilihan'],
  },
  {
    id: 'berdua',
    name: 'Berdua',
    price: 73900,
    accounts: '2 Akun',
    features: ['Tidak ada iklan', 'Kualitas 1080p', 'Download konten pilihan'],
  },
  {
    id: 'keluarga',
    name: 'Keluarga',
    price: 159900,
    accounts: '5 Akun',
    features: ['Tidak ada iklan', 'Kualitas 4K', 'Download konten pilihan'],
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

      <main className="flex-1">
        {/* Keunggulan */}
        <section className="bg-[#181A1C] px-4 py-10 md:px-8 md:py-14">
          <div className="mx-auto w-full max-w-[1200px]">
            <h1 className="mb-10 text-center text-2xl font-bold text-white sm:mb-14 sm:text-3xl">
              Kenapa Harus Berlangganan?
            </h1>
            <div className="mx-auto grid max-w-4xl grid-cols-2 items-start gap-x-6 gap-y-10 px-4 text-center sm:grid-cols-3">
              {BENEFITS.map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <div
                    key={benefit.title}
                    className="flex flex-col items-center justify-center p-2 text-center"
                  >
                    <div className="mb-3 flex items-center justify-center text-3xl text-white sm:text-4xl">
                      <Icon />
                    </div>
                    <p className="max-w-[180px] text-xs leading-snug font-medium text-zinc-200 sm:text-sm">
                      {benefit.title}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Pilihan Paket */}
        <section className="bg-[#22282F] px-4 py-10 md:px-8 md:py-14">
          <div className="mx-auto w-full max-w-[1200px]">
            <h2 className="text-center text-xl font-bold text-white sm:text-2xl">
              Pilih Paketmu
            </h2>
            <p className="mt-2 mb-10 text-center text-sm text-zinc-400">
              Temukan paket sesuai kebutuhanmu!
            </p>
            <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-4 md:grid-cols-3">
              {PLANS.map((plan) => (
                <div
                  key={plan.id}
                  className="relative flex flex-col justify-between rounded-2xl border border-blue-400/20 bg-[#2563EB] p-6 text-white shadow-2xl sm:p-7"
                >
                  <div>
                    <div className="mb-4 w-fit rounded-full bg-[#343B46] px-4 py-1.5 text-xs font-medium text-white">
                      {plan.name}
                    </div>

                    <p className="text-xs font-medium text-blue-100">
                      Mulai dari {formatRupiah(plan.price)}/bulan
                    </p>
                    <p className="mb-6 text-xs text-blue-200">{plan.accounts}</p>

                    <ul className="space-y-2 border-t border-blue-400/30 pt-4">
                      {plan.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-center gap-2 text-sm text-blue-50"
                        >
                          <MdCheck className="h-4 w-4 shrink-0 text-white" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 border-t border-blue-400/30 pt-4">
                    <button
                      type="button"
                      onClick={() => handleSelectPlan(plan)}
                      className="w-full cursor-pointer rounded-full bg-white py-2.5 text-sm font-bold text-[#2563EB] shadow-md transition-all hover:bg-blue-50"
                    >
                      Langganan
                    </button>
                    <p className="mt-2 text-center text-[10px] text-blue-100">
                      Syarat dan Ketentuan Berlaku
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default SubscriptionPage;
