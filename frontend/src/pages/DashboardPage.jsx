import { useEffect, useState } from 'react';
import { dashboardAPI } from '../services/api';
import { fmt, fmtDate } from '../utils/helpers';
import { Spinner, StatusBadge } from '../components/ui';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from 'recharts';
import { ShoppingBag, ClipboardList, Users, Truck, TrendingUp, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const StatCard = ({ icon: Icon, label, value, borderColor, bgColor, iconColor }) => (
  <div className={`card flex items-center gap-4 border-l-4 ${borderColor}`}>
    <div className={`w-12 h-12 rounded-xl ${bgColor} flex items-center justify-center flex-shrink-0`}>
      <Icon className={`h-6 w-6 ${iconColor}`} />
    </div>
    <div>
      <p className="text-2xl font-bold text-gray-800">{value ?? 0}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </div>
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-pink-100 rounded-xl shadow-lg p-3 text-sm">
      <p className="font-semibold text-gray-700 mb-1">{label}</p>
      <p className="text-primary font-bold">{fmt(payload[0]?.value)}</p>
    </div>
  );
};

export default function DashboardPage() {
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    dashboardAPI.get()
      .then(r => setStats(r.data))
      .catch(e => console.error('Dashboard error:', e))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;
  if (!stats)  return <div className="text-center py-20 text-gray-400">Không thể tải dữ liệu</div>;

  const chartData = (stats.revenueByDay || []).map(d => ({
    date: d._id?.slice(5) || '',
    revenue: d.total || 0,
  }));

  return (
    <div className="fade-in">
      <div className="mb-8">
        <h1 className="page-title">Tổng quan 👋</h1>
        <p className="text-gray-500 text-sm mt-1">Chào mừng trở lại, Cheri Shop Manager</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={ShoppingBag}   label="Sản phẩm"     value={stats.productCount}  borderColor="border-primary"   bgColor="bg-primary-light" iconColor="text-primary" />
        <StatCard icon={ClipboardList} label="Đơn hàng"     value={stats.orderCount}    borderColor="border-blue-400"  bgColor="bg-blue-50"       iconColor="text-blue-500" />
        <StatCard icon={Users}         label="Khách hàng"   value={stats.customerCount} borderColor="border-green-400" bgColor="bg-green-50"      iconColor="text-green-500" />
        <StatCard icon={Truck}         label="Nhà cung cấp" value={stats.supplierCount} borderColor="border-amber-400" bgColor="bg-amber-50"      iconColor="text-amber-500" />
      </div>

      {/* Revenue + Pending */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
        <div className="card lg:col-span-2">
          <div className="flex items-start justify-between mb-2">
            <div>
              <p className="text-sm text-gray-500">Doanh thu (đơn hoàn thành)</p>
              <p className="text-3xl font-bold text-primary mt-1">{fmt(stats.revenue)}</p>
            </div>
            <TrendingUp className="h-8 w-8 text-primary/20" />
          </div>
          <p className="text-xs text-gray-400 mb-4">30 ngày gần nhất</p>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 0, left: 5 }}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#C8385A" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#C8385A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f5e6ea" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="#ccc" />
                <YAxis tick={{ fontSize: 10 }} stroke="#ccc" tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="revenue" stroke="#C8385A" strokeWidth={2} fill="url(#rev)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-40 flex items-center justify-center text-gray-400 text-sm">
              Chưa có dữ liệu doanh thu
            </div>
          )}
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-yellow-100 flex items-center justify-center">
              <Clock className="h-5 w-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{stats.pendingOrders}</p>
              <p className="text-sm text-gray-500">Đơn chờ xử lý</p>
            </div>
          </div>
          <div className="space-y-2">
            {(stats.statusBreakdown || []).map(s => (
              <div key={s._id} className="flex items-center justify-between text-sm">
                <StatusBadge status={s._id} />
                <span className="font-bold text-gray-700">{s.count}</span>
              </div>
            ))}
            {(!stats.statusBreakdown || stats.statusBreakdown.length === 0) && (
              <p className="text-sm text-gray-400 text-center py-4">Chưa có đơn hàng</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent orders */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-800">Đơn hàng gần đây</h2>
          <button onClick={() => navigate('/orders')} className="text-primary text-sm font-medium hover:underline">
            Xem tất cả →
          </button>
        </div>
        {(stats.recentOrders || []).length === 0 ? (
          <p className="text-center text-gray-400 text-sm py-8">Chưa có đơn hàng nào</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-xs text-gray-500 uppercase border-b border-gray-100">
                  <th className="text-left pb-3 font-semibold">Mã đơn</th>
                  <th className="text-left pb-3 font-semibold">Khách hàng</th>
                  <th className="text-left pb-3 font-semibold hidden sm:table-cell">Ngày</th>
                  <th className="text-right pb-3 font-semibold">Tổng tiền</th>
                  <th className="text-right pb-3 font-semibold">Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {(stats.recentOrders || []).map(o => (
                  <tr key={o._id} className="table-row cursor-pointer" onClick={() => navigate('/orders')}>
                    <td className="py-3 font-semibold text-gray-800 text-sm">{o.code}</td>
                    <td className="py-3 text-sm text-gray-600">{o.customer?.name || 'Khách vãng lai'}</td>
                    <td className="py-3 text-sm text-gray-500 hidden sm:table-cell">{fmtDate(o.createdAt)}</td>
                    <td className="py-3 text-right font-bold text-primary text-sm">{fmt(o.total)}</td>
                    <td className="py-3 text-right"><StatusBadge status={o.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
