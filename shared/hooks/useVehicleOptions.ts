"use client";

import { useEffect, useState } from "react";

export interface VehicleOption {
  id: string;
  registrationNumber: string;
  ownerName?: string;
}

export function useVehicleOptions() {
  const [vehicles, setVehicles] = useState<VehicleOption[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function fetchVehicles() {
      try {
        const res = await fetch("/api/v1/vehicles?limit=500", { credentials: "include" });
        const payload = await res.json();
        if (!res.ok || !payload.success || !mounted) return;
        setVehicles(
          payload.data.items.map((v: any) => ({
            id: v._id,
            registrationNumber: v.registrationNumber,
            ownerName: v.ownerName,
          })),
        );
      } finally {
        if (mounted) setLoading(false);
      }
    }
    fetchVehicles();
    return () => {
      mounted = false;
    };
  }, []);

  const labelFor = (vehicleId: string) =>
    vehicles.find((v) => v.id === vehicleId)?.registrationNumber || "Unknown vehicle";

  const ownerFor = (vehicleId: string) =>
    vehicles.find((v) => v.id === vehicleId)?.ownerName || "Owner not recorded";

  return { vehicles, loading, labelFor, ownerFor };
}
