import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Search, X, Plus, Pencil, Trash2, Eye } from "lucide-react";
import { orderAPI, categoryAPI, adminAPI, couponAPI, contactAPI } from "../../api/services";
import { Button, Badge, PageLoader, Pagination, Modal } from "../../components/ui";
import toast from "react-hot-toast";

const STATUS_VARIANTS = { placed: "info", confirmed: "info", processing: "warning", shipped: "warning", delivered: "success", cancelled: "danger", returned: "default" };
const ORDER_STATUSES = ["confirmed", "processing", "shipped", "delivered", "cancelled", "returned"];

// ─── Admin Orders ─────────────────────────────────────────────────────────────
export function AdminOrders() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [updateModal, setUpdateModal] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [note, setNote] = useState("");
  const [updating, setUpdating] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-orders", page, search, status],
    queryFn: () => orderAPI.getAll({ page, limit: 10, search, status }).then((r) => r.data.data),
  });

  const handleUpdateStatus = async () => {
    if (!newStatus) return;
    setUpdating(true);
    try {
      await orderAPI.updateStatus(updateModal._id, { status: newStatus, note });
      toast.success("Status updated");
      qc.invalidateQueries(["admin-orders"]);
      setUpdateModal(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    } finally { setUpdating(false); }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-gray-800">Orders</h1>
      <div className="flex flex-wrap gap-3">
        <div className="flex items-center bg-white border border-gray-200 rounded-xl px-3 py-2.5 gap-2 flex-1 min-w-48">
          <Search size={15} className="text-gray-400" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search order #..." className="text-sm outline-none flex-1" />
          {search && <button onClick={() => setSearch("")}><X size={14} className="text-gray-400" /></button>}
        </div>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-white outline-none">
          <option value="">All Statuses</option>
          {["placed", ...ORDER_STATUSES].map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
        </select>
      </div>

      {isLoading ? <PageLoader /> : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>{["Order #", "Customer", "Items", "Total", "Payment", "Status", "Date", "Actions"].map((h) => (
                  <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data?.orders?.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3 font-mono text-xs font-medium text-gray-800">#{order.orderNumber}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-700 text-xs">{order.user?.name}</p>
                      <p className="text-gray-400 text-xs">{order.user?.email}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{order.items.length}</td>
                    <td className="px-4 py-3 font-bold text-red-800">₹{order.pricing?.total?.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <Badge variant={order.paymentStatus === "paid" ? "success" : order.paymentStatus === "failed" ? "danger" : "default"} className="capitalize text-xs">{order.paymentStatus}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={STATUS_VARIANTS[order.status] || "default"} className="capitalize text-xs">{order.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs">{new Date(order.createdAt).toLocaleDateString("en-IN")}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => { setUpdateModal(order); setNewStatus(""); setNote(""); }} className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition">
                        <Pencil size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data?.orders?.length === 0 && <p className="text-center text-gray-400 py-10 text-sm">No orders found</p>}
          </div>
          <div className="p-4 border-t"><Pagination page={page} pages={data?.pages || 1} onPageChange={setPage} /></div>
        </div>
      )}

      <Modal open={!!updateModal} onClose={() => setUpdateModal(null)} title={`Update Order #${updateModal?.orderNumber}`}>
        <div className="space-y-4">
          <p className="text-sm text-gray-600">Current status: <Badge variant={STATUS_VARIANTS[updateModal?.status]} className="capitalize ml-1">{updateModal?.status}</Badge></p>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-2">New Status</label>
            <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-white outline-none">
              <option value="">Select new status</option>
              {ORDER_STATUSES.map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-2">Note (optional)</label>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-red-400 resize-none h-20" placeholder="e.g. Shipped via Blue Dart, tracking #..." />
          </div>
          <div className="flex gap-3"><Button variant="ghost" onClick={() => setUpdateModal(null)} className="flex-1">Cancel</Button><Button onClick={handleUpdateStatus} loading={updating} disabled={!newStatus} className="flex-1">Update Status</Button></div>
        </div>
      </Modal>
    </div>
  );
}

// ─── Admin Categories ─────────────────────────────────────────────────────────
export function AdminCategories() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);
  const [editCat, setEditCat] = useState(null);
  const [form, setForm] = useState({ name: "", description: "", displayOrder: 0, isActive: true });
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: () => categoryAPI.getAll().then((r) => r.data.data),
  });

  const openCreate = () => { setEditCat(null); setForm({ name: "", description: "", displayOrder: 0, isActive: true }); setImageFile(null); setModal(true); };
  const openEdit = (c) => { setEditCat(c); setForm({ name: c.name, description: c.description || "", displayOrder: c.displayOrder || 0, isActive: c.isActive }); setImageFile(null); setModal(true); };

  const handleSave = async () => {
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (imageFile) fd.append("image", imageFile);
      if (editCat) await categoryAPI.update(editCat._id, fd);
      else await categoryAPI.create(fd);
      toast.success(editCat ? "Category updated!" : "Category created!");
      qc.invalidateQueries(["admin-categories"]);
      qc.invalidateQueries(["categories"]);
      setModal(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this category?")) return;
    try {
      await categoryAPI.delete(id);
      toast.success("Category deleted");
      qc.invalidateQueries(["admin-categories"]);
    } catch (err) {
      toast.error(err.response?.data?.message || "Cannot delete");
    }
  };

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Categories</h1>
        <Button onClick={openCreate} size="md"><Plus size={16} /> Add Category</Button>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <div key={cat._id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
            <div className="relative h-36 bg-gray-100">
              <img src={cat.image?.url || "https://via.placeholder.com/300x150"} alt={cat.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3">
                <h3 className="text-white font-bold">{cat.name}</h3>
              </div>
            </div>
            <div className="p-4 flex justify-between items-center">
              <div>
                {!cat.isActive && <Badge variant="danger" className="text-xs">Inactive</Badge>}
                {cat.description && <p className="text-xs text-gray-400 mt-1 line-clamp-1">{cat.description}</p>}
              </div>
              <div className="flex gap-2">
                <button onClick={() => openEdit(cat)} className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"><Pencil size={15} /></button>
                <button onClick={() => handleDelete(cat._id)} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"><Trash2 size={15} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal open={!!modal} onClose={() => setModal(null)} title={editCat ? "Edit Category" : "Add Category"}>
        <div className="space-y-4">
          <div><label className="text-sm font-medium text-gray-700 block mb-1">Name *</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-red-400" /></div>
          <div><label className="text-sm font-medium text-gray-700 block mb-1">Description</label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-red-400 resize-none" /></div>
          <div><label className="text-sm font-medium text-gray-700 block mb-1">Display Order</label><input type="number" value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: e.target.value })} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-red-400" /></div>
          <div><label className="text-sm font-medium text-gray-700 block mb-1">Image</label><input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0])} className="w-full border border-dashed border-gray-300 rounded-xl px-3 py-3 text-sm text-gray-500" /></div>
          <label className="flex items-center gap-2 cursor-pointer text-sm"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="accent-red-800" /><span>Active</span></label>
          <div className="flex gap-3"><Button variant="ghost" onClick={() => setModal(null)} className="flex-1">Cancel</Button><Button onClick={handleSave} loading={saving} className="flex-1">{editCat ? "Update" : "Create"}</Button></div>
        </div>
      </Modal>
    </div>
  );
}

// ─── Admin Users ──────────────────────────────────────────────────────────────
export function AdminUsers() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-users", page, search],
    queryFn: () => adminAPI.getUsers({ page, limit: 10, search }).then((r) => r.data.data),
  });

  const toggleStatus = async (user) => {
    try {
      await adminAPI.updateUserStatus(user._id, !user.isActive);
      qc.invalidateQueries(["admin-users"]);
      toast.success(`User ${user.isActive ? "deactivated" : "activated"}`);
    } catch (_) { toast.error("Failed to update status"); }
  };

  const toggleRole = async (user) => {
    const newRole = user.role === "admin" ? "customer" : "admin";
    if (!window.confirm(`Change ${user.name}'s role to ${newRole}?`)) return;
    try {
      await adminAPI.updateUserRole(user._id, newRole);
      qc.invalidateQueries(["admin-users"]);
      toast.success("Role updated");
    } catch (_) { toast.error("Failed to update role"); }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-gray-800">Users</h1>
      <div className="flex items-center bg-white border border-gray-200 rounded-xl px-3 py-2.5 gap-2">
        <Search size={15} className="text-gray-400" />
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by name or email..." className="text-sm outline-none flex-1" />
      </div>

      {isLoading ? <PageLoader /> : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>{["User", "Phone", "Role", "Status", "Joined", "Actions"].map((h) => (
                  <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data?.users?.map((user) => (
                  <tr key={user._id} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-red-100 text-red-700 text-xs font-bold flex items-center justify-center flex-shrink-0">{user.name?.[0]?.toUpperCase()}</div>
                        <div>
                          <p className="font-medium text-gray-800 text-sm">{user.name}</p>
                          <p className="text-xs text-gray-400">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{user.phone || "–"}</td>
                    <td className="px-4 py-3"><Badge variant={user.role === "admin" ? "primary" : "default"} className="capitalize">{user.role}</Badge></td>
                    <td className="px-4 py-3"><Badge variant={user.isActive ? "success" : "danger"}>{user.isActive ? "Active" : "Inactive"}</Badge></td>
                    <td className="px-4 py-3 text-gray-400 text-xs">{new Date(user.createdAt).toLocaleDateString("en-IN")}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button onClick={() => toggleStatus(user)} className={`text-xs px-2 py-1 rounded-lg font-medium transition ${user.isActive ? "bg-red-50 text-red-600 hover:bg-red-100" : "bg-green-50 text-green-600 hover:bg-green-100"}`}>
                          {user.isActive ? "Deactivate" : "Activate"}
                        </button>
                        <button onClick={() => toggleRole(user)} className="text-xs px-2 py-1 rounded-lg bg-gray-50 text-gray-600 hover:bg-gray-100 font-medium transition">
                          {user.role === "admin" ? "→ Customer" : "→ Admin"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4 border-t"><Pagination page={page} pages={data?.pages || 1} onPageChange={setPage} /></div>
        </div>
      )}
    </div>
  );
}

// ─── Admin Coupons ────────────────────────────────────────────────────────────
export function AdminCoupons() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(false);
  const [editCoupon, setEditCoupon] = useState(null);
  const [form, setForm] = useState({ code: "", discountType: "percentage", discountValue: "", minOrderValue: 0, maxDiscountAmount: "", usageLimit: "", perUserLimit: 1, expiresAt: "", isActive: true, description: "" });
  const [saving, setSaving] = useState(false);

  const { data: coupons = [], isLoading } = useQuery({
    queryKey: ["admin-coupons"],
    queryFn: () => couponAPI.getAll().then((r) => r.data.data.coupons),
  });

  const openCreate = () => { setEditCoupon(null); setForm({ code: "", discountType: "percentage", discountValue: "", minOrderValue: 0, maxDiscountAmount: "", usageLimit: "", perUserLimit: 1, expiresAt: "", isActive: true, description: "" }); setModal(true); };
  const openEdit = (c) => {
    setEditCoupon(c);
    setForm({ code: c.code, discountType: c.discountType, discountValue: c.discountValue, minOrderValue: c.minOrderValue, maxDiscountAmount: c.maxDiscountAmount || "", usageLimit: c.usageLimit || "", perUserLimit: c.perUserLimit, expiresAt: c.expiresAt?.slice(0, 10), isActive: c.isActive, description: c.description || "" });
    setModal(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = { ...form, expiresAt: new Date(form.expiresAt) };
      if (editCoupon) await couponAPI.update(editCoupon._id, payload);
      else await couponAPI.create(payload);
      toast.success(editCoupon ? "Coupon updated!" : "Coupon created!");
      qc.invalidateQueries(["admin-coupons"]);
      setModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete coupon?")) return;
    try { await couponAPI.delete(id); qc.invalidateQueries(["admin-coupons"]); toast.success("Deleted"); }
    catch (_) { toast.error("Failed"); }
  };

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Coupons</h1>
        <Button onClick={openCreate} size="md"><Plus size={16} /> Add Coupon</Button>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {coupons.map((c) => (
          <div key={c._id} className="bg-white rounded-2xl p-5 shadow-sm border border-dashed border-gray-200">
            <div className="flex justify-between mb-3">
              <span className="font-mono font-bold text-lg text-red-800 tracking-widest">{c.code}</span>
              <Badge variant={c.isActive && new Date(c.expiresAt) > new Date() ? "success" : "danger"}>{c.isActive ? "Active" : "Inactive"}</Badge>
            </div>
            <p className="text-sm text-gray-600 mb-1">{c.discountType === "percentage" ? `${c.discountValue}% off` : `₹${c.discountValue} off`}</p>
            {c.minOrderValue > 0 && <p className="text-xs text-gray-400">Min order: ₹{c.minOrderValue}</p>}
            <p className="text-xs text-gray-400">Used: {c.usedCount}{c.usageLimit ? `/${c.usageLimit}` : ""} times</p>
            <p className="text-xs text-gray-400">Expires: {new Date(c.expiresAt).toLocaleDateString("en-IN")}</p>
            <div className="flex gap-2 mt-3">
              <button onClick={() => openEdit(c)} className="flex-1 text-xs py-1.5 border border-gray-200 rounded-lg hover:border-blue-400 hover:text-blue-600 transition"><Pencil size={12} className="inline mr-1" />Edit</button>
              <button onClick={() => handleDelete(c._id)} className="flex-1 text-xs py-1.5 border border-gray-200 rounded-lg hover:border-red-400 hover:text-red-600 transition"><Trash2 size={12} className="inline mr-1" />Delete</button>
            </div>
          </div>
        ))}
        {coupons.length === 0 && <p className="text-sm text-gray-400">No coupons yet</p>}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editCoupon ? "Edit Coupon" : "Create Coupon"}>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-sm font-medium text-gray-700 block mb-1">Code *</label><input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-red-400 font-mono uppercase" placeholder="SAVE20" /></div>
            <div><label className="text-sm font-medium text-gray-700 block mb-1">Type *</label>
              <select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-white outline-none">
                <option value="percentage">Percentage</option><option value="flat">Flat Amount</option>
              </select>
            </div>
            <div><label className="text-sm font-medium text-gray-700 block mb-1">Value *</label><input type="number" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-red-400" /></div>
            <div><label className="text-sm font-medium text-gray-700 block mb-1">Min Order ₹</label><input type="number" value={form.minOrderValue} onChange={(e) => setForm({ ...form, minOrderValue: e.target.value })} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-red-400" /></div>
            <div><label className="text-sm font-medium text-gray-700 block mb-1">Max Discount ₹</label><input type="number" value={form.maxDiscountAmount} onChange={(e) => setForm({ ...form, maxDiscountAmount: e.target.value })} placeholder="Optional" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-red-400" /></div>
            <div><label className="text-sm font-medium text-gray-700 block mb-1">Usage Limit</label><input type="number" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} placeholder="Unlimited" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-red-400" /></div>
            <div className="col-span-2"><label className="text-sm font-medium text-gray-700 block mb-1">Expires At *</label><input type="date" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-red-400" /></div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer text-sm"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="accent-red-800" /><span>Active</span></label>
          <div className="flex gap-3"><Button variant="ghost" onClick={() => setModal(false)} className="flex-1">Cancel</Button><Button onClick={handleSave} loading={saving} className="flex-1">{editCoupon ? "Update" : "Create"}</Button></div>
        </div>
      </Modal>
    </div>
  );
}

// ─── Admin Messages ───────────────────────────────────────────────────────────
export function AdminMessages() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-messages", page],
    queryFn: () => contactAPI.getAll({ page, limit: 10 }).then((r) => r.data.data),
  });

  const updateStatus = async (id, status) => {
    try {
      await contactAPI.updateStatus(id, status);
      qc.invalidateQueries(["admin-messages"]);
      toast.success("Status updated");
    } catch (_) { toast.error("Failed"); }
  };

  const deleteMsg = async (id) => {
    if (!window.confirm("Delete message?")) return;
    try { await contactAPI.delete(id); qc.invalidateQueries(["admin-messages"]); toast.success("Deleted"); }
    catch (_) { toast.error("Failed"); }
  };

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-gray-800">Contact Messages</h1>
      <div className="space-y-3">
        {data?.messages?.map((msg) => (
          <div key={msg._id} className={`bg-white rounded-2xl p-5 shadow-sm border ${msg.status === "new" ? "border-red-200" : "border-gray-100"}`}>
            <div className="flex justify-between items-start gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-bold text-gray-800">{msg.name}</p>
                  <Badge variant={msg.status === "new" ? "danger" : msg.status === "resolved" ? "success" : "default"} className="capitalize text-xs">{msg.status}</Badge>
                </div>
                <p className="text-sm text-gray-500 mb-2">📞 {msg.phone} · {new Date(msg.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
                <p className="text-sm text-gray-700 bg-gray-50 rounded-xl p-3">{msg.message}</p>
              </div>
              <div className="flex flex-col gap-1.5 flex-shrink-0">
                {msg.status !== "resolved" && <button onClick={() => updateStatus(msg._id, "resolved")} className="text-xs px-3 py-1.5 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition font-medium">Resolve</button>}
                {msg.status === "new" && <button onClick={() => updateStatus(msg._id, "read")} className="text-xs px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition font-medium">Mark Read</button>}
                <button onClick={() => deleteMsg(msg._id)} className="text-xs px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition font-medium">Delete</button>
              </div>
            </div>
          </div>
        ))}
        {data?.messages?.length === 0 && <div className="text-center py-20 text-gray-400">No messages yet</div>}
      </div>
      <Pagination page={page} pages={data?.pages || 1} onPageChange={setPage} />
    </div>
  );
}
