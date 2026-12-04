import AuthGate from "@/components/AuthGate";
import TripDetailView from "@/components/TripDetailView";

type TripPageProps = {
  params: Promise<{ id: string }>;
};

export default async function TripPage({ params }: TripPageProps) {
  const { id } = await params;
  return (
    <AuthGate>
      <TripDetailView tripId={id} />
    </AuthGate>
  );
}