"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import PlannerShell from "@/components/PlannerShell";

const TravelPlanner = dynamic(() => import("@/components/TravelPlanner"), {
  loading: () => <PlannerShell />,
});

export default function PlannerContent() {
  const searchParams = useSearchParams();
  const threadFromUrl = searchParams.get("thread");
  const promptFromUrl = searchParams.get("prompt");
  const autostart = searchParams.get("autostart") === "1";

  return (
    <TravelPlanner
      initialThreadId={threadFromUrl}
      initialPrompt={promptFromUrl}
      initialAutostart={autostart}
    />
  );
}