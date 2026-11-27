import { IncidentDetailPage } from "@/features/incidents/incident-detail-page";

// Đọc route động theo API params bất đồng bộ của Next.js hiện tại.
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <IncidentDetailPage key={id} id={id} />;
}
