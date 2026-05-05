import { useState, useEffect, useCallback } from 'react';
import { dashboardAPI, orderAPI } from '../services/api';
import { fmt } from '../utils/helpers';
import { Spinner } from '../components/ui';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { TrendingUp, ShoppingBag, CheckCircle, Clock } from 'lucide-react';

const PERIOD_DAYS = { '7d': 7, '30d': 30, '90d': 90 };
const PIE_COLORS  = ['#C8385A', '#5B9BD5', '#4CAF82', '#FFB347'];
const STATUS_LABELS = { pending: 'Chờ xử lý', processing: 'Đang xử lý', completed: 'Hoàn thành', cancelled: 'Đã hủy' };

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-pink-100 rounded-xl shadow-lg p-3 text-sm">
      <p className="font-semibold text-gray-700 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="font-bold">
          {p.dataKey === 'revenue' ? fmt(p.value) : `${p.value} đơn`}
        </p>
      ))}
    </div>
  );
};

export default function ReportsPage() {
  const [stats,     setStats]     = useState(null);
  const [period,    setPeriod]    = useState('30d');
  const [chartData, setChartData] = useState([]);
  const [allOrders, setAllOrders] = useState([]);
  const [loading,   setLoading]   = useState(true);

  // Load dashboard stats once
  useEffect(() => {
    dashboardAPI.get()
      .then(r => setStats(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Load all orders once for chart
  useEffect(() => {
    orderAPI.getAll({})
      .then(r => setAllOrders(r.data))
      .catch(() => {});
  }, []);

  // Build chart when period or orders change
  const buildChart = useCallback(() => {
    if (!allOrders.length) return;
    const days   = PERIOD_DAYS[period];
    const now    = new Date();
    const buckets = {};

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      buckets[key] = { date: key.slice(5), revenue: 0, count: 0 };
    }

    allOrders.forEach(o => {
      const key = o.createdAt?.slice(0, 10);
      if (buckets[key]) {
        if (o.status === 'completed') buckets[key].revenue += o.total || 0;
        buckets[key].count += 1;
      }
    });

    const arr  = Object.values(buckets);
    const step = days > 14 ? Math.ceil(days / 14) : 1;
    const compressed = [];
    for (let i = 0; i < arr.length; i += step) {
      const slice = arr.slice(i, i + step);
      compressed.push({
        date:    slice[0].date,
        revenue: slice.reduce((s, b) => s + b.revenue, 0),
        count:   slice.reduce((s, b) => s + b.count,   0),
      });
    }
    setChartData(compressed);
  }, [allOrders, period]);

  useEffect(() => { buildChart(); }, [buildChart]);

  if (loading || !stats) return <Spinner />;

  const completedCount  = stats.statusBreakdown?.find(s => s._id === 'completed')?.count || 0;
  const completionRate  = stats.orderCount > 0 ? ((completedCount / stats.orderCount) * 100).toFixed(1) : '0.0';

  const pieData = (stats.statusBreakdown || []).map(s => ({
    name:  STATUS_LABELS[s._id] || s._id,
    value: s.count,
  }));

  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h1 className="page-title">Báo cáo</h1>
        <div className="flex gap-1 bg-white border border-gray-200 rounded-xl p-1">
          {Object.keys(PERIOD_DAYS).map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all
                ${period === p ? 'bg-primary text-white shadow-sm' : 'text-gray-500 hover:text-primary'}`}>
              {p === '7d' ? '7 ngày' : p === '30d' ? '30 ngày' : '3 tháng'}
            </button>
          ))}
        </div>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { icon: TrendingUp,  label: 'Doanh thu',        value: fmt(stats.revenue),   bg: 'bg-pink-50',   ic: 'text-primary' },
          { icon: ShoppingBag, label: 'Tổng đơn hàng',    value: stats.orderCount,     bg: 'bg-blue-50',   ic: 'text-blue-500' },
          { icon: CheckCircle, label: 'Tỷ lệ hoàn thành', value: `${completionRate}%`, bg: 'bg-green-50',  ic: 'text-green-500' },
          { icon: Clock,       label: 'Chờ xử lý',        value: stats.pendingOrders,  bg: 'bg-yellow-50', ic: 'text-yellow-600' },
        ].map(({ icon: Icon, label, value, bg, ic }) => (
          <div key={label} className="card flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center flex-shrink-0`}>
              <Icon className={`h-5 w-5 ${ic}`} />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-800">{value}</p>
              <p className="text-xs text-gray-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Revenue chart */}
      <div className="card mb-4">
        <h2 className="font-bold text-gray-800 mb-4">📈 Doanh thu theo ngày (đơn hoàn thành)</h2>
        {chartData.length === 0 ? (
          <div className="flex items-center justify-center h-40 text-gray-400 text-sm">Chưa có dữ liệu</div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chartData} margin={{ top: 5, right: 10, bottom: 0, left: 10 }}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#C8385A" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#C8385A" stopOpacity={0}    />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f5e6ea" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#ccc" />
              <YAxis tick={{ fontSize: 11 }} stroke="#ccc" tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="revenue" stroke="#C8385A" strokeWidth={2.5} fill="url(#revGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Order count chart */}
        <div className="card">
          <h2 className="font-bold text-gray-800 mb-4">📦 Số đơn hàng theo ngày</h2>
          {chartData.length === 0 ? (
            <div className="flex items-center justify-center h-40 text-gray-400 text-sm">Chưa có dữ liệu</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData} margin={{ top: 5, right: 10, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f5e6ea" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#ccc" />
                <YAxis tick={{ fontSize: 11 }} stroke="#ccc" allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" fill="#5B9BD5" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Status pie */}
        <div className="card">
          <h2 className="font-bold text-gray-800 mb-4">🟢 Phân bổ trạng thái đơn hàng</h2>
          {pieData.length === 0 ? (
            <div className="flex items-center justify-center h-40 text-gray-400 text-sm">Chưa có dữ liệu</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Legend formatter={v => <span className="text-xs text-gray-600">{v}</span>} />
                <Tooltip formatter={v => [`${v} đơn`]} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
