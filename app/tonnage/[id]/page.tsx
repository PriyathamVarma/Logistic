"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import TonnageForm from "../_components/TonnageForm";
import type { ITonnage } from "@/shared/interfaces/mongodb/tonnage/tonnage";

export default function EditTonnagePage() {
  const { id } = useParams<{ id: string }>();
  const [record, setRecord] = useState<ITonnage | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRecord() {
      try {
        const res = await fetch(`/api/v1/tonnage/${id}`, { credentials: "include" });
        const payload = await res.json();
        if (!res.ok || !payload.success) throw new Error(payload.message);
        setRecord(payload.data);
      } catch (err: any) {
        toast.error(err.message || "Failed to load tonnage record");
      } finally {
        setLoading(false);
      }
    }
    fetchRecord();
  }, [id]);

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground-heading">Edit Tonnage Record</h1>
        <p className="text-sm text-foreground-muted">Update trip tonnage details.</p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-12 animate-pulse rounded-xl bg-surface" />
          ))}
        </div>
      ) : record ? (
        <TonnageForm initialValues={record} recordId={id} />
      ) : (
        <p className="text-sm text-foreground-muted">Record not found.</p>
      )}
    </div>
  );
}
