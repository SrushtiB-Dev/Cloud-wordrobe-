import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
  MapPin,
  LogOut,
  LayoutDashboard,
  Sparkles,
  ShieldCheck,
  Search,
  Package,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const cartCount = cart?.items?.reduce((sum, i) => sum + (i.quantity || 1), 0) || 0;

  const dashboardPath =
    user?.role === 'admin'
      ? '/admin'
      : user?.role === 'shopkeeper'
      ? '/shopkeeper'
      : '/customer';

  const navLinkClass = ({ isActive }) =>
    `relative py-1 text-[11px] uppercase tracking-[0.18em] transition-colors whitespace-nowrap ${
      isActive
        ? 'text-forest font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1.5px] after:bg-champagne'
        : 'text-forest/75 hover:text-forest'
    }`;

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setMobileOpen(false);
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-forest-dark px-4 py-1.5 text-center text-[10px] uppercase tracking-[0.24em] text-champagne-light">
        <span className="inline-flex items-center gap-2">
          <ShieldCheck className="h-3 w-3 text-champagne" />
          Browse Freely • Curated Couture & Verified Local Boutiques • 100% Escrowed Deposits
        </span>
      </div>

      <div className="border-b border-forest/10 bg-ivory/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-forest text-champagne shadow-sm transition-transform duration-300 group-hover:scale-105">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <span className="font-serif text-lg sm:text-xl font-semibold tracking-[0.14em] text-forest">
                Cloud-Wardrobe
              </span>
              <p className="hidden text-[9px] tracking-[0.12em] text-forest/60 xl:block">
                Your Style. Your Wardrobe. Your Cloud.
              </p>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-5 lg:flex">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/shop" className={navLinkClass}>
              Explore
            </NavLink>
            <NavLink to="/categories" className={navLinkClass}>
              Categories
            </NavLink>
            {(!user || user.role !== 'customer') && (
              <NavLink to="/nearby-shops" className={navLinkClass}>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-champagne-dark" /> Nearby Shops
                </span>
              </NavLink>
            )}
            {user?.role === 'customer' && (
              <NavLink to="/customer/rentals" className={navLinkClass}>
                My Rentals
              </NavLink>
            )}
          </nav>

          {/* Search Bar (Desktop) */}
          <form onSubmit={handleSearch} className="hidden flex-1 max-w-xs xl:max-w-sm md:flex">
            <div className="relative w-full">
              <Search className="absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-forest/45" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search couture, lehengas, sherwanis..."
                className="w-full rounded-full border border-forest/15 bg-white/90 py-2 pl-9 pr-4 text-xs text-forest placeholder:text-forest/45 focus:border-champagne focus:outline-none focus:ring-2 focus:ring-champagne/20"
              />
            </div>
          </form>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {user ? (
              <>
                {user.role === 'customer' && (
                  <>
                    <Link
                      to="/customer/wishlist"
                      className="rounded-full p-2 text-forest/75 transition hover:bg-forest/5 hover:text-forest"
                      title="Wishlist"
                    >
                      <Heart className="h-5 w-5" />
                    </Link>
                    <Link
                      to="/customer/cart"
                      className="relative rounded-full p-2 text-forest/75 transition hover:bg-forest/5 hover:text-forest"
                      title="Cart"
                    >
                      <ShoppingBag className="h-5 w-5" />
                      {cartCount > 0 && (
                        <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-champagne text-[10px] font-bold text-forest-dark shadow-sm">
                          {cartCount}
                        </span>
                      )}
                    </Link>
                    <Link
                      to="/customer/profile"
                      className="hidden items-center gap-1.5 rounded-full border border-forest/15 bg-white px-3.5 py-2 text-xs font-medium text-forest shadow-sm transition hover:border-champagne sm:inline-flex"
                    >
                      <User className="h-3.5 w-3.5 text-champagne-dark" />
                      <span>Profile</span>
                    </Link>
                  </>
                )}

                {user.role !== 'customer' && (
                  <Link
                    to={dashboardPath}
                    className="hidden items-center gap-2 rounded-full border border-forest/15 bg-white px-4 py-2 text-xs font-medium text-forest shadow-sm transition hover:border-champagne sm:inline-flex"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5 text-champagne-dark" />
                    <span>{user.fullName.split(' ')[0]}</span>
                  </Link>
                )}

                <button
                  onClick={handleLogout}
                  className="hidden rounded-full p-2 text-forest/60 transition hover:bg-rose-50 hover:text-rose-700 sm:inline-flex"
                  title="Sign Out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <div className="hidden items-center gap-3 sm:flex">
                <Link
                  to="/login"
                  className="text-[11px] font-medium uppercase tracking-[0.18em] text-forest hover:text-champagne-dark transition"
                >
                  Login
                </Link>
                <Link to="/register" className="btn-primary !py-2 !px-5 !text-xs">
                  Register
                </Link>
              </div>
            )}

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="rounded-full p-2 text-forest hover:bg-forest/5 lg:hidden"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="animate-fade-in border-b border-forest/10 bg-ivory px-5 py-6 shadow-editorial lg:hidden">
          <form onSubmit={handleSearch} className="mb-4">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-forest/45" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search couture..."
                className="input-editorial !pl-10 !py-2.5"
              />
            </div>
          </form>

          <div className="flex flex-col gap-3.5">
            <NavLink to="/" end onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/shop" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Explore
            </NavLink>
            <NavLink to="/categories" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Categories
            </NavLink>
            <NavLink to="/nearby-shops" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Nearby Shops
            </NavLink>
            <hr className="border-forest/10" />
            {user ? (
              <>
                {user.role === 'customer' ? (
                  <>
                    <Link
                      to="/customer/wishlist"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 text-sm font-medium text-forest"
                    >
                      <Heart className="h-4 w-4 text-champagne-dark" /> Wishlist
                    </Link>
                    <Link
                      to="/customer/cart"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 text-sm font-medium text-forest"
                    >
                      <ShoppingBag className="h-4 w-4 text-champagne-dark" /> Cart ({cartCount})
                    </Link>
                    <Link
                      to="/customer/rentals"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 text-sm font-medium text-forest"
                    >
                      <Package className="h-4 w-4 text-champagne-dark" /> My Rentals
                    </Link>
                    <Link
                      to="/customer/profile"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 text-sm font-medium text-forest"
                    >
                      <User className="h-4 w-4 text-champagne-dark" /> Profile
                    </Link>
                  </>
                ) : (
                  <Link
                    to={dashboardPath}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 text-sm font-medium text-forest"
                  >
                    <LayoutDashboard className="h-4 w-4 text-champagne-dark" /> Dashboard ({user.role})
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-left text-sm font-medium text-rose-700"
                >
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              </>
            ) : (
              <div className="flex gap-3 pt-2">
                <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary flex-1">
                  Login
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary flex-1">
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
