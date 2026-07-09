import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { ShoppingCart, Heart, Search, Menu, X, User, LogOut, Package, Settings, ChevronDown } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { useCartStore } from "../../store/cartStore";
import toast from "react-hot-toast";
import logo from '../../assets/logo.png';
export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, logout, isAdmin } = useAuthStore();
  const { itemCount, fetchCart, cart } = useCartStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const dropRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (isAuthenticated) fetchCart();
  }, [isAuthenticated]);

  useEffect(() => {
    const close = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setUserMenuOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) { navigate(`/shop?search=${encodeURIComponent(search.trim())}`); setSearch(""); }
  };

  const handleLogout = async () => {
    await logout();
    useCartStore.getState().reset();
    toast.success("Logged out successfully");
    navigate("/");
    setUserMenuOpen(false);
  };

  const cartCount = cart?.items?.length || 0;

  const navLinks = [
    { label: "Home", to: "/" },
    { label: "Collections", to: "/shop" },
    { label: "About", to: "/about" },
    { label: "Contact", to: "/contact" },
  ];

  return (
    <nav className={`sticky top-0 z-50 bg-white transition-shadow duration-300 ${scrolled ? "shadow-md" : "shadow-sm"}`}>
      {/* Top bar */}
      <div className="bg-red-900 text-white text-xs text-center py-1.5 hidden md:block">
        🎉 Free shipping on orders above ₹999 &nbsp;|&nbsp; Use code <strong>WELCOME10</strong> for 10% off your first order
      </div>

      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <img
              src={logo}
              alt="Kuber Saree Logo"
              className="w-9 h-9 rounded-full object-cover"
            />

            <span className="text-xl font-bold text-red-900 hidden sm:block tracking-wide">
              Kuber Saree
            </span>
          </Link>

          {/* Nav Links - desktop */}
          <div className="hidden md:flex items-center gap-7">
            {navLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={`text-sm font-medium transition-colors duration-150 hover:text-red-800 ${location.pathname === l.to ? "text-red-800 border-b-2 border-red-800 pb-0.5" : "text-gray-600"}`}
              >
                {l.label}
              </Link>
            ))}
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-3">
            {/* Search */}
            <form onSubmit={handleSearch} className="hidden md:flex items-center bg-gray-100 rounded-full px-3 py-1.5 gap-2">
              <Search size={16} className="text-gray-400 flex-shrink-0" />
              <input
                type="text"
                placeholder="Search sarees..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-transparent text-sm outline-none w-36 placeholder-gray-400"
              />
            </form>

            {/* Wishlist */}
            {isAuthenticated && (
              <Link to="/wishlist" className="relative p-2 hover:text-red-800 transition-colors">
                <Heart size={20} />
              </Link>
            )}

            {/* Cart */}
            <Link to="/cart" className="relative p-2 hover:text-red-800 transition-colors">
              <ShoppingCart size={20} />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 w-5 h-5 bg-red-600 text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </Link>

            {/* User menu */}
            {isAuthenticated ? (
              <div className="relative" ref={dropRef}>
                <button
                  onClick={() => setUserMenuOpen((p) => !p)}
                  className="flex items-center gap-1.5 p-1.5 rounded-full hover:bg-gray-100 transition"
                >
                  {user?.avatar?.url ? (
                    <img src={user.avatar.url} alt="avatar" className="w-8 h-8 rounded-full object-cover" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-red-100 text-red-800 flex items-center justify-center font-bold text-sm">
                      {user?.name?.[0]?.toUpperCase()}
                    </div>
                  )}
                  <ChevronDown size={14} className="text-gray-500 hidden md:block" />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border py-2 z-50">
                    <div className="px-4 py-2 border-b">
                      <p className="font-semibold text-sm text-gray-800 truncate">{user?.name}</p>
                      <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                    </div>
                    <Link to="/profile" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-gray-50 transition">
                      <User size={15} /> My Profile
                    </Link>
                    <Link to="/orders" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-gray-50 transition">
                      <Package size={15} /> My Orders
                    </Link>
                    {isAdmin() && (
                      <Link to="/admin" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-gray-50 transition text-red-700 font-medium">
                        <Settings size={15} /> Admin Panel
                      </Link>
                    )}
                    <div className="border-t mt-1 pt-1">
                      <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 w-full transition">
                        <LogOut size={15} /> Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-red-800 transition px-3 py-2">Login</Link>
                <Link to="/register" className="text-sm font-semibold bg-red-800 text-white px-4 py-2 rounded-lg hover:bg-red-900 transition">Register</Link>
              </div>
            )}

            {/* Mobile hamburger */}
            <button onClick={() => setMenuOpen((p) => !p)} className="md:hidden p-2">
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t pb-4 pt-2 space-y-1">
            <form onSubmit={handleSearch} className="flex items-center bg-gray-100 rounded-full px-3 py-2 gap-2 mx-2 mb-3">
              <Search size={16} className="text-gray-400" />
              <input type="text" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="bg-transparent text-sm outline-none flex-1" />
            </form>
            {navLinks.map((l) => (
              <Link key={l.to} to={l.to} onClick={() => setMenuOpen(false)} className="block px-4 py-2.5 text-sm font-medium hover:bg-gray-50 rounded-lg transition">
                {l.label}
              </Link>
            ))}
            {!isAuthenticated && (
              <div className="flex gap-2 px-4 pt-2">
                <Link to="/login" onClick={() => setMenuOpen(false)} className="flex-1 text-center py-2 border border-red-800 text-red-800 rounded-lg text-sm font-medium">Login</Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} className="flex-1 text-center py-2 bg-red-800 text-white rounded-lg text-sm font-medium">Register</Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}