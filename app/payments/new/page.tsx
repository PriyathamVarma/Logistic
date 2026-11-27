"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import PaymentForm from "../_components/PaymentForm";
import { useUser } from "@/shared/context/UserContext";
import { PageHeader } from "@/shared/components/molecules/ui";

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
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ href: "/payments", label: "Payments" }, { label: "New" }]}
        title="Record payment"
        description="Log a new incoming or outgoing payment."
      />
      <PaymentForm />
    </div>
  );
}
