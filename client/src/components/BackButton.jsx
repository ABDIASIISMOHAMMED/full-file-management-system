import { useNavigate } from 'react-router-dom';

function BackButton({ to }) {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => (to ? navigate(to) : navigate(-1))}
      className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 mb-4 font-medium"
    >
      ← Back
    </button>
  );
}

export default BackButton;