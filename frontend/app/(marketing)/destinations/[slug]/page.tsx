import Link from "next/link";
import { notFound } from "next/navigation";
import DestinationPreviewView from "@/components/DestinationPreviewView";
import { getDestinationBySlug } from "@/lib/destinations";
import { DESTINATION_SUMMARIES } from "@/lib/destination-summaries";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return DESTINATION_SUMMARIES.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const d = getDestinationBySlug(slug);
  if (!d) return { title: "Destination | TripMate AI" };
  return {
    title: `${d.name} — ${d.days}-Day AI Trip Preview | TripMate AI`,
    description: d.tagline,
  };
}

export default async function DestinationPreviewPage({ params }: PageProps) {
  const { slug } = await params;
  const destination = getDestinationBySlug(slug);
  if (!destination) notFound();

  return (
    <main className="app-container destination-preview-page">
      <p className="destination-breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden> / </span>
        <Link href="/destinations">Destinations</Link>
        <span aria-hidden> / </span>
        <span>{destination.name}</span>
      </p>
      <DestinationPreviewView destination={destination} />
    </main>
  );
}