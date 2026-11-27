"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import PaymentForm from "../_components/PaymentForm";
import { useUser } from "@/shared/context/UserContext";
import type { IPayment } from "@/shared/interfaces/mongodb/payments/payment";

export default function EditPaymentPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useUser();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [payment, setPayment] = useState<IPayment | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (mounted && user && user.role !== "Admin") {
      router.replace("/payments");
    }
  }, [mounted, user, router]);

  useEffect(() => {
    async function fetchPayment() {
      try {
        const res = await fetch(`/api/v1/payments/${id}`, { credentials: "include" });
        const payload = await res.json();
        if (!res.ok || !payload.success) throw new Error(payload.message);
        setPayment(payload.data);
      } catch (err: any) {
        toast.error(err.message || "Failed to load payment");
      } finally {
        setLoading(false);
      }
    }
    fetchPayment();
  }, [id]);

  if (mounted && user?.role !== "Admin") return null;

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground-heading">Edit Payment</h1>
        <p className="text-sm text-foreground-muted">Update payment details.</p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-12 animate-pulse rounded-xl bg-surface" />
          ))}
        </div>
      ) : payment ? (
        <PaymentForm initialValues={payment} paymentId={id} />
      ) : (
        <p className="text-sm text-foreground-muted">Payment not found.</p>
      )}
    </div>
  );
}
