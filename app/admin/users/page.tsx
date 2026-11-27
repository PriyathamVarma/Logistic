"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Copy, Pencil, Plus, RefreshCw, Trash2, Users, X } from "lucide-react";
import { ConfirmDialog, EmptyState, PageHeader, Required, SkeletonRows, Switch } from "@/shared/components/molecules/ui";
import {
  iconBtnCls,
  inputCls,
  labelCls,
  hintCls,
  primaryBtnCls,
  secondaryBtnCls,
  tableCardCls,
  tdCls,
  thCls,
} from "@/shared/lib/styles";
import { formatDate, initials } from "@/shared/lib/format";
import { cx } from "@/shared/lib/utils";
import { useUser } from "@/shared/context/UserContext";
import type { IUser } from "@/shared/interfaces/mongodb/users/user";

type PendingAction =
  | { kind: "delete"; user: IUser }
  | { kind: "promote"; user: IUser };

export default function ManageUsersPage() {
  const { user: me, login } = useUser();
  const [mounted, setMounted] = useState(false);
  const [users, setUsers] = useState<IUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<IUser | null>(null);
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => setMounted(true), []);
  const myId = mounted ? me?.id : undefined;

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

  const patchUser = async (id: string, body: Record<string, unknown>, okMessage: string) => {
    try {
      const res = await fetch(`/api/v1/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      if (id === myId && payload.data) {
        login({
          id: payload.data._id || id,
          name: payload.data.name,
          email: payload.data.email,
          role: payload.data.role,
        });
      }
      toast.success(okMessage);
      fetchUsers();
    } catch (err: any) {
      toast.error(err.message || "Failed to update account");
    }
  };

  const handleRoleChange = (u: IUser, role: string) => {
    if (role === "Admin") {
      setPending({ kind: "promote", user: u });
      return;
    }
    patchUser(u._id!, { role }, "Role updated");
  };

  const confirmPending = async () => {
    if (!pending?.user._id) return;
    setBusy(true);
    if (pending.kind === "promote") {
      await patchUser(pending.user._id, { role: "Admin" }, `${pending.user.name} is now an admin`);
    } else {
      try {
        const res = await fetch(`/api/v1/users/${pending.user._id}`, { method: "DELETE", credentials: "include" });
        const payload = await res.json();
        if (!res.ok || !payload.success) throw new Error(payload.message);
        toast.success("User deleted");
        fetchUsers();
      } catch (err: any) {
        toast.error(err.message || "Failed to delete user");
      }
    }
    setBusy(false);
    setPending(null);
  };

  const adminCount = users.filter((u) => u.role === "Admin").length;
  const inactiveCount = users.filter((u) => u.active === false).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin"
        title="Manage users"
        description={
          users.length > 0
            ? `${users.length} accounts · ${adminCount} admin${adminCount === 1 ? "" : "s"}${inactiveCount ? ` · ${inactiveCount} deactivated` : ""}`
            : "Create and manage internal staff accounts."
        }
        actions={
          <button type="button" onClick={() => setShowForm(true)} className={primaryBtnCls}>
            <Plus className="h-4 w-4" /> Add staff
          </button>
        }
      />

      <section className={tableCardCls}>
        {loading ? (
          <SkeletonRows rows={4} />
        ) : users.length === 0 ? (
          <EmptyState icon={Users} title="No staff accounts yet" description="Add your first team member." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr>
                  <th className={thCls}>Person</th>
                  <th className={thCls}>Role</th>
                  <th className={thCls}>Access</th>
                  <th className={thCls}>Added</th>
                  <th className={thCls}>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isSelf = Boolean(myId && u._id === myId);
                  const active = u.active ?? true;
                  return (
                    <tr key={u._id} className={cx(!active && "bg-surface-sunken")}>
                      <td className={tdCls}>
                        <div className="flex items-center gap-3">
                          <span
                            className={cx(
                              "flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full text-[13px] font-semibold",
                              u.role === "Admin" ? "bg-brand-100 text-brand-900" : "bg-surface text-foreground-body",
                            )}
                          >
                            {initials(u.name)}
                          </span>
                          <div>
                            <div className="font-semibold text-foreground-heading">
                              {u.name}
                              {isSelf && <span className="ml-1.5 text-xs font-medium text-foreground-muted">(you)</span>}
                            </div>
                            <div className="text-[13px] text-foreground-muted">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className={tdCls}>
                        <label htmlFor={`role-${u._id}`} className="sr-only">
                          Role for {u.name}
                        </label>
                        <select
                          id={`role-${u._id}`}
                          value={u.role}
                          disabled={isSelf}
                          title={isSelf ? "You can't change your own role" : undefined}
                          onChange={(e) => handleRoleChange(u, e.target.value)}
                          className={cx(inputCls, "!min-h-[38px] w-[120px] py-1.5")}
                        >
                          <option value="Staff">Staff</option>
                          <option value="Admin">Admin</option>
                        </select>
                      </td>
                      <td className={tdCls}>
                        <div className="flex items-center gap-2.5">
                          <Switch
                            checked={active}
                            disabled={isSelf}
                            label={`${u.name} account active`}
                            onChange={(next) =>
                              patchUser(u._id!, { active: next }, next ? "Account activated" : "Account deactivated")
                            }
                          />
                          <span
                            className={cx(
                              "text-[13px] font-semibold",
                              active ? "text-status-success" : "text-status-neutral",
                            )}
                          >
                            {active ? "Active" : "Deactivated"}
                          </span>
                        </div>
                      </td>
                      <td className={cx(tdCls, "text-foreground-muted")}>{formatDate(u.createdAt)}</td>
                      <td className={cx(tdCls, "text-right")}>
                        <button
                          type="button"
                          onClick={() => setEditingUser(u)}
                          className={iconBtnCls}
                          aria-label={`Edit ${u.name}`}
                          title="Edit user"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => setPending({ kind: "delete", user: u })}
                          className={cx(
                            iconBtnCls,
                            "hover:bg-status-danger-surface hover:text-status-danger disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent",
                          )}
                          aria-label={`Delete ${u.name}`}
                          title={isSelf ? "You can't delete your own account" : "Delete"}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showForm && <CreateUserModal onClose={() => setShowForm(false)} onCreated={fetchUsers} />}

      {editingUser && (
        <EditUserModal
          user={editingUser}
          onClose={() => setEditingUser(null)}
          onSaved={(updated) => {
            if (updated._id === myId) {
              login({
                id: updated._id || myId!,
                name: updated.name,
                email: updated.email,
                role: updated.role,
              });
            }
            fetchUsers();
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(pending)}
        tone={pending?.kind === "promote" ? "primary" : "danger"}
        title={
          pending?.kind === "promote"
            ? `Make ${pending.user.name} an admin?`
            : `Delete ${pending?.user.name ?? "this account"}?`
        }
        description={
          pending?.kind === "promote"
            ? "Admins can record and change payments and manage every user account."
            : "They will no longer be able to sign in. This cannot be undone."
        }
        confirmLabel={pending?.kind === "promote" ? "Make admin" : "Delete account"}
        busy={busy}
        onConfirm={confirmPending}
        onCancel={() => setPending(null)}
      />
    </div>
  );
}

function EditUserModal({
  user,
  onClose,
  onSaved,
}: {
  user: IUser;
  onClose: () => void;
  onSaved: (user: IUser) => void;
}) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const body: Record<string, string> = { name, email };
      if (password.trim()) body.password = password;
      const res = await fetch(`/api/v1/users/${user._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      toast.success("User details updated");
      onSaved(payload.data);
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Failed to update user");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-stone-900/45" onClick={onClose} />
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-user-title"
        className="relative flex w-full max-w-[520px] flex-col gap-4 rounded-[20px] bg-surface-card p-6 shadow-2xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="edit-user-title" className="font-display text-[22px] font-semibold text-foreground-heading">
              Edit user
            </h2>
            <p className="mt-1 text-sm text-foreground-body">Update account details for {user.name}.</p>
          </div>
          <button type="button" onClick={onClose} className={iconBtnCls} aria-label="Close">
            <X className="h-[18px] w-[18px]" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="edit-user-name" className={labelCls}>Full name <Required /></label>
            <input id="edit-user-name" required value={name} onChange={(e) => setName(e.target.value)} className={inputCls} autoFocus />
          </div>
          <div>
            <label htmlFor="edit-user-email" className={labelCls}>Email <Required /></label>
            <input id="edit-user-email" required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
          </div>
        </div>

        <div>
          <label htmlFor="edit-user-password" className={labelCls}>New password</label>
          <input
            id="edit-user-password"
            type="password"
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputCls}
            placeholder="Leave blank to keep current password"
          />
          <p className={hintCls}>Optional. Use at least 8 characters to reset the password.</p>
        </div>

        <div className="flex justify-end gap-2.5 pt-1">
          <button type="button" onClick={onClose} className={secondaryBtnCls}>Cancel</button>
          <button type="submit" disabled={saving} className={primaryBtnCls}>{saving ? "Saving…" : "Save changes"}</button>
        </div>
      </form>
    </div>
  );
}

const WORDS = ["mango", "ridge", "harbor", "cedar", "falcon", "delta", "copper", "river", "orbit", "maple"];

function generatePassword() {
  const pick = () => WORDS[Math.floor(Math.random() * WORDS.length)];
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  let prefix = "";
  for (let i = 0; i < 3; i++) prefix += chars[Math.floor(Math.random() * chars.length)];
  const word2 = pick();
  return `${prefix}-${pick()}-${word2[0].toUpperCase()}${word2.slice(1)}${Math.floor(Math.random() * 90 + 10)}`;
}

function CreateUserModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"Staff" | "Admin">("Staff");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const copyPassword = async () => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      toast.success("Password copied");
    } catch {
      toast.error("Couldn't copy. Select and copy it manually.");
    }
  };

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

  const roleCard = (value: "Staff" | "Admin", title: string, desc: string) => {
    const on = role === value;
    return (
      <label
        className={cx(
          "flex cursor-pointer gap-2.5 rounded-xl border p-3.5 transition",
          on ? "border-[1.5px] border-primary bg-brand-50" : "border-border-strong hover:border-foreground-muted",
        )}
      >
        <input
          type="radio"
          name="role"
          value={value}
          checked={on}
          onChange={() => setRole(value)}
          className="mt-0.5 h-[18px] w-[18px]"
        />
        <span>
          <span className="block text-sm font-semibold text-foreground-heading">{title}</span>
          <span className="mt-0.5 block text-xs text-foreground-body">{desc}</span>
        </span>
      </label>
    );
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-stone-900/45" onClick={onClose} />
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-user-title"
        className="relative flex max-h-[calc(100vh-2rem)] w-full max-w-[520px] flex-col gap-4 overflow-y-auto rounded-[20px] bg-surface-card p-6 shadow-2xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="new-user-title" className="font-display text-[22px] font-semibold text-foreground-heading">
              Add staff account
            </h2>
            <p className="mt-1 text-sm text-foreground-body">They sign in with this email and a temporary password.</p>
          </div>
          <button type="button" onClick={onClose} className={iconBtnCls} aria-label="Close">
            <X className="h-[18px] w-[18px]" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="new-name" className={labelCls}>
              Full name
              <Required />
            </label>
            <input id="new-name" required value={name} onChange={(e) => setName(e.target.value)} className={inputCls} autoFocus />
          </div>
          <div>
            <label htmlFor="new-email" className={labelCls}>
              Email
              <Required />
            </label>
            <input
              id="new-email"
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label htmlFor="new-password" className={labelCls}>
            Temporary password
            <Required />
          </label>
          <div className="flex gap-2">
            <input
              id="new-password"
              required
              type="text"
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={cx(inputCls, "font-display tracking-wide")}
            />
            <button type="button" onClick={() => setPassword(generatePassword())} className={cx(secondaryBtnCls, "shrink-0")}>
              <RefreshCw className="h-4 w-4" /> Generate
            </button>
            <button
              type="button"
              onClick={copyPassword}
              className={cx(iconBtnCls, "h-11 w-11 shrink-0 border border-border-strong")}
              aria-label="Copy password"
              title="Copy"
            >
              <Copy className="h-4 w-4" />
            </button>
          </div>
          <p className={hintCls}>At least 8 characters. Share it privately with the staff member.</p>
        </div>

        <fieldset>
          <legend className={labelCls}>Role</legend>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {roleCard("Staff", "Staff", "Vehicles, tonnage, diesel, records. View-only payments.")}
            {roleCard("Admin", "Admin", "Everything, including payments and users.")}
          </div>
        </fieldset>

        <div className="flex justify-end gap-2.5 pt-1">
          <button type="button" onClick={onClose} className={secondaryBtnCls}>
            Cancel
          </button>
          <button type="submit" disabled={saving} className={primaryBtnCls}>
            {saving ? "Creating…" : "Create account"}
          </button>
        </div>
      </form>
    </div>
  );
}
