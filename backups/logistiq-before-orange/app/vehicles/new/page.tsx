import VehicleForm from "../_components/VehicleForm";

export default function NewVehiclePage() {
  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground-heading">Add Vehicle</h1>
        <p className="text-sm text-foreground-muted">Register a new vehicle in your fleet.</p>
      </div>
      <VehicleForm />
    </div>
  );
}
