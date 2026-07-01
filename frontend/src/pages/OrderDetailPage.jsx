import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Package, MapPin, CreditCard, CheckCircle, Clock, Truck, Home, XCircle, RotateCcw } from "lucide-react";
import { orderAPI } from "../api/services";
import { Button, Badge, PageLoader, Modal } from "../components/ui";
import toast from "react-hot-toast";

const STATUS_STEPS = ["placed", "confirmed", "processing", "shipped", "delivered"];
const STATUS_VARIANTS = { placed: "info", confirmed: "info", processing: "warning", shipped: "warning", delivered: "success", cancelled: "danger", returned: "default" };
const STATUS_ICONS = { placed: <CheckCircle size={16} />, confirmed: <CheckCircle size={16} />, processing: <Package size={16} />, shipped: <Truck size={16} />, delivered: <Home size={16} />, cancelled: <XCircle size={16} />, returned: <RotateCcw size={16} /> };

export default function OrderDetailPage() {
  const { id } = useParams();
  const qc = useQueryClient();
  const [cancelModal, setCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelling, setCancelling] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["order", id],
    queryFn: () => orderAPI.getById(id).then((r) => r.data.data),
  });

  const handleCancel = async () => {
    if (!cancelReason.trim()) { toast.error("Please provide a cancellation reason"); return; }
    setCancelling(true);
    try {
      await orderAPI.cancel(id, cancelReason);
      toast.success("Order cancelled successfully");
      qc.invalidateQueries(["order", id]);
      qc.invalidateQueries(["my-orders"]);
      setCancelModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to cancel order");
    } finally { setCancelling(false); }
  };

  if (isLoading) return <PageLoader />;
  if (!data) return <div className="text-center py-20">Order not found</div>;

  const order = data;
  const currentStepIdx = STATUS_STEPS.indexOf(order.status);
  const canCancel = ["placed", "confirmed", "processing"].includes(order.status);

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <Link to="/orders" className="text-sm text-gray-500 hover:text-red-800 transition mb-1 inline-block">← Back to Orders</Link>
          <h1 className="text-2xl font-bold text-gray-800">Order #{order.orderNumber}</h1>
          <p className="text-sm text-gray-500 mt-1">
            Placed on {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={STATUS_VARIANTS[order.status] || "default"} className="capitalize text-sm px-4 py-1.5">{order.status}</Badge>
          {canCancel && (
            <Button variant="outline" size="sm" onClick={() => setCancelModal(true)}>Cancel Order</Button>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Left col */}
        <div className="md:col-span-2 space-y-6">
          {/* Status timeline */}
          {!["cancelled", "returned"].includes(order.status) && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-bold text-gray-800 mb-6">Order Status</h2>
              <div className="flex items-center gap-0">
                {STATUS_STEPS.map((step, i) => (
                  <div key={step} className="flex items-center flex-1">
                    <div className="flex flex-col items-center gap-2 flex-shrink-0">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all ${i <= currentStepIdx ? "bg-red-800 text-white shadow-md" : "bg-gray-100 text-gray-400"}`}>
                        {STATUS_ICONS[step]}
                      </div>
                      <span className={`text-xs font-medium capitalize text-center leading-tight ${i <= currentStepIdx ? "text-red-800" : "text-gray-400"}`}>
                        {step}
                      </span>
                    </div>
                    {i < STATUS_STEPS.length - 1 && (
                      <div className={`flex-1 h-1 mx-1 rounded-full mb-5 ${i < currentStepIdx ? "bg-red-800" : "bg-gray-200"}`} />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Items */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h2 className="font-bold text-gray-800 mb-4">Items Ordered ({order.items.length})</h2>
            <div className="space-y-4">
              {order.items.map((item, i) => (
                <div key={i} className="flex gap-4 pb-4 border-b last:border-b-0 last:pb-0">
                  <img src={item.image} alt={item.name} className="w-16 h-20 object-cover rounded-xl flex-shrink-0 shadow-sm" />
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800 text-sm">{item.name}</p>
                    <p className="text-xs text-gray-400 mt-1">Qty: {item.quantity}</p>
                    <p className="text-xs text-gray-400">Price: ₹{item.price?.toLocaleString()} each</p>
                  </div>
                  <p className="font-bold text-red-800 flex-shrink-0">₹{(item.price * item.quantity).toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Status History */}
          {order.statusHistory?.length > 0 && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-bold text-gray-800 mb-4">Activity Timeline</h2>
              <div className="space-y-4">
                {[...order.statusHistory].reverse().map((h, i) => (
                  <div key={i} className="flex gap-3 items-start">
                    <div className="w-2 h-2 rounded-full bg-red-600 mt-1.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-gray-800 capitalize">{h.status}</p>
                      {h.note && <p className="text-xs text-gray-500">{h.note}</p>}
                      <p className="text-xs text-gray-400 mt-0.5">{new Date(h.changedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right col */}
        <div className="space-y-4">
          {/* Price summary */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-800 mb-4">Price Details</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>₹{order.pricing?.subtotal?.toLocaleString()}</span></div>
              {order.pricing?.discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>−₹{order.pricing.discount?.toLocaleString()}</span></div>}
              <div className="flex justify-between text-gray-600"><span>GST</span><span>₹{order.pricing?.gst?.toLocaleString()}</span></div>
              <div className="flex justify-between text-gray-600"><span>Shipping</span><span className="text-green-600">FREE</span></div>
              <div className="border-t pt-2.5 flex justify-between font-bold text-gray-900"><span>Total</span><span className="text-red-800">₹{order.pricing?.total?.toLocaleString()}</span></div>
            </div>
          </div>

          {/* Payment */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2"><CreditCard size={16} className="text-red-700" /> Payment</h3>
            <div className="text-sm space-y-1.5">
              <div className="flex justify-between text-gray-600">
                <span>Method</span>
                <span className="font-medium capitalize">{order.paymentMethod === "cod" ? "Cash on Delivery" : "Online Payment"}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Status</span>
                <Badge variant={order.paymentStatus === "paid" ? "success" : order.paymentStatus === "refunded" ? "warning" : order.paymentStatus === "failed" ? "danger" : "default"} className="capitalize">
                  {order.paymentStatus}
                </Badge>
              </div>
              {order.razorpay?.paymentId && (
                <div className="mt-2 text-xs text-gray-400 break-all">ID: {order.razorpay.paymentId}</div>
              )}
            </div>
          </div>

          {/* Delivery Address */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2"><MapPin size={16} className="text-red-700" /> Deliver To</h3>
            <div className="text-sm text-gray-600 space-y-1">
              <p className="font-semibold text-gray-800">{order.shippingAddress?.fullName}</p>
              <p>{order.shippingAddress?.addressLine1}</p>
              {order.shippingAddress?.addressLine2 && <p>{order.shippingAddress.addressLine2}</p>}
              <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} – {order.shippingAddress?.pincode}</p>
              <p>📞 {order.shippingAddress?.phone}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Cancel modal */}
      <Modal open={cancelModal} onClose={() => setCancelModal(false)} title="Cancel Order">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">Are you sure you want to cancel order <strong>#{order.orderNumber}</strong>?</p>
          <textarea
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="Please tell us why you're cancelling (required)..."
            className="w-full border border-gray-200 rounded-xl p-3 text-sm outline-none focus:border-red-400 transition resize-none h-24"
          />
          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => setCancelModal(false)} className="flex-1">Keep Order</Button>
            <Button variant="danger" loading={cancelling} onClick={handleCancel} className="flex-1">Cancel Order</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
