import { useState, useEffect, useCallback } from 'react';
import { orderAPI, productAPI, customerAPI, supplierAPI } from '../services/api';
import { fmt, fmtDate, fmtDateTime } from '../utils/helpers';
import {
  Spinner, Empty, PageHeader, Modal, FormField,
  SearchInput, ConfirmDialog, StatusBadge,
} from '../components/ui';
import { ClipboardList, Plus, Trash2, Eye, X, ShoppingCart, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUSES = [
  { value: 'all',        label: 'Tất cả' },
  { value: 'pending',    label: 'Chờ xử lý' },
  { value: 'processing', label: 'Đang xử lý' },
  { value: 'completed',  label: 'Hoàn thành' },
  { value: 'cancelled',  label: 'Đã hủy' },
];

// ─── Order Form ───────────────────────────────────────────────────────────────
function OrderForm({ onSave, onClose }) {
  const [customers, setCustomers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [products,  setProducts]  = useState([]);
  const [items,     setItems]     = useState([]);
  const [form,      setForm]      = useState({ customer: '', supplier: '', status: 'pending', note: '' });
  const [saving,    setSaving]    = useState(false);
  const [loading,   setLoading]   = useState(true);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => {
    Promise.all([customerAPI.getAll(), supplierAPI.getAll(), productAPI.getAll()])
      .then(([c, s, p]) => {
        setCustomers(c.data);
        setSuppliers(s.data);
        setProducts(p.data);
        setLoading(false);
      })
      .catch(() => { toast.error('Lỗi tải dữ liệu'); setLoading(false); });
  }, []);

  const addItem = (productId) => {
    if (!productId) return;
    const p = products.find(x => x._id === productId);
    if (!p) return;
    setItems(prev => {
      const ex = prev.find(i => i.product === productId);
      if (ex) return prev.map(i => i.product === productId ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { product: productId, name: p.name, code: p.code, price: p.sellPrice || 0, quantity: 1 }];
    });
  };

  const updateQty = (productId, qty) => {
    const n = Math.max(1, Number(qty) || 1);
    setItems(prev => prev.map(i => i.product === productId ? { ...i, quantity: n } : i));
  };

  const updatePrice = (productId, val) => {
    const price = Math.max(0, Number(val) || 0);
    setItems(prev => prev.map(i => i.product === productId ? { ...i, price } : i));
  };

  const removeItem = (productId) => setItems(prev => prev.filter(i => i.product !== productId));

  const total = items.reduce((s, i) => s + (i.price || 0) * i.quantity, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) { toast.error('Vui lòng thêm ít nhất 1 sản phẩm'); return; }
    setSaving(true);
    try {
      await onSave({
        customer: form.customer || undefined,
        supplier: form.supplier || undefined,
        status: form.status,
        note: form.note,
        items: items.map(i => ({ product: i.product, quantity: i.quantity, price: i.price })),
      });
      onClose();
    } catch (err) { toast.error(err.response?.data?.message || 'Lỗi tạo đơn hàng'); }
    setSaving(false);
  };

  if (loading) return <div className="flex justify-center py-8"><RefreshCw className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-2 gap-3 mb-2">
        <FormField label="Khách hàng">
          <select className="input" value={form.customer} onChange={e => set('customer', e.target.value)}>
            <option value="">— Khách vãng lai —</option>
            {customers.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </FormField>
        <FormField label="Nhà cung cấp">
          <select className="input" value={form.supplier} onChange={e => set('supplier', e.target.value)}>
            <option value="">— Không chọn —</option>
            {suppliers.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select>
        </FormField>
        <FormField label="Trạng thái">
          <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
            {STATUSES.filter(s => s.value !== 'all').map(s => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </FormField>
      </div>

      <FormField label="Thêm sản phẩm">
        <select className="input" value="" onChange={e => { addItem(e.target.value); e.target.value = ''; }}>
          <option value="">-- Chọn sản phẩm để thêm --</option>
          {products.map(p => (
            <option key={p._id} value={p._id}>{p.name} ({p.code}) — {fmt(p.sellPrice)}</option>
          ))}
        </select>
      </FormField>

      {/* Cart items */}
      {items.length === 0 ? (
        <div className="border-2 border-dashed border-pink-200 rounded-xl p-8 text-center mb-4">
          <ShoppingCart className="h-8 w-8 text-pink-300 mx-auto mb-2" />
          <p className="text-sm text-gray-400">Chọn sản phẩm từ danh sách trên</p>
        </div>
      ) : (
        <div className="bg-gray-50 rounded-xl p-3 mb-4 space-y-2">
          {items.map(item => (
            <div key={item.product} className="bg-white rounded-xl p-3 flex items-center gap-3 shadow-sm">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-800 truncate">{item.name}</p>
                <p className="text-xs text-gray-400">{item.code}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {/* Qty */}
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => updateQty(item.product, item.quantity - 1)}
                    className="w-7 h-7 rounded-lg bg-pink-100 text-primary font-bold text-sm flex items-center justify-center hover:bg-pink-200">−</button>
                  <input
                    type="number" min="1"
                    className="w-12 text-center input py-1 text-sm font-bold"
                    value={item.quantity}
                    onChange={e => updateQty(item.product, e.target.value)}
                  />
                  <button type="button" onClick={() => updateQty(item.product, item.quantity + 1)}
                    className="w-7 h-7 rounded-lg bg-pink-100 text-primary font-bold text-sm flex items-center justify-center hover:bg-pink-200">+</button>
                </div>
                {/* Price */}
                <div className="flex items-center gap-1">
                  <input
                    type="number" min="0"
                    className="w-28 input py-1 text-sm text-right"
                    value={item.price}
                    onChange={e => updatePrice(item.product, e.target.value)}
                  />
                  <span className="text-xs text-gray-400">₫</span>
                </div>
                {/* Subtotal */}
                <span className="text-sm font-bold text-primary w-24 text-right">
                  {fmt(item.price * item.quantity)}
                </span>
                <button type="button" onClick={() => removeItem(item.product)} className="text-gray-400 hover:text-red-500 p-1">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
          <div className="flex justify-between items-center px-3 py-2 border-t border-gray-200 mt-1">
            <span className="font-semibold text-gray-700">Tổng cộng ({items.length} SP)</span>
            <span className="text-xl font-bold text-primary">{fmt(total)}</span>
          </div>
        </div>
      )}

      <FormField label="Ghi chú">
        <textarea className="input resize-none h-16" placeholder="Ghi chú đơn hàng..." value={form.note} onChange={e => set('note', e.target.value)} />
      </FormField>

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Hủy</button>
        <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
          {saving ? '⏳ Đang tạo...' : '✅ Tạo đơn hàng'}
        </button>
      </div>
    </form>
  );
}

// ─── Order Detail ─────────────────────────────────────────────────────────────
function OrderDetail({ order, onClose, onStatusChange, onDelete }) {
  const [updating, setUpdating] = useState(false);

  const handleStatus = async (status) => {
    setUpdating(true);
    try { await onStatusChange(order._id, status); }
    catch { toast.error('Không thể cập nhật trạng thái'); }
    setUpdating(false);
  };

  return (
    <div>
      <div className="bg-gradient-to-r from-primary to-primary-dark rounded-2xl p-5 text-white mb-5">
        <div className="flex justify-between items-start mb-3">
          <div>
            <p className="text-white/60 text-xs">{fmtDateTime(order.createdAt)}</p>
            <p className="text-2xl font-bold mt-0.5">{order.code}</p>
          </div>
          <StatusBadge status={order.status} />
        </div>
        <p className="text-3xl font-bold">{fmt(order.total)}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-gray-50 rounded-xl p-3">
          <p className="text-xs text-gray-400 mb-1">👤 Khách hàng</p>
          <p className="font-semibold text-gray-800 text-sm">{order.customer?.name || 'Khách vãng lai'}</p>
          {order.customer?.phone && <p className="text-gray-500 text-xs mt-0.5">{order.customer.phone}</p>}
        </div>
        <div className="bg-gray-50 rounded-xl p-3">
          <p className="text-xs text-gray-400 mb-1">🏢 Nhà cung cấp</p>
          <p className="font-semibold text-gray-800 text-sm">{order.supplier?.name || '—'}</p>
          {order.supplier?.contact && <p className="text-gray-500 text-xs mt-0.5">{order.supplier.contact}</p>}
        </div>
      </div>

      <div className="mb-4">
        <p className="text-xs font-semibold text-gray-500 uppercase mb-2">📦 Sản phẩm ({order.items?.length || 0})</p>
        <div className="space-y-2 max-h-52 overflow-y-auto">
          {(order.items || []).map((item, i) => (
            <div key={i} className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
              {item.product?.imageUrl
                ? <img src={item.product.imageUrl} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" alt="" />
                : <div className="w-10 h-10 rounded-lg bg-pink-100 flex items-center justify-center flex-shrink-0 text-lg">🛍️</div>
              }
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-800 truncate">{item.product?.name || 'Sản phẩm'}</p>
                <p className="text-xs text-gray-400">{item.product?.code} · x{item.quantity}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-sm font-bold text-primary">{fmt(item.price * item.quantity)}</p>
                <p className="text-xs text-gray-400">{fmt(item.price)}/sp</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {order.note && (
        <div className="bg-yellow-50 border border-yellow-100 rounded-xl p-3 mb-4">
          <p className="text-xs text-yellow-700 font-semibold mb-1">📝 Ghi chú</p>
          <p className="text-sm text-yellow-800">{order.note}</p>
        </div>
      )}

      <div className="mb-5">
        <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Cập nhật trạng thái</p>
        <div className="flex flex-wrap gap-2">
          {STATUSES.filter(s => s.value !== 'all').map(s => (
            <button
              key={s.value}
              type="button"
              disabled={order.status === s.value || updating}
              onClick={() => handleStatus(s.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all
                ${order.status === s.value
                  ? 'bg-primary text-white border-primary cursor-default'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-primary hover:text-primary'
                } disabled:opacity-50`}
            >
              {updating && order.status !== s.value ? '...' : s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3">
        <button onClick={onClose} className="btn-secondary flex-1 justify-center">Đóng</button>
        <button onClick={() => onDelete(order._id)} className="btn-danger flex-1 justify-center">
          <Trash2 className="h-4 w-4" /> Xóa đơn hàng
        </button>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function OrdersPage() {
  const [orders,      setOrders]      = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [search,      setSearch]      = useState('');
  const [statusFilter,setStatus]      = useState('all');
  const [addModal,    setAddModal]    = useState(false);
  const [viewOrder,   setViewOrder]   = useState(null);
  const [delId,       setDelId]       = useState(null);
  const [loadingView, setLoadingView] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      if (search) params.search = search;
      const { data } = await orderAPI.getAll(params);
      setOrders(data);
    } catch { toast.error('Lỗi tải đơn hàng'); }
    setLoading(false);
  }, [statusFilter, search]);

  useEffect(() => { load(); }, [load]);

  const openDetail = async (id) => {
    setLoadingView(true);
    try {
      const { data } = await orderAPI.getOne(id);
      setViewOrder(data);
    } catch { toast.error('Không thể tải chi tiết đơn hàng'); }
    setLoadingView(false);
  };

  const handleCreate = async (data) => {
    await orderAPI.create(data);
    toast.success('Đã tạo đơn hàng');
    load();
  };

  const handleStatusChange = async (id, status) => {
    await orderAPI.update(id, { status });
    toast.success('Đã cập nhật trạng thái');
    // Refresh view order
    const { data } = await orderAPI.getOne(id);
    setViewOrder(data);
    load();
  };

  const handleDelete = async (id) => {
    try {
      await orderAPI.delete(id);
      toast.success('Đã xóa đơn hàng');
    } catch { toast.error('Không thể xóa đơn hàng'); }
    setViewOrder(null);
    setDelId(null);
    load();
  };

  return (
    <div className="fade-in">
      <PageHeader title="Đơn hàng">
        <SearchInput value={search} onChange={setSearch} placeholder="Tìm mã đơn, khách hàng..." />
        <button className="btn-primary" onClick={() => setAddModal(true)}>
          <Plus className="h-4 w-4" /> Tạo đơn hàng
        </button>
      </PageHeader>

      {/* Status tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {STATUSES.map(s => (
          <button key={s.value} onClick={() => setStatus(s.value)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all
              ${statusFilter === s.value
                ? 'bg-primary text-white shadow-sm'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-primary hover:text-primary'}`}>
            {s.label}
          </button>
        ))}
      </div>

      {loading ? <Spinner /> : orders.length === 0 ? (
        <Empty icon={ClipboardList} text="Không có đơn hàng nào" />
      ) : (
        <div className="card p-0 overflow-hidden">
          <table className="w-full">
            <thead className="bg-pink-50/50 border-b border-pink-100">
              <tr className="text-xs text-gray-500 uppercase">
                <th className="text-left px-6 py-3 font-semibold">Mã đơn</th>
                <th className="text-left px-4 py-3 font-semibold">Khách hàng</th>
                <th className="text-left px-4 py-3 font-semibold hidden md:table-cell">NCC</th>
                <th className="text-left px-4 py-3 font-semibold hidden lg:table-cell">Ngày tạo</th>
                <th className="text-right px-4 py-3 font-semibold">Tổng tiền</th>
                <th className="text-center px-4 py-3 font-semibold">Trạng thái</th>
                <th className="text-right px-6 py-3 font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o._id} className="table-row">
                  <td className="px-6 py-3 font-bold text-gray-800 text-sm">{o.code}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{o.customer?.name || 'Khách vãng lai'}</td>
                  <td className="px-4 py-3 text-sm text-gray-500 hidden md:table-cell">{o.supplier?.name || '—'}</td>
                  <td className="px-4 py-3 text-sm text-gray-500 hidden lg:table-cell">{fmtDate(o.createdAt)}</td>
                  <td className="px-4 py-3 text-right font-bold text-primary text-sm">{fmt(o.total)}</td>
                  <td className="px-4 py-3 text-center"><StatusBadge status={o.status} /></td>
                  <td className="px-6 py-3 text-right">
                    <div className="flex gap-1 justify-end">
                      <button onClick={() => openDetail(o._id)} disabled={loadingView}
                        className="p-2 rounded-lg hover:bg-pink-50 text-gray-400 hover:text-primary transition-colors">
                        <Eye className="h-4 w-4" />
                      </button>
                      <button onClick={() => setDelId(o._id)}
                        className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors">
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

      {/* Add Modal */}
      <Modal open={addModal} onClose={() => setAddModal(false)} title="Tạo đơn hàng mới" wide>
        <OrderForm onSave={handleCreate} onClose={() => setAddModal(false)} />
      </Modal>

      {/* Detail Modal */}
      <Modal open={!!viewOrder} onClose={() => setViewOrder(null)} title="Chi tiết đơn hàng" wide>
        {viewOrder && (
          <OrderDetail
            order={viewOrder}
            onClose={() => setViewOrder(null)}
            onStatusChange={handleStatusChange}
            onDelete={(id) => { setViewOrder(null); setDelId(id); }}
          />
        )}
      </Modal>

      <ConfirmDialog open={!!delId} onClose={() => setDelId(null)}
        onConfirm={() => handleDelete(delId)}
        title="Xóa đơn hàng" message="Bạn có chắc muốn xóa đơn hàng này?" />
    </div>
  );
}
