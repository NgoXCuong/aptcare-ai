export interface IncidentItem {
  id: string;
  ticketNo: string;
  title: string;
  status: string;
  priority: string;
  version: number;
  responseDueAt: string | null;
  resolutionDueAt: string | null;
  isOverdue: boolean;
  locationType: string;
  locationDescription: string;
  buildingId: string;
  apartmentId: string | null;
  categoryCode: string | null;
  createdAt: string;
  updatedAt: string;
  reporterName: string;
  building: { code: string; name: string };
  apartment: { code: string } | null;
  category: { name: string } | null;
  actions: string[];
}
export interface IncidentCostInfo {
  estimatedCost: number | null;
  actualCost: number | null;
  fundingSource: string;
  payerDescription: string | null;
  costBasis: string | null;
  visibleToReporter: boolean;
  confirmedAt: string | null;
  confirmedByName: string | null;
}
export interface IncidentFeedbackInfo {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}
export interface IncidentDetail extends IncidentItem {
  description: string;
  firstRespondedAt: string | null;
  closedAt: string | null;
  resolvedAt: string | null;
  rootCause: string | null;
  resolutionSummary: string | null;
  cost: IncidentCostInfo | null;
  feedback: IncidentFeedbackInfo | null;
}
export interface IncidentPage {
  items: IncidentItem[];
  total: number;
  page: number;
  pageSize: number;
}
export interface IncidentHistory {
  items: HistoryItem[];
  total: number;
  page: number;
  pageSize: number;
}
export interface HistoryItem {
  id: string;
  eventType: string;
  oldData: Record<string, unknown> | null;
  newData: Record<string, unknown>;
  reason: string | null;
  actorName: string;
  createdAt: string;
}
export interface IncidentImage {
  id: string;
  name: string;
  byteSize: string;
  createdAt: string;
}
export interface BuildingOption {
  id: string;
  code: string;
  name: string;
}
export interface ApartmentOption {
  id: string;
  code: string;
}
export interface CategoryOption {
  code: string;
  name: string;
  isActive: boolean;
}
