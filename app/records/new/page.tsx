import RecordForm from "../_components/RecordForm";

export default function NewRecordPage() {
  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground-heading">Add Record</h1>
        <p className="text-sm text-foreground-muted">Store a new miscellaneous record.</p>
      </div>
      <RecordForm />
    </div>
  );
}
