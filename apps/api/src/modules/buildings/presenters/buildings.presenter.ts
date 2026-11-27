// Các trường Prisma an toàn cần lấy cho tòa nhà kèm số lượng căn hộ
export const BUILDING_SELECT = {
  id: true,
  code: true,
  name: true,
  address: true,
  is_active: true,
  created_at: true,
  _count: { select: { apartments: true } },
} as const;

// Các trường Prisma an toàn cần lấy cho căn hộ
export const APARTMENT_SELECT = {
  id: true,
  building_id: true,
  code: true,
  floor_label: true,
  is_active: true,
} as const;

// Định dạng dữ liệu tòa nhà trả về chuẩn camelCase cho API
export function presentBuilding(row: {
  id: string;
  code: string;
  name: string;
  address: string | null;
  is_active: boolean;
  created_at: Date;
  _count: { apartments: number };
}) {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    address: row.address,
    isActive: row.is_active,
    apartmentCount: row._count.apartments,
    createdAt: row.created_at,
  };
}

// Định dạng dữ liệu căn hộ trả về chuẩn camelCase cho API
export function presentApartment(row: {
  id: string;
  building_id: string;
  code: string;
  floor_label: string;
  is_active: boolean;
}) {
  return {
    id: row.id,
    buildingId: row.building_id,
    code: row.code,
    floorLabel: row.floor_label,
    isActive: row.is_active,
  };
}
