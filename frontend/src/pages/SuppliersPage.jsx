import { useState, useEffect } from 'react';
import { supplierAPI } from '../services/api';
import { fmtDate, avatarColor } from '../utils/helpers';
import { Spinner, Empty, PageHeader, Modal, FormField, SearchInput, ConfirmDialog } from '../components/ui';
import { Truck, Plus, Pencil, Trash2, Phone, MapPin, Hash } from 'lucide-react';
import toast from 'react-hot-toast';

const EMPTY = { code: '', name: '', address: '', contact: '' };

function SupplierForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState({ ...EMPTY, ...initial });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Vui lòng nhập tên nhà cung cấp'); return; }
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
        <FormField label="Mã NCC">
          <input className="input" placeholder="Tự động tạo" value={form.code} onChange={e => set('code', e.target.value)} />
        </FormField>
        <FormField label="Tên nhà cung cấp" required>
          <input className="input" placeholder="Nhập tên NCC" value={form.name} onChange={e => set('name', e.target.value)} required />
        </FormField>
      </div>
      <FormField label="Số điện thoại / Liên hệ">
        <input className="input" placeholder="VD: 0901234567" value={form.contact} onChange={e => set('contact', e.target.value)} />
      </FormField>
      <FormField label="Địa chỉ">
        <textarea className="input resize-none h-20" placeholder="Địa chỉ nhà cung cấp..." value={form.address} onChange={e => set('address', e.target.value)} />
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

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [delId, setDelId] = useState(null);

  const load = async () => {
    setLoading(true);
    const { data } = await supplierAPI.getAll({ search });
    setSuppliers(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, [search]);

  const handleSave = async (form) => {
    if (modal?._id) await supplierAPI.update(modal._id, form);
    else await supplierAPI.create(form);
    toast.success(modal?._id ? 'Đã cập nhật' : 'Đã thêm nhà cung cấp');
    load();
  };

  const handleDelete = async () => {
    await supplierAPI.delete(delId);
    toast.success('Đã xóa');
    setDelId(null);
    load();
  };

  return (
    <div className="fade-in">
      <PageHeader title="Nhà cung cấp">
        <SearchInput value={search} onChange={setSearch} placeholder="Tìm theo tên, mã..." />
        <button className="btn-primary" onClick={() => setModal('add')}>
          <Plus className="h-4 w-4" /> Thêm NCC
        </button>
      </PageHeader>

      {loading ? <Spinner /> : suppliers.length === 0 ? (
        <Empty icon={Truck} text="Chưa có nhà cung cấp nào" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {suppliers.map((s) => (
            <div key={s._id} className="card hover:shadow-md transition-shadow group">
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-xl flex-shrink-0 flex items-center justify-center ${avatarColor(s.name)}`}>
                  <span className="text-white font-bold text-lg">{s.name.charAt(0).toUpperCase()}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-gray-400 font-mono">{s.code}</p>
                      <p className="font-bold text-gray-800 truncate">{s.name}</p>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                      <button onClick={() => setModal(s)} className="p-1.5 rounded-lg hover:bg-pink-50 text-gray-400 hover:text-primary">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => setDelId(s._id)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 space-y-1">
                    {s.contact && (
                      <p className="text-sm text-gray-500 flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-primary/50" />{s.contact}
                      </p>
                    )}
                    {s.address && (
                      <p className="text-sm text-gray-500 flex items-center gap-1.5 truncate">
                        <MapPin className="h-3.5 w-3.5 text-primary/50 flex-shrink-0" />{s.address}
                      </p>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mt-3 border-t border-gray-50 pt-2">
                    Thêm vào: {fmtDate(s.createdAt)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal?._id ? 'Sửa nhà cung cấp' : 'Thêm nhà cung cấp'}>
        <SupplierForm
          initial={modal?._id ? modal : undefined}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      </Modal>

      <ConfirmDialog
        open={!!delId} onClose={() => setDelId(null)} onConfirm={handleDelete}
        title="Xóa nhà cung cấp" message="Bạn có chắc muốn xóa nhà cung cấp này?"
      />
    </div>
  );
}
