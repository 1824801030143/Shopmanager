import { Loader2 } from 'lucide-react';

// ─── Spinner ──────────────────────────────────────────────────────────────────
export const Spinner = () => (
  <div className="flex justify-center items-center py-16">
    <Loader2 className="h-8 w-8 animate-spin text-[#C8385A]" />
  </div>
);

// ─── Empty state ──────────────────────────────────────────────────────────────
export const Empty = ({ icon: Icon, text }) => (
  <div className="flex flex-col items-center justify-center py-20 text-gray-400">
    <Icon className="h-16 w-16 mb-3 opacity-20" />
    <p className="text-sm">{text}</p>
  </div>
);

// ─── Page header ─────────────────────────────────────────────────────────────
export const PageHeader = ({ title, children }) => (
  <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
    <h1 className="page-title">{title}</h1>
    <div className="flex items-center gap-2 flex-wrap">{children}</div>
  </div>
);

// ─── Modal ────────────────────────────────────────────────────────────────────
export const Modal = ({ open, onClose, title, children, wide }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      {/* Sheet */}
      <div
        className={`relative bg-white rounded-2xl shadow-2xl w-full
          ${wide ? 'max-w-2xl' : 'max-w-lg'}
          max-h-[90vh] overflow-y-auto fade-in`}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4
                        flex items-center justify-between rounded-t-2xl z-10">
          <h2 className="text-lg font-bold text-gray-800">{title}</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-500 text-lg leading-none"
          >
            ✕
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

// ─── Form field ───────────────────────────────────────────────────────────────
export const FormField = ({ label, required, children, error }) => (
  <div className="mb-4">
    <label className="label">
      {label}
      {required && <span className="text-[#C8385A] ml-0.5">*</span>}
    </label>
    {children}
    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
  </div>
);

// ─── Search input ─────────────────────────────────────────────────────────────
export const SearchInput = ({ value, onChange, placeholder }) => (
  <div className="relative">
    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">
      🔍
    </span>
    <input
      className="input pl-9 w-56"
      placeholder={placeholder || 'Tìm kiếm...'}
      value={value}
      onChange={e => onChange(e.target.value)}
    />
  </div>
);

// ─── Status badge ─────────────────────────────────────────────────────────────
export const StatusBadge = ({ status }) => {
  const map = {
    pending:    ['Chờ xử lý',  'badge-pending'],
    processing: ['Đang xử lý', 'badge-processing'],
    completed:  ['Hoàn thành', 'badge-completed'],
    cancelled:  ['Đã hủy',     'badge-cancelled'],
  };
  const [label, cls] = map[status] || ['—', 'bg-gray-100 text-gray-500 px-2.5 py-0.5 rounded-full text-xs font-semibold'];
  return <span className={cls}>{label}</span>;
};

// ─── Confirm dialog ───────────────────────────────────────────────────────────
export const ConfirmDialog = ({ open, onClose, onConfirm, title, message }) => (
  <Modal open={open} onClose={onClose} title={title || 'Xác nhận xóa'}>
    <p className="text-gray-600 mb-6 text-sm leading-relaxed">{message}</p>
    <div className="flex gap-3 justify-end">
      <button onClick={onClose}   className="btn-secondary">Hủy</button>
      <button onClick={onConfirm} className="btn-danger">🗑️ Xóa</button>
    </div>
  </Modal>
);
