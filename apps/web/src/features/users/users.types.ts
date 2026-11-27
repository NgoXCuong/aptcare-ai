import type { SessionUser } from "@/features/auth/session";
export type UserSort = "fullName" | "email" | "role" | "status" | "createdAt";
export interface UserQuery { page: number; search: string; sortBy: UserSort; sortOrder: "asc" | "desc" }
export type UserList = { items: SessionUser[]; total: number; page: number; pageSize: number };
