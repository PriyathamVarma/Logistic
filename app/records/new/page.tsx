import RecordForm from "../_components/RecordForm";
import { PageHeader } from "@/shared/components/molecules/ui";

export default function NewRecordPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ href: "/records", label: "Records" }, { label: "New" }]}
        title="Add record"
        description="Store a new miscellaneous record."
      />
      <RecordForm />
    </div>
  );
}
