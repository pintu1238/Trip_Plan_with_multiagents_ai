import { Suspense } from "react";
import PlannerContent from "@/components/PlannerContent";
import PlannerShell from "@/components/PlannerShell";

export default function PlannerPage() {
  return (
    <Suspense fallback={<PlannerShell />}>
      <PlannerContent />
    </Suspense>
  );
}