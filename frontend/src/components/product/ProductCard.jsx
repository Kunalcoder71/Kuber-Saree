import { Heart, ShoppingCart, Star, MessageCircle, Eye } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { useAuthStore } from "../../store/authStore";
import { useCartStore } from "../../store/cartStore";
import { userAPI } from "../../api/services";
import toast from "react-hot-toast";

export default function ProductCard({ product, wishlistIds = [], onWishlistToggle }) {
  const { isAuthenticated } = useAuthStore();
  const { addItem } = useCartStore();
  const [adding, setAdding] = useState(false);
  const [toggling, setToggling] = useState(false);

  const isInWishlist = wishlistIds.includes(product._id);
  const discount = product.mrp > product.price ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : 0;
  const image = product.images?.[0]?.url || "https://via.placeholder.com/400x500?text=No+Image";

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { toast.error("Please login to add items to cart"); return; }
    setAdding(true);
    try {
      await addItem(product._id);
      toast.success("Added to cart!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add to cart");
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { toast.error("Please login to save to wishlist"); return; }
    setToggling(true);
    try {
      await userAPI.toggleWishlist(product._id);
      onWishlistToggle?.(product._id);
      toast.success(isInWishlist ? "Removed from wishlist" : "Added to wishlist");
    } catch (_) {
      toast.error("Something went wrong");
    } finally {
      setToggling(false);
    }
  };

  const handleWhatsApp = (e) => {
    e.preventDefault();
    const msg = `Hi! I'm interested in *${product.name}*\nPrice: ₹${product.price}\n\nPlease confirm availability.`;
    window.open(`https://wa.me/919876543210?text=${encodeURIComponent(msg)}`, "_blank");
  };

  return (
    <Link to={`/product/${product.slug}`} className="group block">
      <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 hover:-translate-y-1">
        {/* Image */}
        <div className="relative aspect-[3/4] overflow-hidden bg-gray-50">
          <img
            src={image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {discount > 0 && (
              <span className="bg-red-600 text-white text-xs font-bold px-2.5 py-1 rounded-full">{discount}% OFF</span>
            )}
            {product.stock <= 5 && product.stock > 0 && (
              <span className="bg-amber-500 text-white text-xs font-medium px-2.5 py-1 rounded-full">Only {product.stock} left</span>
            )}
            {product.stock === 0 && (
              <span className="bg-gray-700 text-white text-xs font-medium px-2.5 py-1 rounded-full">Out of Stock</span>
            )}
          </div>
          {/* Wishlist button */}
          <button
            onClick={handleWishlist}
            disabled={toggling}
            className={`absolute top-3 right-3 w-9 h-9 rounded-full shadow-md flex items-center justify-center transition-all ${
              isInWishlist ? "bg-red-600 text-white" : "bg-white text-gray-700 hover:bg-red-50 hover:text-red-600"
            }`}
          >
            <Heart size={16} fill={isInWishlist ? "white" : "none"} />
          </button>
          {/* Quick view overlay */}
          <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 flex gap-2 p-3">
            <button
              onClick={handleAddToCart}
              disabled={adding || product.stock === 0}
              className="flex-1 bg-red-800 text-white py-2 rounded-xl text-sm font-semibold hover:bg-red-900 transition flex items-center justify-center gap-1.5 disabled:opacity-60"
            >
              <ShoppingCart size={15} />
              {adding ? "Adding..." : product.stock === 0 ? "Out of Stock" : "Add to Cart"}
            </button>
            <button
              onClick={handleWhatsApp}
              className="w-9 h-9 bg-green-600 text-white rounded-xl flex items-center justify-center hover:bg-green-700 transition flex-shrink-0"
            >
              <MessageCircle size={15} />
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          <p className="text-xs text-gray-400 mb-1 uppercase tracking-wide font-medium">{product.category?.name}</p>
          <h3 className="font-semibold text-gray-800 text-sm leading-snug line-clamp-2 mb-2">{product.name}</h3>
          <div className="flex items-center gap-1 mb-3">
            <Star size={13} className="text-amber-400 fill-amber-400" />
            <span className="text-xs text-gray-600">{product.rating?.toFixed(1)} <span className="text-gray-400">({product.numReviews})</span></span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-red-800">₹{product.price.toLocaleString()}</span>
            {product.mrp > product.price && (
              <span className="text-sm text-gray-400 line-through">₹{product.mrp.toLocaleString()}</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
