import type { IncidentItem } from "@/features/incidents/incidents.types";
export interface DashboardData {
  generatedAt: string;
  total: number;
  open: number;
  needsAction: number;
  statuses: Record<string, number>;
  priorities: Record<string, number>;
  pendingApplications: number | null;
  attention: IncidentItem[];
  activity: { id: string; eventType: string; createdAt: string; actorName: string;
    incident: { id: string; ticketNo: string; title: string; status: string } }[];
}
