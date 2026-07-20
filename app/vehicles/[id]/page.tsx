"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import VehicleForm from "../_components/VehicleForm";
import type { IVehicle } from "@/shared/interfaces/mongodb/vehicles/vehicle";

export default function EditVehiclePage() {
  const { id } = useParams<{ id: string }>();
  const [vehicle, setVehicle] = useState<IVehicle | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchVehicle() {
      try {
        const res = await fetch(`/api/v1/vehicles/${id}`, { credentials: "include" });
        const payload = await res.json();
        if (!res.ok || !payload.success) throw new Error(payload.message);
        setVehicle(payload.data);
      } catch (err: any) {
        toast.error(err.message || "Failed to load vehicle");
      } finally {
        setLoading(false);
      }
    }
    fetchVehicle();
  }, [id]);

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground-heading">Edit Vehicle</h1>
        <p className="text-sm text-foreground-muted">Update vehicle details and status.</p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-12 animate-pulse rounded-xl bg-surface" />
          ))}
        </div>
      ) : vehicle ? (
        <VehicleForm initialValues={vehicle} vehicleId={id} />
      ) : (
        <p className="text-sm text-foreground-muted">Vehicle not found.</p>
      )}
    </div>
  );
}
