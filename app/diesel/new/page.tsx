import DieselForm from "../_components/DieselForm";

export default function NewDieselPage() {
  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground-heading">Add Diesel Record</h1>
        <p className="text-sm text-foreground-muted">Log a new fuel refill.</p>
      </div>
      <DieselForm />
    </div>
  );
}
