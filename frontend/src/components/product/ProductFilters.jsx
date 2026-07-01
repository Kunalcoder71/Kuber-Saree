import { useState } from "react";
import { X, SlidersHorizontal } from "lucide-react";
import { Button } from "../ui";

const OCCASIONS = ["Wedding", "Festive", "Party Wear", "Daily Wear", "Casual", "Office Wear"];
const FABRICS = ["Pure Silk", "Kanjivaram Silk", "Cotton", "Georgette", "Silk Blend", "Chiffon"];
const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating", label: "Highest Rated" },
  { value: "popular", label: "Most Popular" },
];

export default function ProductFilters({ categories = [], filters, onChange, onReset }) {
  const [open, setOpen] = useState(false);

  const update = (key, val) => onChange({ ...filters, [key]: val, page: 1 });

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Sort */}
      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-3">Sort By</h4>
        <div className="space-y-2">
          {SORT_OPTIONS.map((o) => (
            <label key={o.value} className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="sort" value={o.value} checked={filters.sort === o.value} onChange={() => update("sort", o.value)} className="accent-red-800" />
              <span className="text-sm text-gray-600">{o.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Categories */}
      {categories.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-3">Category</h4>
          <div className="space-y-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="category" value="" checked={!filters.category} onChange={() => update("category", "")} className="accent-red-800" />
              <span className="text-sm text-gray-600">All</span>
            </label>
            {categories.map((cat) => (
              <label key={cat._id} className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="category" value={cat.slug} checked={filters.category === cat.slug} onChange={() => update("category", cat.slug)} className="accent-red-800" />
                <span className="text-sm text-gray-600">{cat.name}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Price range */}
      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-3">
          Price Range: ₹{Number(filters.minPrice || 0).toLocaleString()} – ₹{Number(filters.maxPrice || 15000).toLocaleString()}
        </h4>
        <div className="space-y-2">
          <input type="range" min="0" max="15000" step="100" value={filters.maxPrice || 15000} onChange={(e) => update("maxPrice", e.target.value)} className="w-full accent-red-800" />
        </div>
        <div className="flex gap-2 mt-2">
          {[1000, 3000, 6000, 10000].map((v) => (
            <button key={v} onClick={() => update("maxPrice", v)} className={`text-xs px-2 py-1 rounded border transition ${filters.maxPrice == v ? "bg-red-800 text-white border-red-800" : "border-gray-300 hover:border-red-400"}`}>
              ₹{v >= 1000 ? `${v / 1000}K` : v}
            </button>
          ))}
        </div>
      </div>

      {/* Occasion */}
      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-3">Occasion</h4>
        <div className="space-y-2">
          {OCCASIONS.map((o) => (
            <label key={o} className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={filters.occasion === o} onChange={() => update("occasion", filters.occasion === o ? "" : o)} className="accent-red-800" />
              <span className="text-sm text-gray-600">{o}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Fabric */}
      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-3">Fabric</h4>
        <div className="space-y-2">
          {FABRICS.map((f) => (
            <label key={f} className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={filters.fabric === f} onChange={() => update("fabric", filters.fabric === f ? "" : f)} className="accent-red-800" />
              <span className="text-sm text-gray-600">{f}</span>
            </label>
          ))}
        </div>
      </div>

      <Button variant="outline" size="sm" className="w-full" onClick={onReset}>Reset Filters</Button>
    </div>
  );

  return (
    <>
      {/* Mobile trigger */}
      <button
        onClick={() => setOpen(true)}
        className="md:hidden flex items-center gap-2 border border-gray-300 px-4 py-2 rounded-xl text-sm font-medium hover:border-red-400 transition"
      >
        <SlidersHorizontal size={16} /> Filters
      </button>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="relative ml-auto w-80 h-full bg-white shadow-2xl overflow-y-auto p-5">
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-bold text-lg">Filters</h3>
              <button onClick={() => setOpen(false)}><X size={20} /></button>
            </div>
            <FilterContent />
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden md:block w-56 flex-shrink-0">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 sticky top-24">
          <h3 className="font-bold text-gray-800 mb-5">Filters</h3>
          <FilterContent />
        </div>
      </div>
    </>
  );
}
