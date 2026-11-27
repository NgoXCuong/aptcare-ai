// Cắt khoảng trắng thừa ở hai đầu chuỗi cho DTO
export function trimText({ value }: { value: unknown }) {
  return typeof value === "string" ? value.trim() : value;
}

// Chuẩn hóa mã định danh (tòa nhà, căn hộ, danh mục) sang chữ in hoa
export function normalizeCode({ value }: { value: unknown }) {
  return typeof value === "string" ? value.trim().toUpperCase() : value;
}
