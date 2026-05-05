import { useState, useEffect, useCallback } from 'react';
import { productAPI, supplierAPI } from '../services/api';
import { fmt, avatarColor } from '../utils/helpers';
import { Spinner, Empty, PageHeader, Modal, FormField, SearchInput, ConfirmDialog } from '../components/ui';
import { ShoppingBag, Plus, Pencil, Trash2, Image as ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';

const EMPTY_FORM = {
  code: '', name: '', color: '', size: '', supplier: '',
  description: '', importPrice: '', sellPrice: '', stock: '0',
};

function ProductForm({ initial, suppliers, onSave, onClose }) {
  const [form, setForm]       = useState({ ...EMPTY_FORM, ...initial });
  const [image, setImage]     = useState(null);
  const [preview, setPreview] = useState(initial?.imageUrl ? initial.imageUrl : '');
  const [saving, setSaving]   = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Ảnh tối đa 5MB'); return; }
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Vui lòng nhập tên sản phẩm'); return; }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name',        form.name.trim());
      fd.append('code',        form.code.trim());
      fd.append('color',       form.color);
      fd.append('size',        form.size);
      fd.append('description', form.description);
      fd.append('importPrice', form.importPrice || '0');
      fd.append('sellPrice',   form.sellPrice   || '0');
      fd.append('stock',       form.stock       || '0');
      fd.append('supplier',    form.supplier    || '');
      if (image) fd.append('image', image);

      await onSave(fd);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi lưu sản phẩm');
    }
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Image upload */}
      <div className="flex justify-center mb-5">
        <label className="cursor-pointer group">
          <div className="w-28 h-28 rounded-2xl border-2 border-dashed border-pink-200 bg-pink-50 flex flex-col items-center justify-center overflow-hidden hover:border-primary transition-colors">
            {preview
              ? <img src={preview} className="w-full h-full object-cover" alt="" />
              : <><ImageIcon className="h-8 w-8 text-pink-300 mb-1" /><span className="text-xs text-pink-400">Thêm ảnh</span></>
            }
          </div>
          <input type="file" accept="image/*" onChange={handleImage} className="hidden" />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-x-4">
        <FormField label="Mã sản phẩm">
          <input className="input" placeholder="Tự động" value={form.code} onChange={e => set('code', e.target.value)} />
        </FormField>
        <FormField label="Tên sản phẩm" required>
          <input className="input" placeholder="Nhập tên SP" value={form.name} onChange={e => set('name', e.target.value)} required />
        </FormField>
        <FormField label="Màu sắc">
          <input className="input" placeholder="VD: Đỏ, Xanh" value={form.color} onChange={e => set('color', e.target.value)} />
        </FormField>
        <FormField label="Size">
          <input className="input" placeholder="VD: S, M, L, XL" value={form.size} onChange={e => set('size', e.target.value)} />
        </FormField>
        <FormField label="Giá nhập (₫)">
          <input className="input" type="number" min="0" placeholder="0" value={form.importPrice} onChange={e => set('importPrice', e.target.value)} />
        </FormField>
        <FormField label="Giá bán (₫)">
          <input className="input" type="number" min="0" placeholder="0" value={form.sellPrice} onChange={e => set('sellPrice', e.target.value)} />
        </FormField>
        <FormField label="Tồn kho">
          <input className="input" type="number" min="0" placeholder="0" value={form.stock} onChange={e => set('stock', e.target.value)} />
        </FormField>
        <FormField label="Nhà cung cấp">
          <select className="input" value={form.supplier || ''} onChange={e => set('supplier', e.target.value)}>
            <option value="">-- Không chọn --</option>
            {suppliers.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select>
        </FormField>
      </div>

      <FormField label="Mô tả">
        <textarea className="input resize-none h-20" placeholder="Mô tả sản phẩm..." value={form.description} onChange={e => set('description', e.target.value)} />
      </FormField>

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Hủy</button>
        <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
          {saving ? '⏳ Đang lưu...' : '✅ Lưu sản phẩm'}
        </button>
      </div>
    </form>
  );
}

export default function ProductsPage() {
  const [products,  setProducts]  = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [search,    setSearch]    = useState('');
  const [modal,     setModal]     = useState(null);
  const [delId,     setDelId]     = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [p, s] = await Promise.all([
        productAPI.getAll(search ? { search } : {}),
        supplierAPI.getAll(),
      ]);
      setProducts(p.data);
      setSuppliers(s.data);
    } catch (e) { toast.error('Lỗi tải dữ liệu'); }
    setLoading(false);
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (fd) => {
    if (modal?._id) await productAPI.update(modal._id, fd);
    else await productAPI.create(fd);
    toast.success(modal?._id ? 'Đã cập nhật sản phẩm' : 'Đã thêm sản phẩm');
    load();
  };

  const handleDelete = async () => {
    try {
      await productAPI.delete(delId);
      toast.success('Đã xóa sản phẩm');
    } catch { toast.error('Không thể xóa'); }
    setDelId(null);
    load();
  };

  const openEdit = (p) => {
    setModal({
      ...p,
      supplier: p.supplier?._id || p.supplier || '',
      importPrice: String(p.importPrice || 0),
      sellPrice:   String(p.sellPrice   || 0),
      stock:       String(p.stock       || 0),
    });
  };

  return (
    <div className="fade-in">
      <PageHeader title="Sản phẩm">
        <SearchInput value={search} onChange={setSearch} placeholder="Tìm tên, mã SP..." />
        <button className="btn-primary" onClick={() => setModal('add')}>
          <Plus className="h-4 w-4" /> Thêm sản phẩm
        </button>
      </PageHeader>

      {loading ? <Spinner /> : products.length === 0 ? (
        <Empty icon={ShoppingBag} text="Chưa có sản phẩm nào" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {products.map(p => {
            const profit = (p.sellPrice || 0) - (p.importPrice || 0);
            return (
              <div key={p._id} className="card p-0 overflow-hidden hover:shadow-md transition-shadow group cursor-pointer" onClick={() => openEdit(p)}>
                <div className="h-44 bg-pink-50 flex items-center justify-center relative overflow-hidden">
                  {p.imageUrl
                    ? <img src={p.imageUrl} alt={p.name} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    : <ShoppingBag className="h-14 w-14 text-pink-200" />
                  }
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={e => { e.stopPropagation(); openEdit(p); }}
                      className="p-1.5 bg-white/90 rounded-lg shadow text-gray-600 hover:text-primary">
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={e => { e.stopPropagation(); setDelId(p._id); }}
                      className="p-1.5 bg-white/90 rounded-lg shadow text-gray-600 hover:text-red-500">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div className="p-4">
                  <p className="text-xs text-gray-400 font-mono">{p.code}</p>
                  <p className="font-bold text-gray-800 truncate mt-0.5 text-sm">{p.name}</p>
                  <div className="flex gap-1.5 mt-2 flex-wrap">
                    {p.color && <span className="bg-pink-100 text-pink-700 text-xs px-2 py-0.5 rounded-full">{p.color}</span>}
                    {p.size  && <span className="bg-blue-100  text-blue-700  text-xs px-2 py-0.5 rounded-full">Size {p.size}</span>}
                  </div>
                  {p.supplier?.name && <p className="text-xs text-gray-400 mt-2 truncate">🏢 {p.supplier.name}</p>}
                  <div className="mt-3 pt-3 border-t border-gray-50 flex items-end justify-between">
                    <div>
                      <p className="text-primary font-bold text-sm">{fmt(p.sellPrice)}</p>
                      <p className="text-xs text-gray-400">Nhập: {fmt(p.importPrice)}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-xs font-semibold ${profit >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                        {profit >= 0 ? '+' : ''}{fmt(profit)}
                      </p>
                      <p className="text-xs text-gray-400">Kho: {p.stock}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal?._id ? 'Sửa sản phẩm' : 'Thêm sản phẩm'} wide>
        <ProductForm
          initial={modal?._id ? modal : undefined}
          suppliers={suppliers}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      </Modal>

      <ConfirmDialog open={!!delId} onClose={() => setDelId(null)} onConfirm={handleDelete}
        title="Xóa sản phẩm" message="Bạn có chắc muốn xóa sản phẩm này? Hành động không thể hoàn tác." />
    </div>
  );
}
