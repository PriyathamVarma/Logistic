import TonnageForm from "../_components/TonnageForm";

export default function NewTonnagePage() {
  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground-heading">Add Tonnage Record</h1>
        <p className="text-sm text-foreground-muted">Log tonnage for a new trip.</p>
      </div>
      <TonnageForm />
    </div>
  );
}
