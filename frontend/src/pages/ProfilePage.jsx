import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { User, Lock, MapPin, Camera, Trash2, Plus, Check } from "lucide-react";
import { useAuthStore } from "../store/authStore";
import { userAPI, authAPI } from "../api/services";
import { Button, Input, PageLoader, Modal } from "../components/ui";
import toast from "react-hot-toast";

const TABS = [
  { id: "profile", label: "Profile", icon: <User size={16} /> },
  { id: "addresses", label: "Addresses", icon: <MapPin size={16} /> },
  { id: "security", label: "Security", icon: <Lock size={16} /> },
];

export default function ProfilePage() {
  const [tab, setTab] = useState("profile");
  const { user, refreshUser } = useAuthStore();

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">My Profile</h1>
      <div className="grid md:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 h-fit">
          <div className="text-center mb-5">
            <div className="relative inline-block">
              {user?.avatar?.url ? (
                <img src={user.avatar.url} alt="avatar" className="w-20 h-20 rounded-full object-cover border-4 border-red-100" />
              ) : (
                <div className="w-20 h-20 rounded-full bg-red-100 text-red-700 text-2xl font-bold flex items-center justify-center border-4 border-red-50">
                  {user?.name?.[0]?.toUpperCase()}
                </div>
              )}
            </div>
            <p className="font-bold text-gray-800 mt-3 text-sm">{user?.name}</p>
            <p className="text-xs text-gray-400">{user?.email}</p>
          </div>
          <nav className="space-y-1">
            {TABS.map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${tab === t.id ? "bg-red-800 text-white" : "text-gray-600 hover:bg-gray-50"}`}>
                {t.icon} {t.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="md:col-span-3">
          {tab === "profile" && <ProfileTab user={user} onUpdate={refreshUser} />}
          {tab === "addresses" && <AddressesTab />}
          {tab === "security" && <SecurityTab />}
        </div>
      </div>
    </div>
  );
}

function ProfileTab({ user, onUpdate }) {
  const [form, setForm] = useState({ name: user?.name || "", phone: user?.phone || "" });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await userAPI.updateProfile(form);
      await onUpdate();
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally { setSaving(false); }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await userAPI.updateAvatar(file);
      await onUpdate();
      toast.success("Avatar updated!");
    } catch (err) {
      toast.error("Failed to update avatar");
    } finally { setUploading(false); }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-6">
      <h2 className="font-bold text-gray-800 text-lg">Personal Information</h2>

      {/* Avatar */}
      <div className="flex items-center gap-5">
        <div className="relative">
          {user?.avatar?.url ? (
            <img src={user.avatar.url} alt="avatar" className="w-20 h-20 rounded-full object-cover border-4 border-red-100" />
          ) : (
            <div className="w-20 h-20 rounded-full bg-red-100 text-red-700 text-2xl font-bold flex items-center justify-center">
              {user?.name?.[0]?.toUpperCase()}
            </div>
          )}
          {uploading && <div className="absolute inset-0 bg-white/70 rounded-full flex items-center justify-center"><div className="w-5 h-5 border-2 border-red-800 border-t-transparent rounded-full animate-spin" /></div>}
        </div>
        <div>
          <label className="cursor-pointer inline-flex items-center gap-2 bg-gray-100 hover:bg-gray-200 transition px-4 py-2 rounded-xl text-sm font-medium">
            <Camera size={15} /> Change Photo
            <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
          </label>
          <p className="text-xs text-gray-400 mt-1.5">JPG, PNG or WebP · Max 5MB</p>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Input label="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="10-digit number" />
        <Input label="Email" value={user?.email} disabled className="bg-gray-50" />
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700">Account Type</label>
          <div className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-gray-50 capitalize text-gray-600">{user?.role}</div>
        </div>
      </div>
      <Button onClick={handleSave} loading={saving}>Save Changes</Button>
    </div>
  );
}

function AddressesTab() {
  const qc = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [editAddr, setEditAddr] = useState(null);
  const [form, setForm] = useState({ fullName: "", phone: "", addressLine1: "", addressLine2: "", city: "", state: "", pincode: "", label: "Home", isDefault: false });
  const [saving, setSaving] = useState(false);

  const { data: addresses = [], isLoading } = useQuery({
    queryKey: ["addresses"],
    queryFn: () => userAPI.getAddresses().then((r) => r.data.data),
  });

  const openAdd = () => { setEditAddr(null); setForm({ fullName: "", phone: "", addressLine1: "", addressLine2: "", city: "", state: "", pincode: "", label: "Home", isDefault: false }); setShowModal(true); };
  const openEdit = (addr) => { setEditAddr(addr); setForm({ fullName: addr.fullName, phone: addr.phone, addressLine1: addr.addressLine1, addressLine2: addr.addressLine2 || "", city: addr.city, state: addr.state, pincode: addr.pincode, label: addr.label || "Home", isDefault: addr.isDefault }); setShowModal(true); };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editAddr) await userAPI.updateAddress(editAddr._id, form);
      else await userAPI.addAddress(form);
      qc.invalidateQueries(["addresses"]);
      setShowModal(false);
      toast.success(editAddr ? "Address updated" : "Address added");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save address");
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try {
      await userAPI.deleteAddress(id);
      qc.invalidateQueries(["addresses"]);
      toast.success("Address deleted");
    } catch (_) { toast.error("Failed to delete address"); }
  };

  if (isLoading) return <PageLoader />;

  const FIELDS = [
    { label: "Full Name *", key: "fullName" }, { label: "Phone *", key: "phone" },
    { label: "Address Line 1 *", key: "addressLine1" }, { label: "Address Line 2", key: "addressLine2" },
    { label: "City *", key: "city" }, { label: "State *", key: "state" },
    { label: "Pincode *", key: "pincode" },
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="font-bold text-gray-800 text-lg">Saved Addresses</h2>
        <Button onClick={openAdd} size="sm" variant="outline"><Plus size={14} /> Add Address</Button>
      </div>

      {addresses.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-gray-100">
          <p className="text-gray-400 text-sm mb-3">No saved addresses</p>
          <Button onClick={openAdd} size="sm"><Plus size={14} /> Add Your First Address</Button>
        </div>
      ) : (
        addresses.map((addr) => (
          <div key={addr._id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <div className="flex justify-between items-start">
              <div className="text-sm text-gray-700 space-y-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold text-gray-800">{addr.fullName}</span>
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{addr.label || "Home"}</span>
                  {addr.isDefault && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full flex items-center gap-1"><Check size={10} /> Default</span>}
                </div>
                <p>{addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ""}</p>
                <p>{addr.city}, {addr.state} – {addr.pincode}</p>
                <p>📞 {addr.phone}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => openEdit(addr)} className="text-xs text-red-800 hover:underline font-medium">Edit</button>
                <button onClick={() => handleDelete(addr._id)} className="text-xs text-red-600 hover:underline font-medium">Delete</button>
              </div>
            </div>
          </div>
        ))
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editAddr ? "Edit Address" : "Add New Address"}>
        <div className="space-y-3">
          {FIELDS.map((f) => (
            <Input key={f.key} label={f.label} value={form[f.key]} onChange={(e) => setForm((p) => ({ ...p, [f.key]: e.target.value }))} />
          ))}
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={form.isDefault} onChange={(e) => setForm((p) => ({ ...p, isDefault: e.target.checked }))} className="accent-red-800" />
            Set as default address
          </label>
          <div className="flex gap-3 pt-2">
            <Button variant="ghost" onClick={() => setShowModal(false)} className="flex-1">Cancel</Button>
            <Button onClick={handleSave} loading={saving} className="flex-1">Save</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function SecurityTab() {
  const [form, setForm] = useState({ oldPassword: "", newPassword: "", confirm: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirm) { toast.error("Passwords do not match"); return; }
    if (form.newPassword.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    setLoading(true);
    try {
      await authAPI.changePassword({ oldPassword: form.oldPassword, newPassword: form.newPassword });
      toast.success("Password changed successfully!");
      setForm({ oldPassword: "", newPassword: "", confirm: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to change password");
    } finally { setLoading(false); }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-5">
      <h2 className="font-bold text-gray-800 text-lg">Change Password</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Current Password" type="password" value={form.oldPassword} onChange={(e) => setForm({ ...form, oldPassword: e.target.value })} required />
        <Input label="New Password" type="password" value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} placeholder="Min 8 characters" required />
        <Input label="Confirm New Password" type="password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} required />
        <Button type="submit" loading={loading}>Update Password</Button>
      </form>
    </div>
  );
}
