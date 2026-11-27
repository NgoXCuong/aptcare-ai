import type { Request } from "express";

// Danh sách vai trò chuẩn trong hệ thống AptCare AI
export const ROLES = ["ADMIN", "TECHNICIAN", "RESIDENT"] as const;
export type Role = (typeof ROLES)[number];

// Thông tin người dùng an toàn gắn vào request sau khi xác thực phiên
export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: Role;
  buildingId: string | null;
  isActive: boolean;
  emailVerifiedAt: Date | null;
  accountState: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthRequest extends Request {
  user?: SessionUser;
}

export interface SessionClaims {
  sub: string;
  version: number;
}
