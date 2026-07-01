import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CreditCard, Truck, MapPin, Plus, CheckCircle } from "lucide-react";
import { useCartStore } from "../store/cartStore";
import { useAuthStore } from "../store/authStore";
import { orderAPI, userAPI } from "../api/services";
import { Button, Spinner, Modal } from "../components/ui";
import toast from "react-hot-toast";

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { cart, pricing, fetchCart, reset: resetCart } = useCartStore();
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("razorpay");
  const [placing, setPlacing] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [newAddress, setNewAddress] = useState({ fullName: "", phone: "", addressLine1: "", addressLine2: "", city: "", state: "", pincode: "" });

  useEffect(() => {
    fetchCart();
    loadAddresses();
  }, []);

  const loadAddresses = async () => {
    try {
      const { data } = await userAPI.getAddresses();
      const addrs = data.data || [];
      setAddresses(addrs);
      const def = addrs.find((a) => a.isDefault);
      if (def) setSelectedAddressId(def._id);
      else if (addrs.length > 0) setSelectedAddressId(addrs[0]._id);
    } catch (_) {}
  };

  const handleAddAddress = async () => {
    try {
      const { data } = await userAPI.addAddress({ ...newAddress, isDefault: addresses.length === 0 });
      const newAddrs = data.data;
      setAddresses(newAddrs);
      const latest = newAddrs[newAddrs.length - 1];
      setSelectedAddressId(latest._id);
      setShowAddressModal(false);
      setNewAddress({ fullName: "", phone: "", addressLine1: "", addressLine2: "", city: "", state: "", pincode: "" });
      toast.success("Address added");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add address");
    }
  };

  const loadRazorpayScript = () =>
    new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handlePlaceOrder = async () => {
    if (!selectedAddressId && addresses.length > 0) { toast.error("Please select a delivery address"); return; }
    if (addresses.length === 0) { toast.error("Please add a delivery address"); return; }

    setPlacing(true);
    try {
      const { data } = await orderAPI.create({ addressId: selectedAddressId, paymentMethod });
      const result = data.data;

      if (paymentMethod === "cod") {
        toast.success("Order placed successfully!");
        resetCart();
        navigate(`/orders/${result.order._id}`);
        return;
      }

      // Razorpay flow
      const loaded = await loadRazorpayScript();
      if (!loaded) { toast.error("Failed to load payment gateway. Please try again."); setPlacing(false); return; }

      const options = {
        key: result.key,
        amount: result.razorpayOrder.amount,
        currency: "INR",
        name: "Kuber Saree",
        description: `Order #${result.order.orderNumber}`,
        order_id: result.razorpayOrder.id,
        prefill: { name: user?.name, email: user?.email, contact: user?.phone },
        theme: { color: "#991B1B" },
        handler: async (response) => {
          try {
            await orderAPI.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderId: result.order._id,
            });
            toast.success("Payment successful! Order confirmed.");
            resetCart();
            navigate(`/orders/${result.order._id}`);
          } catch (_) {
            toast.error("Payment verification failed. Contact support.");
          }
        },
        modal: {
          ondismiss: async () => {
            try {
              await orderAPI.paymentFailed(result.order._id);
            } catch (_) {}
            toast.error("Payment cancelled.");
            setPlacing(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to place order");
      setPlacing(false);
    }
  };

  const items = cart?.items || [];

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Checkout</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left: Address + Payment */}
        <div className="lg:col-span-2 space-y-6">
          {/* Delivery Address */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-gray-800 flex items-center gap-2"><MapPin size={18} className="text-red-700" /> Delivery Address</h2>
              <button onClick={() => setShowAddressModal(true)} className="flex items-center gap-1.5 text-sm text-red-800 font-medium hover:underline">
                <Plus size={15} /> Add New
              </button>
            </div>

            {addresses.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-400 text-sm mb-3">No saved addresses</p>
                <Button onClick={() => setShowAddressModal(true)} variant="outline" size="sm"><Plus size={14} /> Add Address</Button>
              </div>
            ) : (
              <div className="space-y-3">
                {addresses.map((addr) => (
                  <label key={addr._id} className={`flex gap-3 p-4 rounded-xl border-2 cursor-pointer transition ${selectedAddressId === addr._id ? "border-red-800 bg-red-50" : "border-gray-200 hover:border-gray-300"}`}>
                    <input type="radio" name="address" checked={selectedAddressId === addr._id} onChange={() => setSelectedAddressId(addr._id)} className="accent-red-800 mt-1 flex-shrink-0" />
                    <div className="text-sm">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-gray-800">{addr.fullName}</span>
                        {addr.isDefault && <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">Default</span>}
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{addr.label || "Home"}</span>
                      </div>
                      <p className="text-gray-600">{addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ""}</p>
                      <p className="text-gray-600">{addr.city}, {addr.state} – {addr.pincode}</p>
                      <p className="text-gray-500 mt-0.5">📞 {addr.phone}</p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h2 className="font-bold text-gray-800 mb-5 flex items-center gap-2"><CreditCard size={18} className="text-red-700" /> Payment Method</h2>
            <div className="space-y-3">
              <label className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition ${paymentMethod === "razorpay" ? "border-red-800 bg-red-50" : "border-gray-200 hover:border-gray-300"}`}>
                <input type="radio" name="payment" value="razorpay" checked={paymentMethod === "razorpay"} onChange={() => setPaymentMethod("razorpay")} className="accent-red-800" />
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white text-xs font-bold">R</div>
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">Pay Online</p>
                    <p className="text-xs text-gray-500">UPI, Cards, Netbanking — via Razorpay</p>
                  </div>
                </div>
              </label>
              <label className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition ${paymentMethod === "cod" ? "border-red-800 bg-red-50" : "border-gray-200 hover:border-gray-300"}`}>
                <input type="radio" name="payment" value="cod" checked={paymentMethod === "cod"} onChange={() => setPaymentMethod("cod")} className="accent-red-800" />
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center text-white"><Truck size={18} /></div>
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">Cash on Delivery</p>
                    <p className="text-xs text-gray-500">Pay when your order arrives</p>
                  </div>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right: Summary */}
        <div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 sticky top-24">
            <h2 className="font-bold text-gray-800 mb-4 text-lg">Order Summary</h2>

            {/* Items */}
            <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
              {items.map((item) => (
                <div key={item._id} className="flex gap-3 items-center">
                  <img src={item.product?.images?.[0]?.url} alt="" className="w-12 h-16 object-cover rounded-lg flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-700 line-clamp-2">{item.product?.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-sm font-semibold text-gray-800 flex-shrink-0">₹{(item.product?.price * item.quantity).toLocaleString()}</p>
                </div>
              ))}
            </div>

            {/* Pricing */}
            {pricing && (
              <div className="border-t pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>₹{pricing.subtotal?.toLocaleString()}</span></div>
                {pricing.discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>−₹{pricing.discount?.toLocaleString()}</span></div>}
                <div className="flex justify-between text-gray-600"><span>GST (5%)</span><span>₹{pricing.gst?.toLocaleString()}</span></div>
                <div className="flex justify-between text-gray-600"><span>Shipping</span><span className="text-green-600 font-medium">FREE</span></div>
                <div className="border-t pt-2 flex justify-between font-bold text-gray-900"><span>Total</span><span className="text-red-800 text-lg">₹{pricing.total?.toLocaleString()}</span></div>
              </div>
            )}

            <Button onClick={handlePlaceOrder} loading={placing} className="w-full mt-5" size="lg">
              {placing ? "Processing..." : paymentMethod === "razorpay" ? "Pay Now" : "Place Order"}
            </Button>
            <p className="text-center text-xs text-gray-400 mt-3">🔒 SSL Secured · 100% Safe</p>
          </div>
        </div>
      </div>

      {/* Add Address Modal */}
      <Modal open={showAddressModal} onClose={() => setShowAddressModal(false)} title="Add New Address">
        <div className="space-y-4">
          {[
            { label: "Full Name *", key: "fullName", placeholder: "Your full name" },
            { label: "Phone *", key: "phone", placeholder: "10-digit mobile number" },
            { label: "Address Line 1 *", key: "addressLine1", placeholder: "House/Flat no, Street" },
            { label: "Address Line 2", key: "addressLine2", placeholder: "Landmark (optional)" },
            { label: "City *", key: "city", placeholder: "City" },
            { label: "State *", key: "state", placeholder: "State" },
            { label: "Pincode *", key: "pincode", placeholder: "6-digit pincode" },
          ].map((f) => (
            <div key={f.key}>
              <label className="text-sm font-medium text-gray-700 block mb-1">{f.label}</label>
              <input
                value={newAddress[f.key]}
                onChange={(e) => setNewAddress((p) => ({ ...p, [f.key]: e.target.value }))}
                placeholder={f.placeholder}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-red-400 transition"
              />
            </div>
          ))}
          <div className="flex gap-3 pt-2">
            <Button onClick={() => setShowAddressModal(false)} variant="ghost" className="flex-1">Cancel</Button>
            <Button onClick={handleAddAddress} className="flex-1">Save Address</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
