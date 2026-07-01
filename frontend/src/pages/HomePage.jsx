import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { MessageCircle, ShieldCheck, Truck, RefreshCw, Star, ArrowRight } from "lucide-react";
import { productAPI, categoryAPI } from "../api/services";
import ProductCard from "../components/product/ProductCard";
import { Spinner } from "../components/ui";

export default function HomePage() {
  const { data: catData } = useQuery({
    queryKey: ["categories"],
    queryFn: () => categoryAPI.getAll().then((r) => r.data.data),
  });

  const { data: featuredData } = useQuery({
    queryKey: ["featured-products"],
    queryFn: () => productAPI.getAll({ featured: true, limit: 8 }).then((r) => r.data.data),
  });

  const { data: newData } = useQuery({
    queryKey: ["new-products"],
    queryFn: () => productAPI.getAll({ sort: "newest", limit: 4 }).then((r) => r.data.data),
  });

  const categories = catData || [];
  const featured = featuredData?.products || [];
  const newArrivals = newData?.products || [];

  return (
    <div>
      {/* ── Hero ── */}
      <section className="relative h-[620px] overflow-hidden bg-red-950">
        <img
          src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=1600"
          alt="Hero"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="relative z-10 flex flex-col items-center justify-center h-full text-white text-center px-4">
          <span className="text-amber-400 text-sm font-semibold uppercase tracking-[4px] mb-4">New Collection 2026</span>
          <h1 className="text-5xl md:text-7xl font-bold mb-5 leading-tight">
            Kuber <span className="text-amber-400">Saree</span>
          </h1>
          <p className="text-lg md:text-xl text-white/80 mb-10 max-w-lg">
            Where tradition meets elegance — handpicked sarees for every occasion
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              to="/shop"
              className="bg-white text-red-900 px-8 py-3.5 rounded-full font-bold hover:bg-amber-50 transition-all transform hover:scale-105 shadow-lg text-sm"
            >
              Shop Now
            </Link>
            <a
              href="https://wa.me/919876543210"
              target="_blank"
              rel="noreferrer"
              className="bg-green-500 text-white px-8 py-3.5 rounded-full font-bold hover:bg-green-600 transition-all transform hover:scale-105 flex items-center gap-2 shadow-lg text-sm"
            >
              <MessageCircle size={18} /> WhatsApp Us
            </a>
          </div>
        </div>
        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/60">
          <div className="w-6 h-10 border-2 border-white/40 rounded-full flex items-center justify-center">
            <div className="w-1.5 h-3 bg-white/60 rounded-full animate-bounce" />
          </div>
        </div>
      </section>

      {/* ── Trust badges ── */}
      <section className="bg-red-800 text-white py-4">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: <Truck size={20} />, label: "Free Shipping", sub: "On orders above ₹999" },
            { icon: <ShieldCheck size={20} />, label: "100% Authentic", sub: "Genuine handpicked sarees" },
            { icon: <RefreshCw size={20} />, label: "Easy Returns", sub: "7 day hassle-free returns" },
            { icon: <MessageCircle size={20} />, label: "24/7 Support", sub: "Always here to help" },
          ].map((b, i) => (
            <div key={i} className="flex items-center gap-3 py-2">
              <div className="text-amber-300">{b.icon}</div>
              <div>
                <p className="font-semibold text-sm">{b.label}</p>
                <p className="text-xs text-red-200">{b.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Categories ── */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-16">
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="text-red-700 text-sm font-semibold uppercase tracking-widest">Browse</span>
              <h2 className="text-3xl font-bold text-gray-800 mt-1">Shop by Category</h2>
            </div>
            <Link to="/shop" className="text-sm text-red-800 font-medium hover:underline flex items-center gap-1">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.slice(0, 6).map((cat) => (
              <Link
                key={cat._id}
                to={`/shop?category=${cat.slug}`}
                className="group cursor-pointer"
              >
                <div className="relative overflow-hidden rounded-2xl aspect-square shadow-sm hover:shadow-md transition-all">
                  <img
                    src={cat.image?.url || "https://via.placeholder.com/200"}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute bottom-3 left-0 right-0 text-center">
                    <h3 className="text-white font-bold text-sm">{cat.name}</h3>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── Featured Products ── */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="text-red-700 text-sm font-semibold uppercase tracking-widest">Handpicked</span>
              <h2 className="text-3xl font-bold text-gray-800 mt-1">Featured Collection</h2>
            </div>
            <Link to="/shop?featured=true" className="text-sm text-red-800 font-medium hover:underline flex items-center gap-1">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          {featured.length === 0 ? (
            <div className="flex justify-center py-12"><Spinner /></div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {featured.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* ── Banner ── */}
      <section className="relative py-20 overflow-hidden mx-4 md:mx-auto max-w-7xl rounded-3xl my-8">
        <img
          src="https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?w=1200"
          alt="Bridal"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-red-950/90 to-red-900/50" />
        <div className="relative z-10 text-white px-8 md:px-16 max-w-lg">
          <span className="text-amber-400 text-sm font-semibold uppercase tracking-widest">Exclusive</span>
          <h2 className="text-4xl font-bold mt-2 mb-4">Bridal Collection 2026</h2>
          <p className="text-white/80 mb-8 text-sm leading-relaxed">
            Make your special day unforgettable with our curated bridal sarees, crafted with love and tradition.
          </p>
          <Link
            to="/shop?category=bridal"
            className="inline-flex bg-amber-400 text-red-950 px-7 py-3 rounded-full font-bold hover:bg-amber-300 transition"
          >
            Explore Bridal
          </Link>
        </div>
      </section>

      {/* ── New Arrivals ── */}
      {newArrivals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-12">
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="text-red-700 text-sm font-semibold uppercase tracking-widest">Just In</span>
              <h2 className="text-3xl font-bold text-gray-800 mt-1">New Arrivals</h2>
            </div>
            <Link to="/shop?sort=newest" className="text-sm text-red-800 font-medium hover:underline flex items-center gap-1">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {newArrivals.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}

      {/* ── Testimonials ── */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <span className="text-red-700 text-sm font-semibold uppercase tracking-widest">Reviews</span>
            <h2 className="text-3xl font-bold text-gray-800 mt-1">What Our Customers Say</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: "Priya Sharma", review: "Absolutely stunning quality! The Banarasi silk saree I ordered was exactly as shown. Will definitely order again.", stars: 5 },
              { name: "Sunita Devi", review: "Fast delivery and beautiful packaging. The Kanjivaram saree is a masterpiece. My husband loved it too!", stars: 5 },
              { name: "Meena Kapoor", review: "Great value for money. Cotton saree is very comfortable for daily wear. Customer support was very helpful.", stars: 4 },
            ].map((t, i) => (
              <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: t.stars }).map((_, s) => (
                    <Star key={s} size={14} className="text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-gray-600 text-sm leading-relaxed mb-4">"{t.review}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-red-100 text-red-700 flex items-center justify-center font-bold text-sm">
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-gray-800">{t.name}</p>
                    <p className="text-xs text-gray-400">Verified Customer</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="bg-red-800 text-white py-16">
        <div className="max-w-2xl mx-auto text-center px-4">
          <h2 className="text-3xl font-bold mb-4">Need Help Choosing?</h2>
          <p className="text-red-200 mb-8">Our saree experts are here to help you find the perfect saree for any occasion.</p>
          <a
            href="https://wa.me/919876543210"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 bg-green-500 text-white px-8 py-4 rounded-full font-bold hover:bg-green-600 transition-all text-lg"
          >
            <MessageCircle size={22} /> Chat on WhatsApp
          </a>
        </div>
      </section>
    </div>
  );
}
