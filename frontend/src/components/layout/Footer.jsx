import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, Facebook, Instagram, MessageCircle } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-20">
      <div className="max-w-7xl mx-auto px-4 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        {/* Brand */}
        <div className="md:col-span-1">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 bg-red-700 rounded-full flex items-center justify-center text-white font-bold text-sm">KS</div>
            <span className="text-xl font-bold text-white">Kuber Saree</span>
          </div>
          <p className="text-sm leading-relaxed text-gray-400">
            Your trusted destination for traditional and modern sarees. Celebrating Indian heritage through exquisite fabrics and designs.
          </p>
          <div className="flex gap-3 mt-5">
            <a href="" className="w-9 h-9 bg-gray-800 rounded-full flex items-center justify-center hover:bg-red-700 transition"><Facebook size={16} /></a>
            <a href="https://www.instagram.com/nameiskunal_/?hl=en" className="w-9 h-9 bg-gray-800 rounded-full flex items-center justify-center hover:bg-red-700 transition"><Instagram size={16} /></a>
            <a href="https://wa.me/919876543210" target="_blank" rel="noreferrer" className="w-9 h-9 bg-gray-800 rounded-full flex items-center justify-center hover:bg-green-600 transition"><MessageCircle size={16} /></a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Quick Links</h4>
          <ul className="space-y-2.5 text-sm">
            {[["Home", "/"], ["Shop", "/shop"], ["About", "/about"], ["Contact", "/contact"]].map(([label, to]) => (
              <li key={to}><Link to={to} className="hover:text-white transition">{label}</Link></li>
            ))}
          </ul>
        </div>

        {/* Categories */}
        <div>
          <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Categories</h4>
          <ul className="space-y-2.5 text-sm">
            {["Banarasi", "Kanjivaram", "Cotton", "Bandhani", "Silk", "Bridal"].map((cat) => (
              <li key={cat}><Link to={`/shop?category=${cat.toLowerCase()}`} className="hover:text-white transition">{cat}</Link></li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Contact Us</h4>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-2"><MapPin size={15} className="mt-0.5 flex-shrink-0 text-red-400" /><span>123 Saree Market, Kolkata, West Bengal 700001</span></li>
            <li className="flex items-center gap-2"><Phone size={15} className="text-red-400" /><a href="tel:+919876543210" className="hover:text-white transition">+91 98765 43210</a></li>
            <li className="flex items-center gap-2"><Mail size={15} className="text-red-400" /><a href="mailto:hello@kubersaree.com" className="hover:text-white transition">hello@kubersaree.com</a></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gray-800 py-5">
        <p className="text-center text-xs text-gray-500">© {new Date().getFullYear()} Kuber Saree. All rights reserved.</p>
      </div>
    </footer>
  );
}
