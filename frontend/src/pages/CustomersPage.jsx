import { useState, useEffect } from 'react';
import { customerAPI } from '../services/api';
import { fmtDate, avatarColor } from '../utils/helpers';
import { Spinner, Empty, PageHeader, Modal, FormField, SearchInput, ConfirmDialog } from '../components/ui';
import { Users, Plus, Pencil, Trash2, Phone, Mail, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';

const EMPTY = { code: '', name: '', phone: '', email: '', address: '' };

function CustomerForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState({ ...EMPTY, ...initial });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Vui lòng nhập tên khách hàng'); return; }
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch (e) { toast.error(e.response?.data?.message || 'Lỗi lưu dữ liệu'); }
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex justify-center mb-2">
        <div className={`w-16 h-16 rounded-2xl ${avatarColor(form.name)} flex items-center justify-center`}>
          <span className="text-white text-2xl font-bold">
            {form.name ? form.name.charAt(0).toUpperCase() : '?'}
          </span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <FormField label="Mã khách hàng">
          <input className="input" placeholder="Tự động tạo" value={form.code} onChange={e => set('code', e.target.value)} />
        </FormField>
        <FormField label="Tên khách hàng" required>
          <input className="input" placeholder="Họ và tên" value={form.name} onChange={e => set('name', e.target.value)} required />
        </FormField>
        <FormField label="Số điện thoại">
          <input className="input" placeholder="0901234567" value={form.phone} onChange={e => set('phone', e.target.value)} />
        </FormField>
        <FormField label="Email">
          <input className="input" type="email" placeholder="email@example.com" value={form.email} onChange={e => set('email', e.target.value)} />
        </FormField>
      </div>
      <FormField label="Địa chỉ">
        <textarea className="input resize-none h-20" placeholder="Địa chỉ..." value={form.address} onChange={e => set('address', e.target.value)} />
      </FormField>
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Hủy</button>
        <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
          {saving ? '⏳ Đang lưu...' : '✅ Lưu'}
        </button>
      </div>
    </form>
  );
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [delId, setDelId] = useState(null);

  const load = async () => {
    setLoading(true);
    const { data } = await customerAPI.getAll({ search });
    setCustomers(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, [search]);

  const handleSave = async (form) => {
    if (modal?._id) await customerAPI.update(modal._id, form);
    else await customerAPI.create(form);
    toast.success(modal?._id ? 'Đã cập nhật' : 'Đã thêm khách hàng');
    load();
  };

  const handleDelete = async () => {
    await customerAPI.delete(delId);
    toast.success('Đã xóa');
    setDelId(null);
    load();
  };

  return (
    <div className="fade-in">
      <PageHeader title="Khách hàng">
        <SearchInput value={search} onChange={setSearch} placeholder="Tìm theo tên, SĐT..." />
        <button className="btn-primary" onClick={() => setModal('add')}>
          <Plus className="h-4 w-4" /> Thêm khách hàng
        </button>
      </PageHeader>

      {loading ? <Spinner /> : customers.length === 0 ? (
        <Empty icon={Users} text="Chưa có khách hàng nào" />
      ) : (
        <div className="card p-0 overflow-hidden">
          <table className="w-full">
            <thead className="bg-pink-50/50">
              <tr className="text-xs text-gray-500 uppercase border-b border-pink-100">
                <th className="text-left px-6 py-3 font-semibold">Khách hàng</th>
                <th className="text-left px-4 py-3 font-semibold">Liên hệ</th>
                <th className="text-left px-4 py-3 font-semibold hidden md:table-cell">Địa chỉ</th>
                <th className="text-left px-4 py-3 font-semibold hidden lg:table-cell">Ngày thêm</th>
                <th className="text-right px-6 py-3 font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c._id} className="table-row">
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center ${avatarColor(c.name)}`}>
                        <span className="text-white font-bold text-sm">{c.name.charAt(0).toUpperCase()}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800 text-sm">{c.name}</p>
                        <p className="text-xs text-gray-400 font-mono">{c.code}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="space-y-0.5">
                      {c.phone && <p className="text-sm text-gray-600 flex items-center gap-1"><Phone className="h-3 w-3 text-gray-400" />{c.phone}</p>}
                      {c.email && <p className="text-sm text-gray-500 flex items-center gap-1"><Mail className="h-3 w-3 text-gray-400" />{c.email}</p>}
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <p className="text-sm text-gray-500 max-w-[200px] truncate flex items-center gap-1">
                      {c.address ? <><MapPin className="h-3 w-3 flex-shrink-0 text-gray-400" />{c.address}</> : '—'}
                    </p>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <p className="text-sm text-gray-500">{fmtDate(c.createdAt)}</p>
                  </td>
                  <td className="px-6 py-3 text-right">
                    <div className="flex gap-1.5 justify-end">
                      <button onClick={() => setModal(c)} className="p-2 rounded-lg hover:bg-pink-50 text-gray-400 hover:text-primary transition-colors">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button onClick={() => setDelId(c._id)} className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal?._id ? 'Sửa khách hàng' : 'Thêm khách hàng'}>
        <CustomerForm
          initial={modal?._id ? modal : undefined}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      </Modal>

      <ConfirmDialog
        open={!!delId} onClose={() => setDelId(null)} onConfirm={handleDelete}
        title="Xóa khách hàng" message="Bạn có chắc muốn xóa khách hàng này?"
      />
    </div>
  );
}
