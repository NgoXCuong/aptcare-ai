export interface StaffItem {
  id: string;
  fullName: string;
  buildingId: string | null;
  building: { code: string; name: string } | null;
  specialtyCategoryCode: string | null;
  specialty: string | null;
  specialtyActive: boolean;
  isAvailable: boolean;
  isActive: boolean;
  version: number;
  activeWorkload: number;
}
export interface StaffPage {
  items: StaffItem[];
  total: number;
  page: number;
  pageSize: number;
}
