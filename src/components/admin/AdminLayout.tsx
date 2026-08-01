import { useState, useEffect, type ReactNode } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  BarChart3,
  Store,
  Menu,
  X,
  ArrowLeft,
  Lock,
  LogOut,
  ShieldAlert,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package, end: false },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart, end: false },
  { to: '/admin/customers', label: 'Customers', icon: Users, end: false },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3, end: false },
];

export default function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isAuth, setIsAuth] = useState<boolean>(() => {
    return sessionStorage.getItem('admin_authenticated') === 'true';
  });
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    // Standard admin check (username: admin, password: admin or admin123)
    if ((username.trim().toLowerCase() === 'admin' || username.trim().toLowerCase() === 'nary406') && 
        (password === 'admin' || password === 'admin123')) {
      sessionStorage.setItem('admin_authenticated', 'true');
      setIsAuth(true);
    } else {
      setLoginError('Invalid admin credentials. Please try again.');
    }
  };

  const handleAdminLogout = () => {
    sessionStorage.removeItem('admin_authenticated');
    setIsAuth(false);
  };

  if (!isAuth) {
    return (
      <div className="min-h-screen bg-ink-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-ink-100">
          <div className="text-center mb-6">
            <div className="inline-flex p-3 rounded-2xl bg-brand-50 text-brand-700 mb-3 border border-brand-100">
              <ShieldAlert size={28} />
            </div>
            <h1 className="font-serif text-2xl font-bold text-ink-900">Admin Portal Sign In</h1>
            <p className="text-xs text-ink-500 mt-1">Please log in to manage products, orders, and analytics</p>
          </div>

          {loginError && (
            <div className="p-3 mb-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs text-center font-medium">
              {loginError}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-ink-700 block mb-1">Admin Username</label>
              <input
                type="text"
                required
                placeholder="admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full border border-ink-200 text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-brand-600"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-ink-700 block mb-1">Password</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-ink-200 text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-brand-600"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-brand-700 hover:bg-brand-800 text-white font-semibold py-3 rounded-xl transition-all shadow-[0_4px_15px_rgba(110,20,40,0.15)] mt-2"
            >
              Sign In to Admin Portal
            </button>
          </form>

          <div className="mt-6 border-t border-ink-100 pt-4 text-center">
            <Link to="/" className="text-xs font-medium text-ink-500 hover:text-brand-700 inline-flex items-center gap-1">
              <ArrowLeft size={14} /> Back to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink-50">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 transform border-r border-ink-200 bg-ink-900 text-ink-100 transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-ink-800 px-5 py-5">
            <Link to="/admin" className="flex items-center gap-2">
              <span className="font-serif text-2xl font-bold text-white">Navdhurga Sarees</span>
              <span className="rounded-md bg-brand-700 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                Admin
              </span>
            </Link>
            <button
              onClick={() => setMobileOpen(false)}
              className="text-ink-400 lg:hidden"
              aria-label="Close menu"
            >
              <X size={20} />
            </button>
          </div>

          <nav className="flex-1 space-y-1 px-3 py-4">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-brand-700 text-white'
                      : 'text-ink-300 hover:bg-ink-800 hover:text-white'
                  }`
                }
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="border-t border-ink-800 p-3 space-y-1">
            <Link
              to="/"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-ink-300 transition-colors hover:bg-ink-800 hover:text-white"
            >
              <Store size={18} />
              View Store
            </Link>
            <button
              onClick={handleAdminLogout}
              className="w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-ink-800 hover:text-red-300"
            >
              <LogOut size={18} />
              Sign Out Admin
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink-900/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Mobile top bar */}
        <div className="sticky top-0 z-30 flex items-center justify-between border-b border-ink-200 bg-white px-4 py-3 lg:hidden">
          <button
            onClick={() => setMobileOpen(true)}
            className="text-ink-700"
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>
          <span className="font-serif text-lg font-bold text-brand-800">Navdhurga Sarees Admin</span>
          <div className="w-6" />
        </div>

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export function AdminPageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        {subtitle && (
          <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
            {subtitle}
          </span>
        )}
        <h1 className="mt-1 font-serif text-3xl font-bold text-ink-900">{title}</h1>
      </div>
      {action}
    </div>
  );
}
