import { useEffect, useState } from 'react';

const QUICK_REASONS = [
  'Wrong client or case',
  'File is unreadable or low quality',
  'Missing signature or pages',
  'Wrong document type',
];

function RejectDialog({ open, fileName, submitting, onCancel, onConfirm }) {
  const [reason, setReason] = useState('');

  // Start empty every time the dialog opens
  useEffect(() => {
    if (open) setReason('');
  }, [open]);

  // Escape closes the dialog
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, submitting, onCancel]);

  if (!open) return null;

  const trimmed = reason.trim();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!trimmed || submitting) return;
    onConfirm(trimmed);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4"
      onClick={() => !submitting && onCancel()}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <h3 className="text-lg font-semibold text-slate-800">Reject document</h3>
        <p className="mt-1 truncate text-sm text-slate-500" title={fileName}>{fileName}</p>

        <p className="mt-4 text-sm font-medium text-slate-600">Quick reasons</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {QUICK_REASONS.map((r) => (
            <button
              type="button"
              key={r}
              onClick={() => setReason(r)}
              className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-600 hover:bg-slate-50"
            >
              {r}
            </button>
          ))}
        </div>

        <label className="mt-4 block text-sm font-medium text-slate-600">
          Reason <span className="text-red-500">*</span>
        </label>
        <textarea
          autoFocus
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          maxLength={300}
          rows={4}
          placeholder="Tell the uploader what needs to be fixed"
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
        />
        <p className="mt-1 text-right text-xs text-slate-400">{reason.length}/300</p>

        <div className="mt-4 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!trimmed || submitting}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            {submitting ? 'Rejecting...' : 'Reject document'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default RejectDialog;