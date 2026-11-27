// Kiểu dữ liệu tòa nhà trả về từ API /api/v1/buildings
export interface BuildingItem {
  id: string;
  code: string;
  name: string;
  address: string | null;
  isActive: boolean;
  apartmentCount: number;
  createdAt: string;
}

// Kiểu dữ liệu căn hộ trả về từ API /api/v1/buildings/:id/apartments
export interface ApartmentItem {
  id: string;
  buildingId: string;
  code: string;
  floorLabel: string;
  isActive: boolean;
}
