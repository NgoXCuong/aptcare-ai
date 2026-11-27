export const roleLabels = {
  ADMIN: "Quản trị viên",
  TECHNICIAN: "Kỹ thuật viên",
  RESIDENT: "Cư dân",
} as const;
export type Role = keyof typeof roleLabels;
export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: Role;
  buildingId: string | null;
  isActive: boolean;
  emailVerifiedAt: string | null;
  accountState: string;
  createdAt: string;
  updatedAt: string;
}
