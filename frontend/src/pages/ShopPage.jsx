import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { productAPI, categoryAPI } from "../api/services";
import ProductCard from "../components/product/ProductCard";
import ProductFilters from "../components/product/ProductFilters";
import { Pagination, PageLoader, Spinner } from "../components/ui";

const DEFAULT_FILTERS = { search: "", category: "", sort: "newest", minPrice: 0, maxPrice: 15000, occasion: "", fabric: "", page: 1, limit: 12 };

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    ...DEFAULT_FILTERS,
    search: searchParams.get("search") || "",
    category: searchParams.get("category") || "",
    sort: searchParams.get("sort") || "newest",
  });
  const [searchInput, setSearchInput] = useState(filters.search);

  const { data: catData } = useQuery({ queryKey: ["categories"], queryFn: () => categoryAPI.getAll().then((r) => r.data.data) });

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["products", filters],
    queryFn: () => productAPI.getAll(filters).then((r) => r.data.data),
    keepPreviousData: true,
  });

  useEffect(() => {
    const params = {};
    if (filters.search) params.search = filters.search;
    if (filters.category) params.category = filters.category;
    if (filters.sort !== "newest") params.sort = filters.sort;
    setSearchParams(params);
  }, [filters.search, filters.category, filters.sort]);

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters((f) => ({ ...f, search: searchInput, page: 1 }));
  };

  const handleReset = () => { setFilters(DEFAULT_FILTERS); setSearchInput(""); };

  const products = data?.products || [];
  const total = data?.total || 0;
  const pages = data?.pages || 1;

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Our Collection</h1>
        <p className="text-gray-500 mt-1 text-sm">{total > 0 ? `${total} sarees found` : "Explore our handpicked sarees"}</p>
      </div>

      {/* Search bar - mobile */}
      <form onSubmit={handleSearch} className="flex gap-2 mb-6 md:hidden">
        <div className="flex-1 flex items-center bg-white border border-gray-200 rounded-xl px-3 py-2 gap-2 shadow-sm">
          <Search size={16} className="text-gray-400" />
          <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search sarees..." className="flex-1 text-sm outline-none" />
        </div>
        <button type="submit" className="bg-red-800 text-white px-4 py-2 rounded-xl text-sm font-medium">Search</button>
      </form>

      <div className="flex gap-8">
        {/* Sidebar filters */}
        <ProductFilters categories={catData || []} filters={filters} onChange={setFilters} onReset={handleReset} />

        {/* Products grid */}
        <div className="flex-1 min-w-0">
          {/* Desktop search + active filters */}
          <div className="hidden md:flex gap-3 mb-6">
            <form onSubmit={handleSearch} className="flex-1 flex items-center bg-white border border-gray-200 rounded-xl px-4 py-2.5 gap-2 shadow-sm">
              <Search size={16} className="text-gray-400" />
              <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search sarees by name, fabric, color..." className="flex-1 text-sm outline-none" />
              <button type="submit" className="text-xs text-red-800 font-medium px-2">Search</button>
            </form>
          </div>

          {/* Active filter chips */}
          {(filters.category || filters.occasion || filters.fabric || filters.maxPrice < 15000) && (
            <div className="flex flex-wrap gap-2 mb-5">
              {filters.category && <FilterChip label={`Category: ${filters.category}`} onRemove={() => setFilters((f) => ({ ...f, category: "", page: 1 }))} />}
              {filters.occasion && <FilterChip label={`Occasion: ${filters.occasion}`} onRemove={() => setFilters((f) => ({ ...f, occasion: "", page: 1 }))} />}
              {filters.fabric && <FilterChip label={`Fabric: ${filters.fabric}`} onRemove={() => setFilters((f) => ({ ...f, fabric: "", page: 1 }))} />}
              {filters.maxPrice < 15000 && <FilterChip label={`Under ₹${Number(filters.maxPrice).toLocaleString()}`} onRemove={() => setFilters((f) => ({ ...f, maxPrice: 15000, page: 1 }))} />}
              <button onClick={handleReset} className="text-xs text-red-700 underline">Clear all</button>
            </div>
          )}

          {isLoading ? (
            <PageLoader />
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <div className="text-6xl">🧣</div>
              <h3 className="text-xl font-bold text-gray-600">No sarees found</h3>
              <p className="text-gray-400 text-sm">Try adjusting your filters or search query</p>
              <button onClick={handleReset} className="text-red-800 underline text-sm">Reset filters</button>
            </div>
          ) : (
            <div className={`transition-opacity duration-200 ${isFetching ? "opacity-60" : "opacity-100"}`}>
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {products.map((p) => <ProductCard key={p._id} product={p} />)}
              </div>
              <Pagination page={filters.page} pages={pages} onPageChange={(p) => setFilters((f) => ({ ...f, page: p }))} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterChip({ label, onRemove }) {
  return (
    <span className="flex items-center gap-1.5 bg-red-50 text-red-800 text-xs font-medium px-3 py-1.5 rounded-full border border-red-200">
      {label}
      <button onClick={onRemove} className="hover:text-red-600 font-bold">×</button>
    </span>
  );
}
