import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, Search, Menu, X, User } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { supabase } from '@/lib/supabase';

export default function Header() {
  const { totalItems, setIsOpen } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md shadow-sm'
          : 'bg-white/80 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            className="lg:hidden text-ink-700"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <Link to="/" className="flex items-center gap-2">
            <span className="font-serif text-2xl font-bold tracking-tight text-brand-800">
              Navdhurga
            </span>
            <span className="hidden text-xs font-medium uppercase tracking-widest text-ink-400 sm:inline">
              Sarees
            </span>
          </Link>
        </div>

        <nav className="hidden items-center gap-8 lg:flex">
          <Link to="/" className="text-sm font-medium text-ink-700 transition-colors hover:text-brand-700">
            Home
          </Link>
          <Link to="/shop" className="text-sm font-medium text-ink-700 transition-colors hover:text-brand-700">
            Shop All
          </Link>
          <a href="/#categories" className="text-sm font-medium text-ink-700 transition-colors hover:text-brand-700">
            Categories
          </a>
          <a href="/#featured" className="text-sm font-medium text-ink-700 transition-colors hover:text-brand-700">
            Featured
          </a>
          <Link to="/admin" className="text-sm font-medium text-ink-700 transition-colors hover:text-brand-700">
            Admin
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <button className="btn-ghost hidden sm:inline-flex" aria-label="Search">
            <Search size={18} />
          </button>
          <Link to={user ? "/account" : "/auth"} className="btn-ghost text-ink-700" aria-label="Account">
            <User size={18} />
          </Link>
          <button
            onClick={() => setIsOpen(true)}
            className="relative btn-ghost"
            aria-label="Cart"
          >
            <ShoppingBag size={20} />
            {totalItems > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-700 px-1 text-[11px] font-semibold text-white">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-ink-100 bg-white lg:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col px-4 py-3">
            <Link to="/" className="py-3 text-sm font-medium text-ink-700">Home</Link>
            <Link to="/shop" className="py-3 text-sm font-medium text-ink-700">Shop All</Link>
            <a href="/#categories" className="py-3 text-sm font-medium text-ink-700">Categories</a>
            <a href="/#featured" className="py-3 text-sm font-medium text-ink-700">Featured</a>
            <Link to={user ? "/account" : "/auth"} className="py-3 text-sm font-medium text-ink-700">
              {user ? "My Account" : "Login / Register"}
            </Link>
            <Link to="/admin" className="py-3 text-sm font-medium text-ink-700">Admin</Link>
          </nav>
        </div>
      )}
    </header>
  );
}
