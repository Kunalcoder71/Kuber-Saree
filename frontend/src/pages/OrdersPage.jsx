import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Package, ChevronRight } from "lucide-react";
import { orderAPI } from "../api/services";
import { PageLoader, EmptyState, Pagination, Badge, Button } from "../components/ui";

const STATUS_VARIANTS = {
  placed: "info",
  confirmed: "info",
  processing: "warning",
  shipped: "warning",
  delivered: "success",
  cancelled: "danger",
  returned: "default",
};

export default function OrdersPage() {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["my-orders", page],
    queryFn: () => orderAPI.getMyOrders({ page, limit: 8 }).then((r) => r.data.data),
  });

  if (isLoading) return <PageLoader />;

  const orders = data?.orders || [];
  const pages = data?.pages || 1;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">My Orders</h1>

      {orders.length === 0 ? (
        <EmptyState
          icon="📦"
          title="No orders yet"
          desc="You haven't placed any orders yet. Start shopping to see your orders here."
          action={<Link to="/shop"><Button>Start Shopping</Button></Link>}
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link key={order._id} to={`/orders/${order._id}`} className="block group">
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md hover:border-red-200 transition-all">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center text-red-700 flex-shrink-0">
                      <Package size={22} />
                    </div>
                    <div>
                      <p className="font-bold text-gray-800 text-sm">#{order.orderNumber}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">{order.items.length} item{order.items.length > 1 ? "s" : ""}</p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <Badge variant={STATUS_VARIANTS[order.status] || "default"} className="capitalize">
                      {order.status}
                    </Badge>
                    <p className="font-bold text-red-800">₹{order.pricing?.total?.toLocaleString()}</p>
                    <p className="text-xs text-gray-400 capitalize">{order.paymentMethod === "cod" ? "Cash on Delivery" : "Paid Online"}</p>
                  </div>
                </div>

                {/* Item thumbnails */}
                <div className="flex gap-2 mt-4 items-center">
                  <div className="flex -space-x-2">
                    {order.items.slice(0, 4).map((item, i) => (
                      <img key={i} src={item.image} alt={item.name} className="w-10 h-12 object-cover rounded-lg border-2 border-white shadow-sm" />
                    ))}
                    {order.items.length > 4 && (
                      <div className="w-10 h-12 rounded-lg bg-gray-100 border-2 border-white flex items-center justify-center text-xs text-gray-500 font-medium">
                        +{order.items.length - 4}
                      </div>
                    )}
                  </div>
                  <ChevronRight size={18} className="ml-auto text-gray-400 group-hover:text-red-700 transition" />
                </div>
              </div>
            </Link>
          ))}
          <Pagination page={page} pages={pages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}
