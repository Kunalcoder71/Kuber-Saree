import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Trash2, Plus, Minus, Tag, X, ShoppingBag } from "lucide-react";
import { useCartStore } from "../store/cartStore";
import { useAuthStore } from "../store/authStore";
import { Button, Spinner, EmptyState } from "../components/ui";
import toast from "react-hot-toast";

export default function CartPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { cart, pricing, couponCode, addItem, updateItem, removeItem, applyCoupon, removeCoupon, fetchCart } = useCartStore();
  const [couponInput, setCouponInput] = useState("");
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  if (!isAuthenticated) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20">
        <EmptyState
          icon="🛒"
          title="Please login to view your cart"
          desc="Sign in to access your cart and continue shopping"
          action={<Link to="/login"><Button>Login Now</Button></Link>}
        />
      </div>
    );
  }

  const items = cart?.items || [];

  const handleQtyChange = async (productId, newQty) => {
    setUpdatingId(productId);
    try {
      if (newQty < 1) {
        await removeItem(productId);
        toast.success("Item removed");
      } else {
        await updateItem(productId, newQty);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update cart");
    } finally { setUpdatingId(null); }
  };

  const handleRemove = async (productId) => {
    setUpdatingId(productId);
    try {
      await removeItem(productId);
      toast.success("Item removed from cart");
    } catch (_) { toast.error("Failed to remove item"); }
    finally { setUpdatingId(null); }
  };

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setApplyingCoupon(true);
    try {
      await applyCoupon(couponInput.trim());
      toast.success("Coupon applied!");
      setCouponInput("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid coupon");
    } finally { setApplyingCoupon(false); }
  };

  const handleRemoveCoupon = async () => {
    try {
      await removeCoupon();
      toast.success("Coupon removed");
    } catch (_) { toast.error("Something went wrong"); }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20">
        <EmptyState
          icon="🛒"
          title="Your cart is empty"
          desc="Looks like you haven't added any sarees yet. Start exploring our beautiful collection!"
          action={<Link to="/shop"><Button>Continue Shopping</Button></Link>}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Shopping Cart ({items.length} items)</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => {
            const product = item.product;
            if (!product) return null;
            const image = product.images?.[0]?.url || "";
            const isUpdating = updatingId === product._id;

            return (
              <div key={item._id} className={`bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex gap-4 transition-opacity ${isUpdating ? "opacity-60" : ""}`}>
                {/* Image */}
                <Link to={`/product/${product.slug}`} className="flex-shrink-0">
                  <img src={image} alt={product.name} className="w-24 h-32 object-cover rounded-xl" />
                </Link>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between gap-2">
                    <div>
                      <p className="text-xs text-gray-400 mb-0.5">{product.category?.name}</p>
                      <Link to={`/product/${product.slug}`} className="font-semibold text-gray-800 text-sm hover:text-red-800 line-clamp-2">{product.name}</Link>
                    </div>
                    <button onClick={() => handleRemove(product._id)} disabled={isUpdating} className="text-gray-400 hover:text-red-600 transition flex-shrink-0 p-1">
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between flex-wrap gap-3">
                    {/* Qty controls */}
                    <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                      <button onClick={() => handleQtyChange(product._id, item.quantity - 1)} disabled={isUpdating} className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 transition">
                        <Minus size={13} />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                      <button onClick={() => handleQtyChange(product._id, item.quantity + 1)} disabled={isUpdating || item.quantity >= product.stock} className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 transition disabled:opacity-40">
                        <Plus size={13} />
                      </button>
                    </div>

                    {/* Price */}
                    <div className="text-right">
                      <p className="font-bold text-red-800 text-lg">₹{(product.price * item.quantity).toLocaleString()}</p>
                      {item.quantity > 1 && <p className="text-xs text-gray-400">₹{product.price.toLocaleString()} each</p>}
                    </div>
                  </div>

                  {product.stock <= 5 && product.stock > 0 && (
                    <p className="text-xs text-amber-600 mt-2">⚠ Only {product.stock} left in stock</p>
                  )}
                </div>
              </div>
            );
          })}

          {/* Continue shopping */}
          <Link to="/shop" className="inline-flex items-center gap-2 text-sm text-red-800 font-medium hover:underline mt-2">
            <ShoppingBag size={15} /> Continue Shopping
          </Link>
        </div>

        {/* Order Summary */}
        <div className="space-y-4">
          {/* Coupon */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2"><Tag size={16} /> Coupon Code</h3>
            {couponCode ? (
              <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-xl px-4 py-3">
                <div>
                  <p className="text-sm font-bold text-green-700">{couponCode}</p>
                  <p className="text-xs text-green-600">Discount applied ✓</p>
                </div>
                <button onClick={handleRemoveCoupon} className="text-green-700 hover:text-red-600 transition"><X size={18} /></button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  onKeyDown={(e) => e.key === "Enter" && handleApplyCoupon()}
                  placeholder="Enter coupon code"
                  className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-red-400 transition uppercase"
                />
                <Button onClick={handleApplyCoupon} loading={applyingCoupon} size="md" className="flex-shrink-0">Apply</Button>
              </div>
            )}
          </div>

          {/* Price breakdown */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-800 mb-4 text-lg">Order Summary</h3>
            {pricing ? (
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-gray-600"><span>Subtotal ({items.length} items)</span><span>₹{pricing.subtotal?.toLocaleString()}</span></div>
                {pricing.discount > 0 && <div className="flex justify-between text-green-600"><span>Coupon Discount</span><span>− ₹{pricing.discount?.toLocaleString()}</span></div>}
                <div className="flex justify-between text-gray-600"><span>GST (5%)</span><span>₹{pricing.gst?.toLocaleString()}</span></div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span className={pricing.shippingFee === 0 ? "text-green-600 font-medium" : ""}>{pricing.shippingFee === 0 ? "FREE" : `₹${pricing.shippingFee}`}</span>
                </div>
                <div className="border-t pt-3 flex justify-between font-bold text-gray-900 text-base"><span>Total</span><span className="text-red-800">₹{pricing.total?.toLocaleString()}</span></div>
                {pricing.discount > 0 && (
                  <div className="bg-green-50 rounded-xl px-3 py-2 text-center text-xs text-green-700 font-medium">
                    🎉 You're saving ₹{pricing.discount?.toLocaleString()} on this order!
                  </div>
                )}
              </div>
            ) : (
              <div className="flex justify-center py-4"><Spinner size="sm" /></div>
            )}

            <Button onClick={() => navigate("/checkout")} className="w-full mt-5" size="lg">
              Proceed to Checkout
            </Button>
            <p className="text-center text-xs text-gray-400 mt-3">🔒 Secure checkout with SSL encryption</p>
          </div>
        </div>
      </div>
    </div>
  );
}
