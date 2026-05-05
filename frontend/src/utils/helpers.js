export const fmt = (n) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n || 0);

export const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('vi-VN') : '—';

export const fmtDateTime = (d) =>
  d ? new Date(d).toLocaleString('vi-VN') : '—';

export const STATUS = {
  pending:    { label: 'Chờ xử lý',   cls: 'badge-pending' },
  processing: { label: 'Đang xử lý',  cls: 'badge-processing' },
  completed:  { label: 'Hoàn thành',  cls: 'badge-completed' },
  cancelled:  { label: 'Đã hủy',      cls: 'badge-cancelled' },
};

export const AVATAR_COLORS = [
  'bg-pink-500','bg-blue-500','bg-green-500','bg-amber-500',
  'bg-purple-500','bg-rose-500','bg-teal-500','bg-indigo-500',
];

export const avatarColor = (str = '') =>
  AVATAR_COLORS[str.charCodeAt(0) % AVATAR_COLORS.length];
