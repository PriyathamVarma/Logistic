import DieselForm from "../_components/DieselForm";
import { PageHeader } from "@/shared/components/molecules/ui";

export default function NewDieselPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ href: "/diesel", label: "Diesel" }, { label: "New" }]}
        title="Add fill-up"
        description="Log a new fuel refill."
      />
      <DieselForm />
    </div>
  );
}
