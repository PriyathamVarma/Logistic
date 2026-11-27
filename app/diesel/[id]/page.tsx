"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import DieselForm from "../_components/DieselForm";
import type { IDiesel } from "@/shared/interfaces/mongodb/diesel/diesel";
import { PageHeader } from "@/shared/components/molecules/ui";

export default function EditDieselPage() {
  const { id } = useParams<{ id: string }>();
  const [record, setRecord] = useState<IDiesel | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRecord() {
      try {
        const res = await fetch(`/api/v1/diesel/${id}`, { credentials: "include" });
        const payload = await res.json();
        if (!res.ok || !payload.success) throw new Error(payload.message);
        setRecord(payload.data);
      } catch (err: any) {
        toast.error(err.message || "Failed to load diesel record");
      } finally {
        setLoading(false);
      }
    }
    fetchRecord();
  }, [id]);

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ href: "/diesel", label: "Diesel" }, { label: "Edit" }]}
        title="Edit fill-up"
        description="Update fuel refill details."
      />

      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-12 animate-pulse rounded-xl bg-surface" />
          ))}
        </div>
      ) : record ? (
        <DieselForm initialValues={record} recordId={id} />
      ) : (
        <p className="text-sm text-foreground-muted">Record not found.</p>
      )}
    </div>
  );
}
