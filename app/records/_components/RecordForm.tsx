"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ConfirmDialog, DangerZone, FormActionBar, FormSection, Required } from "@/shared/components/molecules/ui";
import { hintCls, inputCls, labelCls } from "@/shared/lib/styles";
import { toDateInputValue } from "@/shared/lib/format";
import { cx } from "@/shared/lib/utils";
import { useFormState } from "@/shared/hooks/useFormState";
import type { IRecord } from "@/shared/interfaces/mongodb/records/record";

interface RecordFormProps {
  initialValues?: Partial<IRecord>;
  recordId?: string;
}

const emptyForm: Partial<IRecord> = {
  title: "",
  category: "",
  date: undefined,
  description: "",
  amount: undefined,
};

const CATEGORY_SUGGESTIONS = ["Fuel", "Food", "Toll", "Repairs", "Insurance", "Compliance", "HR", "Other"];

export default function RecordForm({ initialValues, recordId }: RecordFormProps) {
  const router = useRouter();
  const { form, update, dirty, markSaved } = useFormState<Partial<IRecord>>({
    ...emptyForm,
    ...(recordId ? {} : { date: toDateInputValue(new Date()) as any }),
    ...initialValues,
  });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const isEdit = Boolean(recordId);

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
      markSaved();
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
    setDeleting(true);
    try {
      const res = await fetch(`/api/v1/records/${recordId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      markSaved();
      toast.success("Record deleted");
      router.push("/records");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete record");
      setDeleting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="pb-28">
      <div className="flex max-w-[860px] flex-col gap-5">
        <FormSection title="Record">
          <div>
            <label htmlFor="title" className={labelCls}>
              Title
              <Required />
            </label>
            <input
              id="title"
              required
              value={form.title || ""}
              onChange={(e) => update("title", e.target.value)}
              className={inputCls}
              placeholder="e.g. Insurance renewal, Permit copy…"
            />
          </div>

          <div>
            <p className={labelCls}>Category</p>
            <div role="group" aria-label="Category suggestions" className="mb-2.5 flex flex-wrap gap-2">
              {CATEGORY_SUGGESTIONS.map((c) => {
                const on = form.category === c;
                return (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={on}
                    onClick={() => update("category", on ? "" : c)}
                    className={cx(
                      "h-9 rounded-full border px-3.5 text-[13px] transition",
                      on
                        ? "border-primary bg-brand-50 font-semibold text-brand-800"
                        : "border-border-strong bg-surface-card font-medium text-foreground-body hover:border-foreground-muted",
                    )}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
            <label htmlFor="category" className="sr-only">
              Category
            </label>
            <input
              id="category"
              value={form.category || ""}
              onChange={(e) => update("category", e.target.value)}
              className={cx(inputCls, "sm:max-w-[320px]")}
              placeholder="Or type your own"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="date" className={labelCls}>
                Date
              </label>
              <input
                id="date"
                type="date"
                value={toDateInputValue(form.date)}
                onChange={(e) => update("date", e.target.value as any)}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="amount" className={labelCls}>
                Amount
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-foreground-muted">₹</span>
                <input
                  id="amount"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="0.01"
                  value={form.amount ?? ""}
                  onChange={(e) => update("amount", e.target.value === "" ? undefined : Number(e.target.value))}
                  className={cx(inputCls, "pl-8 tabular")}
                  placeholder="500"
                />
              </div>
              <p className={hintCls}>Leave empty for documents and notes.</p>
            </div>
          </div>

          <div>
            <label htmlFor="description" className={labelCls}>
              Description
            </label>
            <textarea
              id="description"
              value={form.description || ""}
              onChange={(e) => update("description", e.target.value)}
              className={cx(inputCls, "resize-y")}
              rows={4}
              placeholder="Any details for this record…"
            />
          </div>
        </FormSection>

        {isEdit && (
          <DangerZone
            title="Danger zone"
            description="Deleting removes this record permanently."
            actionLabel="Delete record"
            onAction={() => setConfirmDelete(true)}
          />
        )}
      </div>

      <FormActionBar
        cancelHref="/records"
        saving={saving}
        dirty={dirty}
        submitLabel={isEdit ? "Save changes" : "Save record"}
      />

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this record?"
        description="This cannot be undone."
        confirmLabel="Delete record"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </form>
  );
}
