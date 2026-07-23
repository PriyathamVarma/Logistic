"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Trash2 } from "lucide-react";
import { cardCls, inputCls, primaryBtnCls, saveBtnBarCls, dangerBtnCls } from "@/shared/lib/styles";
import type { IRecord } from "@/shared/interfaces/mongodb/records/record";

interface RecordFormProps {
  initialValues?: Partial<IRecord>;
  recordId?: string;
}

function toDateInputValue(date?: Date | string) {
  if (!date) return "";
  return new Date(date).toISOString().slice(0, 10);
}

const emptyForm: Partial<IRecord> = {
  title: "",
  category: "",
  date: undefined,
  description: "",
  amount: undefined,
};

const CATEGORY_SUGGESTIONS = [
  "Fuel",
  "Food",
  "Toll",
  "Repairs",
  "Insurance",
  "Compliance",
  "HR",
  "Other",
];

export default function RecordForm({ initialValues, recordId }: RecordFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<Partial<IRecord>>({ ...emptyForm, ...initialValues });
  const [saving, setSaving] = useState(false);
  const isEdit = Boolean(recordId);

  const update = <K extends keyof IRecord>(key: K, value: IRecord[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(isEdit ? `/api/v1/records/${recordId}` : "/api/v1/records", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      toast.success(payload.message || "Saved");
      router.push("/records");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Failed to save record");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!recordId) return;
    if (!confirm("Delete this record? This cannot be undone.")) return;
    try {
      const res = await fetch(`/api/v1/records/${recordId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      toast.success("Record deleted");
      router.push("/records");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete record");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-24">
      <div className={`${cardCls} grid grid-cols-1 gap-4 sm:grid-cols-2`}>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">Title</label>
          <input
            required
            value={form.title || ""}
            onChange={(e) => update("title", e.target.value as any)}
            className={inputCls}
            placeholder="e.g. Insurance renewal, Permit copy..."
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">Category</label>
          <input
            list="record-categories"
            value={form.category || ""}
            onChange={(e) => update("category", e.target.value as any)}
            className={inputCls}
            placeholder="e.g. Fuel, Food, Insurance..."
          />
          <datalist id="record-categories">
            {CATEGORY_SUGGESTIONS.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">Date</label>
          <input
            type="date"
            value={toDateInputValue(form.date)}
            onChange={(e) => update("date", e.target.value as any)}
            className={inputCls}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">
            Amount <span className="text-foreground-muted">(optional)</span>
          </label>
          <input
            type="number"
            min={0}
            step="0.01"
            value={form.amount ?? ""}
            onChange={(e) => update("amount", Number(e.target.value) as any)}
            className={inputCls}
            placeholder="e.g. 500 (for expense records)"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">
            Description
          </label>
          <textarea
            value={form.description || ""}
            onChange={(e) => update("description", e.target.value as any)}
            className={inputCls}
            rows={4}
            placeholder="Any additional details for this record..."
          />
        </div>
      </div>

      <div className={saveBtnBarCls}>
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
          {isEdit ? (
            <button
              type="button"
              onClick={handleDelete}
              className={`${dangerBtnCls} inline-flex items-center gap-2`}
            >
              <Trash2 className="h-4 w-4" /> Delete
            </button>
          ) : (
            <span />
          )}
          <button type="submit" disabled={saving} className={primaryBtnCls}>
            {saving ? "Saving..." : isEdit ? "Save Changes" : "Add Record"}
          </button>
        </div>
      </div>
    </form>
  );
}
