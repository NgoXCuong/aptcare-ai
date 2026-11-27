import { Transform } from "class-transformer";
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from "class-validator";

import { normalizeCode, trimText } from "../../../common/utils/transform.util";

// Dữ liệu tạo mới tòa nhà
export class CreateBuildingDto {
  @Transform(normalizeCode)
  @IsString()
  @IsNotEmpty({ message: "Mã tòa nhà không được để trống." })
  @MaxLength(20)
  @Matches(/^[A-Z0-9_-]+$/, {
    message: "Mã tòa nhà chỉ gồm chữ in hoa, số, dấu gạch ngang hoặc gạch dưới.",
  })
  code!: string;

  @Transform(trimText)
  @IsString()
  @IsNotEmpty({ message: "Tên tòa nhà không được để trống." })
  @MaxLength(150)
  name!: string;

  @IsOptional()
  @Transform(trimText)
  @IsString()
  @MaxLength(300)
  address?: string;
}

// Dữ liệu cập nhật thông tin hoặc trạng thái hoạt động của tòa nhà
export class UpdateBuildingDto {
  @IsOptional()
  @Transform(trimText)
  @IsString()
  @IsNotEmpty({ message: "Tên tòa nhà không được để trống." })
  @MaxLength(150)
  name?: string;

  @IsOptional()
  @Transform(trimText)
  @IsString()
  @MaxLength(300)
  address?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

// Dữ liệu tạo mới căn hộ trong một tòa nhà
export class CreateApartmentDto {
  @Transform(normalizeCode)
  @IsString()
  @IsNotEmpty({ message: "Mã căn hộ không được để trống." })
  @MaxLength(20)
  @Matches(/^[A-Z0-9_-]+$/, {
    message: "Mã căn hộ chỉ gồm chữ in hoa, số, dấu gạch ngang hoặc gạch dưới.",
  })
  code!: string;

  @Transform(trimText)
  @IsString()
  @IsNotEmpty({ message: "Nhãn tầng không được để trống." })
  @MaxLength(20)
  floorLabel!: string;
}

// Dữ liệu cập nhật nhãn tầng hoặc trạng thái hoạt động của căn hộ
export class UpdateApartmentDto {
  @IsOptional()
  @Transform(trimText)
  @IsString()
  @IsNotEmpty({ message: "Nhãn tầng không được để trống." })
  @MaxLength(20)
  floorLabel?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
