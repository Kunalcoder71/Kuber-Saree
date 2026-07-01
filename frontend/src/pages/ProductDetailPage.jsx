import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Heart, ShoppingCart, MessageCircle, ChevronLeft, ChevronRight, ShieldCheck, Truck, RotateCcw, Star } from "lucide-react";
import { productAPI, reviewAPI } from "../api/services";
import { userAPI } from "../api/services";
import { useAuthStore } from "../store/authStore";
import { useCartStore } from "../store/cartStore";
import { Button, StarRating, PageLoader, Badge, Spinner } from "../components/ui";
import ProductCard from "../components/product/ProductCard";
import toast from "react-hot-toast";

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { isAuthenticated } = useAuthStore();
  const { addItem } = useCartStore();
  const [imgIdx, setImgIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["product", slug],
    queryFn: () => productAPI.getBySlug(slug).then((r) => r.data.data),
    onSuccess: async (d) => {
      if (isAuthenticated) {
        try {
          const wl = await userAPI.getWishlist();
          const ids = wl.data.data.map((p) => p._id);
          setInWishlist(ids.includes(d.product._id));
        } catch (_) {}
      }
    },
  });

  const { data: reviewData, refetch: refetchReviews } = useQuery({
    queryKey: ["reviews", data?.product?._id],
    queryFn: () => reviewAPI.getForProduct(data.product._id).then((r) => r.data.data),
    enabled: !!data?.product?._id,
  });

  if (isLoading) return <PageLoader />;
  if (!data) return <div className="text-center py-20">Product not found</div>;

  const { product, similar = [] } = data;
  const images = product.images || [];
  const discount = product.mrp > product.price ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : 0;

  const handleAddToCart = async () => {
    if (!isAuthenticated) { toast.error("Please login to add to cart"); return; }
    setAdding(true);
    try {
      await addItem(product._id, qty);
      toast.success("Added to cart!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add to cart");
    } finally { setAdding(false); }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) { toast.error("Please login"); return; }
    try {
      const { data: r } = await userAPI.toggleWishlist(product._id);
      setInWishlist(r.data.added);
      toast.success(r.message);
    } catch (_) { toast.error("Something went wrong"); }
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) { toast.error("Please login"); return; }
    await handleAddToCart();
    window.location.href = "/cart";
  };

  const handleWhatsApp = () => {
    const msg = `Hi! I'm interested in *${product.name}*\nPrice: ₹${product.price}\n\nPlease confirm availability.`;
    window.open(`https://wa.me/919876543210?text=${encodeURIComponent(msg)}`, "_blank");
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { toast.error("Please login to leave a review"); return; }
    setSubmittingReview(true);
    try {
      await reviewAPI.create(product._id, { rating: reviewRating, comment: reviewComment });
      toast.success("Review submitted!");
      setReviewComment("");
      setReviewRating(5);
      refetchReviews();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit review");
    } finally { setSubmittingReview(false); }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 mb-8 flex items-center gap-2">
        <Link to="/" className="hover:text-red-800">Home</Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-red-800">Shop</Link>
        <span>/</span>
        <span className="text-gray-800 truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Main grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
        {/* Images */}
        <div>
          <div className="relative aspect-[3/4] bg-gray-100 rounded-2xl overflow-hidden mb-3 shadow-sm">
            <img src={images[imgIdx]?.url || ""} alt={product.name} className="w-full h-full object-cover" />
            {discount > 0 && <span className="absolute top-4 left-4 bg-red-600 text-white text-sm font-bold px-3 py-1.5 rounded-full">{discount}% OFF</span>}
            {images.length > 1 && (
              <>
                <button onClick={() => setImgIdx((i) => (i - 1 + images.length) % images.length)} className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 rounded-full flex items-center justify-center shadow hover:bg-white transition">
                  <ChevronLeft size={18} />
                </button>
                <button onClick={() => setImgIdx((i) => (i + 1) % images.length)} className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 rounded-full flex items-center justify-center shadow hover:bg-white transition">
                  <ChevronRight size={18} />
                </button>
              </>
            )}
          </div>
          {/* Thumbnails */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {images.map((img, i) => (
              <button key={i} onClick={() => setImgIdx(i)} className={`flex-shrink-0 w-16 h-20 rounded-xl overflow-hidden border-2 transition ${i === imgIdx ? "border-red-800" : "border-transparent hover:border-gray-300"}`}>
                <img src={img.url} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div>
          <Badge variant="default" className="mb-3">{product.category?.name}</Badge>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3 leading-snug">{product.name}</h1>
          <div className="flex items-center gap-3 mb-5">
            <StarRating rating={product.rating} count={product.numReviews} />
            <span className="text-sm text-gray-400">|</span>
            <span className={`text-sm font-medium ${product.stock === 0 ? "text-red-600" : product.stock <= 5 ? "text-amber-600" : "text-green-600"}`}>
              {product.stock === 0 ? "Out of Stock" : product.stock <= 5 ? `Only ${product.stock} left` : "In Stock"}
            </span>
          </div>

          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-4xl font-bold text-red-800">₹{product.price.toLocaleString()}</span>
            {product.mrp > product.price && <span className="text-xl text-gray-400 line-through">₹{product.mrp.toLocaleString()}</span>}
            {discount > 0 && <Badge variant="danger">Save {discount}%</Badge>}
          </div>

          <p className="text-gray-600 text-sm leading-relaxed mb-6">{product.description}</p>

          {/* Details */}
          <div className="grid grid-cols-2 gap-3 mb-6 text-sm">
            {[["Fabric", product.fabric], ["Color", product.color], ["Occasion", product.occasion], ["Length", product.length], ["SKU", product.sku], ["Care", product.careInstructions]].map(([k, v]) => v && (
              <div key={k} className="bg-gray-50 rounded-xl px-3 py-2.5">
                <span className="text-gray-400 text-xs">{k}</span>
                <p className="font-medium text-gray-800 text-xs mt-0.5">{v}</p>
              </div>
            ))}
          </div>

          {/* Quantity */}
          {product.stock > 0 && (
            <div className="flex items-center gap-3 mb-5">
              <span className="text-sm font-medium text-gray-700">Qty:</span>
              <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-9 h-9 flex items-center justify-center hover:bg-gray-100 transition text-lg font-medium">−</button>
                <span className="w-10 text-center text-sm font-semibold">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))} className="w-9 h-9 flex items-center justify-center hover:bg-gray-100 transition text-lg font-medium">+</button>
              </div>
            </div>
          )}

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <Button onClick={handleAddToCart} loading={adding} disabled={product.stock === 0} className="flex-1 gap-2" size="lg">
              <ShoppingCart size={18} /> {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
            </Button>
            <Button onClick={handleBuyNow} disabled={product.stock === 0} variant="secondary" className="flex-1" size="lg">
              Buy Now
            </Button>
            <button onClick={handleWishlist} className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center flex-shrink-0 transition ${inWishlist ? "bg-red-600 border-red-600 text-white" : "border-gray-300 text-gray-600 hover:border-red-400"}`}>
              <Heart size={18} fill={inWishlist ? "white" : "none"} />
            </button>
            <button onClick={handleWhatsApp} className="w-12 h-12 rounded-xl bg-green-600 text-white flex items-center justify-center flex-shrink-0 hover:bg-green-700 transition">
              <MessageCircle size={18} />
            </button>
          </div>

          {/* Trust */}
          <div className="grid grid-cols-3 gap-3 border-t pt-5">
            {[{ icon: <Truck size={16} />, text: "Free Delivery" }, { icon: <RotateCcw size={16} />, text: "7 Day Return" }, { icon: <ShieldCheck size={16} />, text: "100% Authentic" }].map((b, i) => (
              <div key={i} className="flex flex-col items-center gap-1.5 text-center">
                <div className="w-9 h-9 bg-red-50 rounded-full flex items-center justify-center text-red-700">{b.icon}</div>
                <span className="text-xs text-gray-500 font-medium">{b.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="mb-16">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Customer Reviews</h2>
        <div className="grid md:grid-cols-2 gap-8">
          {/* Write review */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-800 mb-4">Write a Review</h3>
            {isAuthenticated ? (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="text-sm text-gray-600 mb-2 block">Rating</label>
                  <StarRating rating={reviewRating} size={24} interactive onChange={setReviewRating} />
                </div>
                <textarea
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your experience..."
                  className="w-full border border-gray-200 rounded-xl p-3 text-sm outline-none focus:border-red-400 transition resize-none h-24"
                />
                <Button type="submit" loading={submittingReview} size="md">Submit Review</Button>
              </form>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500 text-sm mb-3">Login to write a review</p>
                <Link to="/login" className="text-red-800 font-medium text-sm underline">Login now</Link>
              </div>
            )}
          </div>

          {/* Reviews list */}
          <div className="space-y-4">
            {reviewData?.reviews?.length === 0 && <p className="text-gray-400 text-sm">No reviews yet. Be the first!</p>}
            {reviewData?.reviews?.map((rev) => (
              <div key={rev._id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-red-100 text-red-700 text-sm font-bold flex items-center justify-center">
                      {rev.user?.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800">{rev.user?.name}</p>
                      {rev.isVerifiedPurchase && <span className="text-xs text-green-600 font-medium">✓ Verified Purchase</span>}
                    </div>
                  </div>
                  <StarRating rating={rev.rating} size={13} />
                </div>
                <p className="text-sm text-gray-600">{rev.comment}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Similar products */}
      {similar.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Similar Products</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {similar.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  );
}
