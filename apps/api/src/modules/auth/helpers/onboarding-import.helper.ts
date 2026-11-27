import { PrismaService } from "../../../infrastructure/prisma/prisma.service";

export interface ImportRowInput {
  email: string;
  buildingCode: string;
  apartmentCode: string;
}

// Kiểm tra trước danh sách lời mời CSV để phát hiện email trùng hoặc căn hộ sai
export async function validateImportRows(
  prisma: PrismaService,
  rows: ImportRowInput[],
) {
  const existing = await prisma.users.findMany({
    where: { email: { in: rows.map((row) => row.email) } },
    select: { email: true },
  });
  const existingEmails = new Set(existing.map((user) => user.email));
  const apartments = await prisma.apartments.findMany({
    where: {
      is_active: true,
      code: { in: rows.map((row) => row.apartmentCode) },
      buildings: {
        is_active: true,
        code: { in: rows.map((row) => row.buildingCode) },
      },
    },
    select: { code: true, buildings: { select: { code: true } } },
  });
  const apartmentKeys = new Set(
    apartments.map((a) => JSON.stringify([a.buildings.code, a.code])),
  );
  const seen = new Set<string>();
  return rows.map((row, index) => {
    const error = seen.has(row.email)
      ? "Email bị lặp trong tệp."
      : existingEmails.has(row.email)
        ? "Email đã có tài khoản; không thay đổi tài khoản hiện có."
        : !apartmentKeys.has(JSON.stringify([row.buildingCode, row.apartmentCode]))
          ? "Mã tòa/căn hộ không hợp lệ hoặc ngoài phạm vi."
          : null;
    seen.add(row.email);
    return { row: index + 1, email: row.email, error };
  });
}
