import TonnageForm from "../_components/TonnageForm";
import { PageHeader } from "@/shared/components/molecules/ui";

export default function NewTonnagePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ href: "/tonnage", label: "Tonnage" }, { label: "New" }]}
        title="Log trip"
        description="Log tonnage for a new trip."
      />
      <TonnageForm />
    </div>
  );
}
