import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, Package, Tags, ShoppingBag, Users, Ticket, MessageSquare, LogOut, ChevronRight, Menu, X } from "lucide-react";
import { useState } from "react";
import { useAuthStore } from "../../store/authStore";
import { useCartStore } from "../../store/cartStore";
import { Toaster } from "react-hot-toast";
import toast from "react-hot-toast";

const NAV = [
  { to: "/admin", label: "Dashboard", icon: <LayoutDashboard size={18} />, end: true },
  { to: "/admin/products", label: "Products", icon: <Package size={18} /> },
  { to: "/admin/categories", label: "Categories", icon: <Tags size={18} /> },
  { to: "/admin/orders", label: "Orders", icon: <ShoppingBag size={18} /> },
  { to: "/admin/users", label: "Users", icon: <Users size={18} /> },
  { to: "/admin/coupons", label: "Coupons", icon: <Ticket size={18} /> },
  { to: "/admin/messages", label: "Messages", icon: <MessageSquare size={18} /> },
];

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { logout } = useAuthStore();

  const handleLogout = async () => {
    await logout();
    useCartStore.getState().reset();
    toast.success("Logged out");
    navigate("/login");
  };

  const Sidebar = () => (
    <div className="flex flex-col h-full bg-gray-900 text-white">
      <div className="px-5 py-6 border-b border-gray-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-red-700 rounded-xl flex items-center justify-center text-white font-bold text-sm">KS</div>
          <div>
            <p className="font-bold text-sm">Kuber Saree</p>
            <p className="text-xs text-gray-400">Admin Panel</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive ? "bg-red-700 text-white shadow" : "text-gray-400 hover:bg-gray-800 hover:text-white"
              }`
            }
          >
            <span className="flex items-center gap-3">{n.icon}{n.label}</span>
            <ChevronRight size={14} className="opacity-40" />
          </NavLink>
        ))}
      </nav>
      <div className="px-3 py-4 border-t border-gray-800 space-y-1">
        <NavLink to="/" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-400 hover:bg-gray-800 hover:text-white transition">
          <ChevronRight size={18} className="rotate-180" /> View Store
        </NavLink>
        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-400 hover:bg-red-900/30 hover:text-red-300 transition">
          <LogOut size={18} /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />

      {/* Desktop sidebar */}
      <div className="hidden md:flex w-60 flex-shrink-0 flex-col"><Sidebar /></div>

      {/* Mobile sidebar drawer */}
      {open && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="relative w-64 h-full shadow-2xl"><Sidebar /></div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="bg-white border-b px-5 py-3.5 flex items-center justify-between flex-shrink-0 shadow-sm">
          <button onClick={() => setOpen(true)} className="md:hidden p-1 text-gray-600"><Menu size={22} /></button>
          <div className="hidden md:block" />
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-red-100 text-red-700 rounded-full flex items-center justify-center text-sm font-bold">A</div>
            <span className="text-sm font-medium text-gray-700 hidden sm:block">Admin</span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-5">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
