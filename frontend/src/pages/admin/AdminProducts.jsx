import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Search, X } from "lucide-react";
import { productAPI, categoryAPI } from "../../api/services";
import { Button, Badge, PageLoader, Modal, Spinner, Pagination } from "../../components/ui";
import toast from "react-hot-toast";

export default function AdminProducts() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [editProduct, setEditProduct] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-products", page, search],
    queryFn: () => productAPI.getAll({ page, limit: 10, search }).then((r) => r.data.data),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: () => categoryAPI.getAll().then((r) => r.data.data),
  });

  const openCreate = () => { setEditProduct(null); setModal("create"); };
  const openEdit = (p) => { setEditProduct(p); setModal("edit"); };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product? This cannot be undone.")) return;
    setDeleting(id);
    try {
      await productAPI.delete(id);
      toast.success("Product deleted");
      qc.invalidateQueries(["admin-products"]);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete");
    } finally { setDeleting(null); }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Products</h1>
        <Button onClick={openCreate} size="md"><Plus size={16} /> Add Product</Button>
      </div>

      <div className="bg-white rounded-2xl px-4 py-3 flex gap-3 items-center shadow-sm border border-gray-100">
        <Search size={16} className="text-gray-400" />
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search products..." className="flex-1 text-sm outline-none" />
        {search && <button onClick={() => setSearch("")}><X size={16} className="text-gray-400" /></button>}
      </div>

      {isLoading ? <PageLoader /> : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>{["Product", "Category", "Price", "Stock", "Featured", "Actions"].map((h) => (
                  <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data?.products?.map((p) => (
                  <tr key={p._id} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.images?.[0]?.url} alt="" className="w-10 h-12 object-cover rounded-lg flex-shrink-0" />
                        <div>
                          <p className="font-medium text-gray-800 line-clamp-1 max-w-[200px]">{p.name}</p>
                          <p className="text-xs text-gray-400">{p.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{p.category?.name}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-red-800">₹{p.price?.toLocaleString()}</p>
                      {p.mrp > p.price && <p className="text-xs text-gray-400 line-through">₹{p.mrp?.toLocaleString()}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={p.stock === 0 ? "danger" : p.stock <= 5 ? "warning" : "success"}>
                        {p.stock === 0 ? "Out of Stock" : `${p.stock} in stock`}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${p.isFeatured ? "bg-amber-100 text-amber-700" : "bg-gray-100 text-gray-500"}`}>
                        {p.isFeatured ? "Featured" : "No"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(p)} className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"><Pencil size={15} /></button>
                        <button onClick={() => handleDelete(p._id)} disabled={deleting === p._id} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition">
                          {deleting === p._id ? <Spinner size="sm" color="red" /> : <Trash2 size={15} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data?.products?.length === 0 && <p className="text-center text-gray-400 py-10 text-sm">No products found</p>}
          </div>
          <div className="p-4 border-t">
            <Pagination page={page} pages={data?.pages || 1} onPageChange={setPage} />
          </div>
        </div>
      )}

      <ProductFormModal
        open={!!modal}
        onClose={() => setModal(null)}
        product={editProduct}
        categories={categories}
        onSuccess={() => { qc.invalidateQueries(["admin-products"]); setModal(null); }}
      />
    </div>
  );
}

// ─── Fix: useEffect se form init karo, render time pe nahi ───────────────────
const EMPTY_FORM = {
  name: "", description: "", price: "", mrp: "",
  category: "", fabric: "", color: "",
  occasion: "Daily Wear", stock: "", isFeatured: false, tags: "",
};

function ProductFormModal({ open, onClose, product, categories, onSuccess }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [images, setImages] = useState([]);
  const [saving, setSaving] = useState(false);

  const upd = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

  // Sirf tab reset karo jab modal open ho ya product change ho
  useEffect(() => {
    if (!open) return;
    if (product) {
      setForm({
        name: product.name || "",
        description: product.description || "",
        price: product.price || "",
        mrp: product.mrp || "",
        category: product.category?._id || product.category || "",
        fabric: product.fabric || "",
        color: product.color || "",
        occasion: product.occasion || "Daily Wear",
        stock: product.stock ?? "",
        isFeatured: product.isFeatured || false,
        tags: Array.isArray(product.tags) ? product.tags.join(", ") : product.tags || "",
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setImages([]);
  }, [open, product?._id]);

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      images.forEach((img) => fd.append("images", img));

      if (product) await productAPI.update(product._id, fd);
      else await productAPI.create(fd);

      toast.success(product ? "Product updated!" : "Product created!");
      onSuccess();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save product");
    } finally { setSaving(false); }
  };

  const OCCASIONS = ["Wedding", "Festive", "Party Wear", "Daily Wear", "Casual", "Office Wear"];

  return (
    <Modal open={open} onClose={onClose} title={product ? "Edit Product" : "Add New Product"} className="max-w-2xl">
      <div className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="text-sm font-medium text-gray-700 block mb-1">Product Name *</label>
            <input
              value={form.name}
              onChange={(e) => upd("name", e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-red-400"
              placeholder="Product name"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-sm font-medium text-gray-700 block mb-1">Description *</label>
            <textarea
              value={form.description}
              onChange={(e) => upd("description", e.target.value)}
              rows={3}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-red-400 resize-none"
              placeholder="Product description"
            />
          </div>
          {[
            ["Price (₹) *", "price", "number"],
            ["MRP (₹) *", "mrp", "number"],
            ["Fabric *", "fabric", "text"],
            ["Color *", "color", "text"],
            ["Stock *", "stock", "number"],
          ].map(([label, key, type]) => (
            <div key={key}>
              <label className="text-sm font-medium text-gray-700 block mb-1">{label}</label>
              <input
                type={type}
                value={form[key]}
                onChange={(e) => upd(key, e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-red-400"
              />
            </div>
          ))}
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Category *</label>
            <select
              value={form.category}
              onChange={(e) => upd("category", e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-red-400 bg-white"
            >
              <option value="">Select category</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Occasion</label>
            <select
              value={form.occasion}
              onChange={(e) => upd("occasion", e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-red-400 bg-white"
            >
              {OCCASIONS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="text-sm font-medium text-gray-700 block mb-1">Tags (comma separated)</label>
            <input
              value={form.tags}
              onChange={(e) => upd("tags", e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-red-400"
              placeholder="silk, bridal, red"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-sm font-medium text-gray-700 block mb-1">
              Images {!product && "*"}
            </label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setImages(Array.from(e.target.files))}
              className="w-full border border-dashed border-gray-300 rounded-xl px-3 py-3 text-sm text-gray-500"
            />
            {product && <p className="text-xs text-gray-400 mt-1">Leave empty to keep existing images</p>}
          </div>
          <div className="sm:col-span-2">
            <label className="flex items-center gap-2 cursor-pointer text-sm">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => upd("isFeatured", e.target.checked)}
                className="accent-red-800 w-4 h-4"
              />
              <span className="font-medium text-gray-700">Mark as Featured</span>
            </label>
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <Button variant="ghost" onClick={onClose} className="flex-1">Cancel</Button>
          <Button onClick={handleSubmit} loading={saving} className="flex-1">
            {product ? "Update" : "Create"} Product
          </Button>
        </div>
      </div>
    </Modal>
  );
}