import VehicleForm from "../_components/VehicleForm";
import { PageHeader } from "@/shared/components/molecules/ui";

export default function NewVehiclePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ href: "/vehicles", label: "Vehicles" }, { label: "New" }]}
        title="Add vehicle"
        description="Register a new vehicle in your fleet."
      />
      <VehicleForm />
    </div>
  );
}
