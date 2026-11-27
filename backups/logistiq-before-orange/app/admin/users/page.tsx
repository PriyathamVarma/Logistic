"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus, Trash2, X } from "lucide-react";
import { cardCls, inputCls, primaryBtnCls, secondaryBtnCls } from "@/shared/lib/styles";
import type { IUser } from "@/shared/interfaces/mongodb/users/user";

export default function ManageUsersPage() {
  const [users, setUsers] = useState<IUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/users", { credentials: "include" });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      setUsers(payload.data);
    } catch (err: any) {
      toast.error(err.message || "Failed to load staff accounts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleRoleChange = async (id: string, role: string) => {
    try {
      const res = await fetch(`/api/v1/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ role }),
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      toast.success("Role updated");
      fetchUsers();
    } catch (err: any) {
      toast.error(err.message || "Failed to update role");
    }
  };

  const handleToggleActive = async (id: string, active: boolean) => {
    try {
      const res = await fetch(`/api/v1/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ active: !active }),
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      toast.success(!active ? "Account activated" : "Account deactivated");
      fetchUsers();
    } catch (err: any) {
      toast.error(err.message || "Failed to update account");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this staff account? This cannot be undone.")) return;
    try {
      const res = await fetch(`/api/v1/users/${id}`, { method: "DELETE", credentials: "include" });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      toast.success("User deleted");
      fetchUsers();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete user");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground-heading">Manage Users</h1>
          <p className="text-sm text-foreground-muted">Create and manage internal staff accounts.</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className={`${primaryBtnCls} inline-flex items-center gap-2`}
        >
          <Plus className="h-4 w-4" /> Add Staff
        </button>
      </div>

      {showForm && (
        <CreateUserForm onClose={() => setShowForm(false)} onCreated={fetchUsers} />
      )}

      <div className={cardCls}>
        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded-xl bg-surface" />
            ))}
          </div>
        ) : users.length === 0 ? (
          <p className="py-10 text-center text-sm text-foreground-muted">No staff accounts yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-foreground-muted">
                  <th className="pb-2 font-medium">Name</th>
                  <th className="pb-2 font-medium">Email</th>
                  <th className="pb-2 font-medium">Role</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-b border-border last:border-0">
                    <td className="py-3 font-medium text-foreground-heading">{u.name}</td>
                    <td className="py-3 text-foreground-body">{u.email}</td>
                    <td className="py-3">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u._id!, e.target.value)}
                        className="rounded-lg border border-border bg-surface px-2 py-1 text-xs"
                      >
                        <option value="Staff">Staff</option>
                        <option value="Admin">Admin</option>
                      </select>
                    </td>
                    <td className="py-3">
                      <button
                        onClick={() => handleToggleActive(u._id!, u.active ?? true)}
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          u.active
                            ? "bg-status-success-surface text-status-success"
                            : "bg-status-danger-surface text-status-danger"
                        }`}
                      >
                        {u.active ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleDelete(u._id!)}
                          className="rounded-lg p-2 transition hover:bg-status-danger-surface"
                        >
                          <Trash2 className="h-4 w-4 text-status-danger" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function CreateUserForm({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: () => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Staff");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/v1/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name, email, password, role }),
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      toast.success(payload.message || "Staff account created");
      onCreated();
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Failed to create user");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={cardCls}>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-foreground-heading">New Staff Account</h2>
        <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-surface transition">
          <X className="h-4 w-4 text-foreground-muted" />
        </button>
      </div>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">Name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">Email</label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">
            Temporary Password
          </label>
          <input
            required
            type="text"
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputCls}
            placeholder="Share securely with the staff member"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">Role</label>
          <select value={role} onChange={(e) => setRole(e.target.value)} className={inputCls}>
            <option value="Staff">Staff</option>
            <option value="Admin">Admin</option>
          </select>
        </div>
        <div className="flex items-center gap-3 sm:col-span-2">
          <button type="submit" disabled={saving} className={primaryBtnCls}>
            {saving ? "Creating..." : "Create Account"}
          </button>
          <button type="button" onClick={onClose} className={secondaryBtnCls}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
