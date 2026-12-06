import { useNavigate } from 'react-router-dom';
import { MdCheck } from 'react-icons/md';

const formatRupiah = (value) => `Rp${value.toLocaleString('id-ID')}`;

const DEFAULT_FEATURES = [
  'Tidak ada iklan',
  'Kualitas 720p',
  'Download konten pilihan',
];

const PlanSummaryCard = ({ plan }) => {
  const navigate = useNavigate();
  const features = plan?.features?.length ? plan.features : DEFAULT_FEATURES;

  return (
    <div className="flex flex-col justify-between rounded-2xl bg-[#254edb] p-6 text-white shadow-xl">
      <div>
        <div className="mb-4 w-fit rounded-full bg-zinc-800/80 px-4 py-1.5 text-xs font-semibold text-white">
          {plan?.name || 'Individual'}
        </div>
        <p className="text-xs font-medium text-blue-100">
          Mulai dari {formatRupiah(plan?.price || 0)}/bulan
        </p>
        <p className="mb-6 text-xs text-blue-200">
          {plan?.accounts || '1 Akun'}
        </p>

        <ul className="space-y-2 border-t border-white/20 pt-4">
          {features.map((feature) => (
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

      <div className="mt-6 border-t border-white/20 pt-4">
        <button
          type="button"
          onClick={() => navigate('/langganan')}
          className="w-full cursor-pointer rounded-full bg-white py-2.5 text-sm font-bold text-blue-700 shadow-md transition-all hover:bg-blue-50"
        >
          Langganan
        </button>
        <p className="mt-2 text-center text-[10px] text-blue-200">
          Syarat dan Ketentuan Berlaku
        </p>
      </div>
    </div>
  );
};

export default PlanSummaryCard;
