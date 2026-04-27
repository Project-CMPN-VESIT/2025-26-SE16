"use client";
import { useEffect, useState, useCallback } from "react";
import { Users, Plus, Pencil, Trash2, Loader2, UserCheck, UserX } from "lucide-react";
import { IUser, UserRole } from "@/types";
import Modal from "@/components/Modal";
import ConfirmDialog from "@/components/ConfirmDialog";
import AppShell from "@/components/AppShell";
import { ROLE_LABELS, ROLE_COLORS, ROLE_DESCRIPTIONS } from "@/lib/roles";
import { useAuth } from "@/components/providers/AuthContext";

function UserFormModal({ onClose, onSaved, editUser }: { onClose: () => void; onSaved: () => void; editUser?: IUser | null }) {
  const [form, setForm] = useState({
    name: editUser?.name ?? "",
    email: editUser?.email ?? "",
    password: "",
    role: (editUser?.role ?? "staff") as UserRole,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setError("");
    try {
      const payload: Record<string, unknown> = { name: form.name, email: form.email, role: form.role };
      if (!editUser) payload.password = form.password;
      else if (form.password) payload.password = form.password;

      const url = editUser ? `/api/users/${editUser._id}` : "/api/users";
      const res = await fetch(url, { method: editUser ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      onSaved(); onClose();
    } catch (err: unknown) { setError(err instanceof Error ? err.message : "Failed"); }
    finally { setLoading(false); }
  };

  return (
    <Modal title={editUser ? "Edit User" : "Create New User"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">{error}</div>}

        {/* Role cards */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Role *</label>
          <div className="space-y-2">
            {(["admin", "staff", "caretaker"] as UserRole[]).map(role => (
              <label key={role} className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition-colors ${form.role === role ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"}`}>
                <input type="radio" name="role" value={role} checked={form.role === role} onChange={() => setForm({ ...form, role })} className="mt-0.5" />
                <div>
                  <span className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium border ${ROLE_COLORS[role]}`}>{ROLE_LABELS[role]}</span>
                  <p className="text-xs text-gray-500 mt-0.5">{ROLE_DESCRIPTIONS[role]}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
          <input type="text" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="e.g. Priya Sharma" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
          <input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="priya@vishranti.org"
            disabled={!!editUser} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{editUser ? "New Password (leave blank to keep)" : "Password *"}</label>
          <input type="password" required={!editUser} minLength={6} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Min. 6 characters" />
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="flex-1 border border-gray-300 text-gray-600 rounded-lg py-2.5 text-sm font-medium hover:bg-gray-50">Cancel</button>
          <button type="submit" disabled={loading} className="flex-1 bg-blue-600 text-white rounded-lg py-2.5 text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
            {loading ? "Saving..." : editUser ? "Update User" : "Create User"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function UsersPage() {
  const { session } = useAuth();
  const [users, setUsers] = useState<IUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editUser, setEditUser] = useState<IUser | null>(null);
  const [deleteUser, setDeleteUser] = useState<IUser | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/users");
      const data = await res.json();
      if (data.success) setUsers(data.data);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const toggleActive = async (user: IUser) => {
    await fetch(`/api/users/${user._id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isActive: !user.isActive }) });
    fetchUsers();
  };

  const handleDelete = async () => {
    if (!deleteUser) return;
    setDeleteLoading(true);
    try {
      const res = await fetch(`/api/users/${deleteUser._id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) { setUsers(p => p.filter(u => u._id !== deleteUser._id)); setDeleteUser(null); }
    } finally { setDeleteLoading(false); }
  };

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Users className="w-6 h-6 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-800">User Management</h1>
          </div>
          <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
            <Plus className="w-4 h-4" />Create User
          </button>
        </div>

        {/* Role legend */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {(["admin", "staff", "caretaker"] as UserRole[]).map(role => (
            <div key={role} className={`border rounded-xl p-4 ${ROLE_COLORS[role].replace("text-", "border-").split(" ")[0]} bg-white`}>
              <span className={`inline-block text-xs px-2.5 py-1 rounded-full font-semibold border ${ROLE_COLORS[role]}`}>{ROLE_LABELS[role]}</span>
              <p className="text-xs text-gray-500 mt-2">{ROLE_DESCRIPTIONS[role]}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
          {loading
            ? <div className="flex items-center justify-center h-48"><Loader2 className="w-7 h-7 animate-spin text-blue-600" /></div>
            : <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    {["Name", "Email", "Role", "Status", "Created", "Actions"].map(h => (
                      <th key={h} className="text-left px-5 py-3 font-semibold text-gray-600">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {users.length === 0
                    ? <tr><td colSpan={6} className="text-center py-12 text-gray-400">No users yet</td></tr>
                    : users.map(user => (
                      <tr key={user._id} className={`hover:bg-gray-50 ${!user.isActive ? "opacity-60" : ""}`}>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold text-sm">
                              {user.name.charAt(0).toUpperCase()}
                            </div>
                            <span className="font-medium text-gray-800">{user.name}</span>
                            {user._id === session?.userId && <span className="text-xs bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded">You</span>}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-gray-600">{user.email}</td>
                        <td className="px-5 py-3.5">
                          <span className={`inline-block text-xs px-2.5 py-1 rounded-full font-medium border ${ROLE_COLORS[user.role]}`}>{ROLE_LABELS[user.role]}</span>
                        </td>
                        <td className="px-5 py-3.5">
                          {user.isActive
                            ? <span className="inline-flex items-center gap-1 text-green-600 text-xs font-medium"><UserCheck className="w-3.5 h-3.5" />Active</span>
                            : <span className="inline-flex items-center gap-1 text-red-500 text-xs font-medium"><UserX className="w-3.5 h-3.5" />Inactive</span>
                          }
                        </td>
                        <td className="px-5 py-3.5 text-gray-500 text-xs">{new Date(user.createdAt).toLocaleDateString()}</td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <button onClick={() => setEditUser(user)} className="flex items-center gap-1 border border-gray-300 text-gray-600 px-2.5 py-1.5 rounded-lg text-xs hover:bg-gray-50">
                              <Pencil className="w-3 h-3" />Edit
                            </button>
                            <button onClick={() => toggleActive(user)} disabled={user._id === session?.userId}
                              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs border ${user.isActive ? "border-amber-200 text-amber-600 hover:bg-amber-50" : "border-green-200 text-green-600 hover:bg-green-50"} disabled:opacity-40`}>
                              {user.isActive ? <><UserX className="w-3 h-3" />Deactivate</> : <><UserCheck className="w-3 h-3" />Activate</>}
                            </button>
                            {user._id !== session?.userId && (
                              <button onClick={() => setDeleteUser(user)} className="flex items-center gap-1 border border-red-200 text-red-600 px-2.5 py-1.5 rounded-lg text-xs hover:bg-red-50">
                                <Trash2 className="w-3 h-3" />Delete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  }
                </tbody>
              </table>
            </div>
          }
        </div>
      </div>

      {(showCreate || editUser) && (
        <UserFormModal editUser={editUser} onClose={() => { setShowCreate(false); setEditUser(null); }} onSaved={() => { setShowCreate(false); setEditUser(null); fetchUsers(); }} />
      )}
      {deleteUser && (
        <ConfirmDialog title="Delete User" message={`Delete "${deleteUser.name}" (${deleteUser.email})? This cannot be undone.`}
          onConfirm={handleDelete} onCancel={() => setDeleteUser(null)} loading={deleteLoading} />
      )}
    </AppShell>
  );
}