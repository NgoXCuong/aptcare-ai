import type { Prisma } from "../../generated/prisma/client";

// Lấy ngày dân sự Việt Nam để so sánh chính xác các cột PostgreSQL DATE.
export function vietnamToday(now = new Date()): Date {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const value = (type: string) => parts.find((part) => part.type === type)!.value;
  return new Date(`${value("year")}-${value("month")}-${value("day")}T00:00:00.000Z`);
}

// Chỉ chọn membership đã bắt đầu và chưa đến ngày kết thúc theo khoảng [start,end).
export function currentMembership(userId: string): Prisma.apartment_membershipsWhereInput {
  const today = vietnamToday();
  return { user_id: userId, start_date: { lte: today }, OR: [{ end_date: null }, { end_date: { gt: today } }] };
}
