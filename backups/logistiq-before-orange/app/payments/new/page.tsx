"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import PaymentForm from "../_components/PaymentForm";
import { useUser } from "@/shared/context/UserContext";

export default function NewPaymentPage() {
  const { user } = useUser();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (mounted && user && user.role !== "Admin") {
      router.replace("/payments");
    }
  }, [mounted, user, router]);

  if (mounted && user?.role !== "Admin") return null;

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground-heading">Record Payment</h1>
        <p className="text-sm text-foreground-muted">Log a new incoming or outgoing payment.</p>
      </div>
      <PaymentForm />
    </div>
  );
}
