import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ShoppingBag, Users, Package, TrendingUp, AlertTriangle, ArrowRight } from "lucide-react";
import { adminAPI, orderAPI } from "../../api/services";
import { PageLoader, Badge } from "../../components/ui";

const STATUS_VARIANTS = { placed: "info", confirmed: "info", processing: "warning", shipped: "warning", delivered: "success", cancelled: "danger" };

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: () => adminAPI.getDashboard().then((r) => r.data.data),
    refetchInterval: 30000,
  });

  if (isLoading) return <PageLoader />;

  const s = stats || {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-0.5">Welcome back! Here's what's happening today.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Revenue", value: `₹${(s.totalRevenue || 0).toLocaleString()}`, icon: <TrendingUp size={22} />, color: "bg-green-500", sub: "Paid orders only" },
          { label: "Total Orders", value: s.totalOrders || 0, icon: <ShoppingBag size={22} />, color: "bg-blue-500", sub: "All time" },
          { label: "Customers", value: s.totalUsers || 0, icon: <Users size={22} />, color: "bg-purple-500", sub: "Registered" },
          { label: "Products", value: s.totalProducts || 0, icon: <Package size={22} />, color: "bg-amber-500", sub: "In catalogue" },
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <div className={`${card.color} w-11 h-11 rounded-xl flex items-center justify-center text-white`}>{card.icon}</div>
            </div>
            <p className="text-2xl font-bold text-gray-800">{card.value}</p>
            <p className="text-sm font-medium text-gray-600 mt-0.5">{card.label}</p>
            <p className="text-xs text-gray-400 mt-0.5">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Order Status Breakdown */}
      {s.orderStatusBreakdown && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-bold text-gray-800 mb-4">Order Status Breakdown</h2>
          <div className="flex flex-wrap gap-3">
            {Object.entries(s.orderStatusBreakdown).map(([status, count]) => (
              <div key={status} className="flex items-center gap-2 bg-gray-50 rounded-xl px-4 py-2.5">
                <Badge variant={STATUS_VARIANTS[status] || "default"} className="capitalize">{status}</Badge>
                <span className="font-bold text-gray-800 text-lg">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-800">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs text-red-800 font-medium hover:underline flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="space-y-3">
            {(s.recentOrders || []).map((order) => (
              <Link key={order._id} to={`/admin/orders/${order._id}`} className="flex items-center justify-between py-2.5 border-b last:border-b-0 hover:text-red-800 transition">
                <div>
                  <p className="text-sm font-semibold text-gray-800">#{order.orderNumber}</p>
                  <p className="text-xs text-gray-400">{order.user?.name} · {new Date(order.createdAt).toLocaleDateString("en-IN")}</p>
                </div>
                <div className="text-right">
                  <Badge variant={STATUS_VARIANTS[order.status] || "default"} className="capitalize text-xs mb-1">{order.status}</Badge>
                  <p className="text-sm font-bold text-red-800">₹{order.pricing?.total?.toLocaleString()}</p>
                </div>
              </Link>
            ))}
            {(!s.recentOrders || s.recentOrders.length === 0) && <p className="text-sm text-gray-400 text-center py-4">No orders yet</p>}
          </div>
        </div>

        {/* Low Stock Alert */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-800 flex items-center gap-2">
              <AlertTriangle size={17} className="text-amber-500" /> Low Stock Alert
            </h2>
            <Link to="/admin/products" className="text-xs text-red-800 font-medium hover:underline flex items-center gap-1">
              Manage <ArrowRight size={12} />
            </Link>
          </div>
          {(!s.lowStockProducts || s.lowStockProducts.length === 0) ? (
            <div className="text-center py-8">
              <p className="text-4xl mb-2">✅</p>
              <p className="text-sm text-gray-500">All products are well-stocked!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {s.lowStockProducts.map((p) => (
                <Link key={p._id} to={`/admin/products`} className="flex items-center gap-3 py-2 border-b last:border-b-0 hover:text-red-800 transition">
                  <img src={p.images?.[0]?.url} alt="" className="w-10 h-12 object-cover rounded-lg flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{p.name}</p>
                    <p className="text-xs text-gray-400">SKU: {p.sku}</p>
                  </div>
                  <Badge variant={p.stock === 0 ? "danger" : "warning"}>{p.stock === 0 ? "Out of Stock" : `${p.stock} left`}</Badge>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Top Products */}
      {s.topProducts?.length > 0 && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-bold text-gray-800 mb-4">Top Rated Products</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b text-left text-xs text-gray-400 uppercase">{["Product", "Price", "Rating", "Reviews"].map((h) => <th key={h} className="pb-3 font-medium pr-4">{h}</th>)}</tr></thead>
              <tbody>
                {s.topProducts.map((p) => (
                  <tr key={p._id} className="border-b last:border-b-0">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <img src={p.images?.[0]?.url} alt="" className="w-10 h-12 object-cover rounded-lg flex-shrink-0" />
                        <span className="font-medium text-gray-700 line-clamp-1">{p.name}</span>
                      </div>
                    </td>
                    <td className="py-3 pr-4 font-semibold text-red-800">₹{p.price?.toLocaleString()}</td>
                    <td className="py-3 pr-4">⭐ {p.rating?.toFixed(1)}</td>
                    <td className="py-3 text-gray-500">{p.numReviews}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
