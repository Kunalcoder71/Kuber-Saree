import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { userAPI, contactAPI } from "../api/services";
import { useAuthStore } from "../store/authStore";
import ProductCard from "../components/product/ProductCard";
import { Button, PageLoader, EmptyState, Input, Textarea } from "../components/ui";
import { useState } from "react";
import { Phone, Mail, MapPin, Clock, MessageCircle } from "lucide-react";
import toast from "react-hot-toast";

// ─── Wishlist ─────────────────────────────────────────────────────────────────
export function WishlistPage() {
  const { isAuthenticated } = useAuthStore();
  const qc = useQueryClient();

  const { data: wishlist = [], isLoading } = useQuery({
    queryKey: ["wishlist"],
    queryFn: () => userAPI.getWishlist().then((r) => r.data.data),
    enabled: isAuthenticated,
  });

  const handleWishlistToggle = () => qc.invalidateQueries(["wishlist"]);

  if (!isAuthenticated)
    return (
      <div className="max-w-4xl mx-auto px-4 py-20">
        <EmptyState icon="❤️" title="Please login" desc="Login to view your saved wishlist items"
          action={<Link to="/login"><Button>Login Now</Button></Link>} />
      </div>
    );

  if (isLoading) return <PageLoader />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">My Wishlist ({wishlist.length})</h1>
      {wishlist.length === 0 ? (
        <EmptyState icon="❤️" title="Your wishlist is empty" desc="Save sarees you love by clicking the heart icon"
          action={<Link to="/shop"><Button>Explore Collections</Button></Link>} />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {wishlist.map((p) => (
            <ProductCard key={p._id} product={p} wishlistIds={wishlist.map((w) => w._id)} onWishlistToggle={handleWishlistToggle} />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── About ────────────────────────────────────────────────────────────────────
export function AboutPage() {
  return (
    <div>
      {/* Hero */}
      <div className="relative h-72 bg-red-950 flex items-center justify-center overflow-hidden">
        <img src="https://images.unsplash.com/photo-1583391733981-5afd8f610c88?w=1200" alt="About" className="absolute inset-0 w-full h-full object-cover opacity-30" />
        <div className="relative text-white text-center px-4">
          <h1 className="text-5xl font-bold mb-3">About Us</h1>
          <p className="text-white/70 text-lg">Our story, our passion</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-16 space-y-16">
        {/* Story */}
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-red-700 text-sm font-semibold uppercase tracking-widest">Our Story</span>
            <h2 className="text-3xl font-bold text-gray-800 mt-2 mb-5">Born from a love of Indian textiles</h2>
            <p className="text-gray-600 leading-relaxed mb-4">Founded in 2010, Kuber Saree began as a small family business in the heart of Kolkata. Our founder, Mrs. Kuber Devi, had a dream — to bring the finest handloom sarees from across India to every woman's wardrobe.</p>
            <p className="text-gray-600 leading-relaxed">Today, we are proud to offer a carefully curated collection of over 500+ sarees — from the intricate zari work of Banarasi to the vibrant colours of Kanjivaram, each piece tells a story of centuries-old craftsmanship.</p>
          </div>
          <img src="https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?w=600" alt="Store" className="rounded-2xl shadow-lg w-full object-cover h-80" />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[["500+", "Sarees"], ["15K+", "Happy Customers"], ["16", "Years of Trust"], ["50+", "Weaving Clusters"]].map(([num, label]) => (
            <div key={label} className="bg-red-800 text-white rounded-2xl p-6 text-center">
              <p className="text-4xl font-bold text-amber-300 mb-1">{num}</p>
              <p className="text-sm text-red-200">{label}</p>
            </div>
          ))}
        </div>

        {/* Values */}
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-10">Our Values</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: "🤝", title: "Supporting Artisans", desc: "We work directly with weavers and craftspeople, ensuring fair wages and sustainable livelihoods." },
              { icon: "✨", title: "Authentic Quality", desc: "Every saree is hand-inspected before dispatch. If it doesn't meet our standards, it doesn't leave our warehouse." },
              { icon: "🌿", title: "Eco Conscious", desc: "We use eco-friendly packaging and encourage natural dyes and organic fabrics wherever possible." },
            ].map((v) => (
              <div key={v.title} className="bg-white rounded-2xl p-7 shadow-sm border border-gray-100">
                <div className="text-4xl mb-4">{v.icon}</div>
                <h3 className="font-bold text-gray-800 mb-2">{v.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Contact ──────────────────────────────────────────────────────────────────
export function ContactPage() {
  const [form, setForm] = useState({ name: "", phone: "", message: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await contactAPI.send(form);
      setSent(true);
      setForm({ name: "", phone: "", message: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send message");
    } finally { setSending(false); }
  };

  return (
    <div>
      <div className="relative h-60 bg-red-950 flex items-center justify-center overflow-hidden">
        <div className="relative text-white text-center px-4">
          <h1 className="text-5xl font-bold mb-3">Contact Us</h1>
          <p className="text-white/70">We'd love to hear from you</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 gap-12">
          {/* Info */}
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Get in Touch</h2>
              <p className="text-gray-500 text-sm leading-relaxed">Have questions about a saree? Need help with your order? We're here to help!</p>
            </div>
            <div className="space-y-5">
              {[
                { icon: <Phone size={20} />, label: "Phone / WhatsApp", value: "+91 98765 43210", href: "tel:+919876543210" },
                { icon: <Mail size={20} />, label: "Email", value: "hello@kubersaree.com", href: "mailto:hello@kubersaree.com" },
                { icon: <MapPin size={20} />, label: "Address", value: "123 Saree Market, Kolkata, WB 700001", href: null },
                { icon: <Clock size={20} />, label: "Working Hours", value: "Mon–Sat: 10AM – 7PM", href: null },
              ].map((c) => (
                <div key={c.label} className="flex items-start gap-4">
                  <div className="w-11 h-11 bg-red-100 rounded-xl flex items-center justify-center text-red-700 flex-shrink-0">{c.icon}</div>
                  <div>
                    <p className="text-xs text-gray-400 font-medium mb-0.5">{c.label}</p>
                    {c.href ? (
                      <a href={c.href} className="text-gray-800 font-medium text-sm hover:text-red-800 transition">{c.value}</a>
                    ) : (
                      <p className="text-gray-800 font-medium text-sm">{c.value}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <a href="https://wa.me/919876543210" target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-2.5 bg-green-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-green-700 transition text-sm">
              <MessageCircle size={18} /> Chat on WhatsApp
            </a>
          </div>

          {/* Form */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            {sent ? (
              <div className="text-center py-10 space-y-4">
                <div className="text-5xl">✅</div>
                <h3 className="text-xl font-bold text-gray-800">Message Sent!</h3>
                <p className="text-gray-500 text-sm">We'll get back to you within 24 hours.</p>
                <button onClick={() => setSent(false)} className="text-red-800 font-medium text-sm hover:underline">Send Another Message</button>
              </div>
            ) : (
              <>
                <h3 className="font-bold text-gray-800 text-lg mb-6">Send a Message</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <Input label="Your Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your full name" required />
                  <Input label="Phone Number *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="10-digit mobile number" required />
                  <Textarea label="Message *" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell us what you need help with..." rows={5} required />
                  <Button type="submit" loading={sending} className="w-full" size="lg">Send Message</Button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
