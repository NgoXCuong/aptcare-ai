import { Transform } from "class-transformer";
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from "class-validator";

import { normalizeCode, trimText } from "../../../common/utils/transform.util";

// Dữ liệu tạo mới danh mục sự cố
export class CreateIncidentCategoryDto {
  @Transform(normalizeCode)
  @IsString()
  @MinLength(2, { message: "Mã danh mục phải có ít nhất 2 ký tự." })
  @MaxLength(30)
  @Matches(/^[A-Z0-9_]+$/, {
    message: "Mã danh mục chỉ gồm chữ in hoa, số và dấu gạch dưới.",
  })
  code!: string;

  @Transform(trimText)
  @IsString()
  @IsNotEmpty({ message: "Tên danh mục không được để trống." })
  @MaxLength(100)
  name!: string;

  @IsOptional()
  @Transform(trimText)
  @IsString()
  @MaxLength(500)
  description?: string;
}

// Dữ liệu cập nhật tên, mô tả hoặc trạng thái danh mục sự cố
export class UpdateIncidentCategoryDto {
  @IsOptional()
  @Transform(trimText)
  @IsString()
  @IsNotEmpty({ message: "Tên danh mục không được để trống." })
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @Transform(trimText)
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
