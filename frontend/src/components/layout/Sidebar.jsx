import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, ShoppingBag, ClipboardList,
  Truck, Users, BarChart2, LogOut, Store,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const links = [
  { to: '/',          icon: LayoutDashboard, label: 'Tổng quan' },
  { to: '/products',  icon: ShoppingBag,     label: 'Sản phẩm'  },
  { to: '/orders',    icon: ClipboardList,   label: 'Đơn hàng'  },
  { to: '/suppliers', icon: Truck,           label: 'Nhà cung cấp' },
  { to: '/customers', icon: Users,           label: 'Khách hàng' },
  { to: '/reports',   icon: BarChart2,       label: 'Báo cáo'   },
];

export default function Sidebar() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="w-60 min-h-screen bg-white border-r border-pink-100 flex flex-col shadow-sm flex-shrink-0">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-pink-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#C8385A] flex items-center justify-center shadow">
            <Store className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="font-bold text-[#C8385A] text-sm leading-tight">Cheri Shop</p>
            <p className="text-xs text-gray-400">Manager</p>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <Icon className="h-4 w-4 flex-shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User info + logout */}
      <div className="px-3 pb-4 border-t border-pink-100 pt-3">
        <div className="flex items-center gap-3 px-4 py-2 mb-1">
          <div className="w-8 h-8 rounded-full bg-[#F7D6DE] flex items-center justify-center flex-shrink-0">
            <span className="text-[#C8385A] font-bold text-sm">
              {(user?.username || 'A').charAt(0).toUpperCase()}
            </span>
          </div>
          <span className="text-sm font-medium text-gray-700 truncate">{user?.username}</span>
        </div>
        <button onClick={handleLogout} className="sidebar-link text-gray-500 hover:!text-red-500 hover:!bg-red-50">
          <LogOut className="h-4 w-4 flex-shrink-0" />
          Đăng xuất
        </button>
      </div>
    </aside>
  );
}
