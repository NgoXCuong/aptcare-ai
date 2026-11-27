import { Transform, Type } from "class-transformer";
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
} from "class-validator";

export class StaffQueryDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100000) page = 1;
  @IsOptional() @IsUUID() buildingId?: string;
  @IsOptional() @IsString() @MaxLength(30) categoryCode?: string;
  @IsOptional() @IsIn(["true", "false"]) available?: string;
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === "string" ? value.trim() : value))
  @IsString()
  @MaxLength(100)
  search?: string;
}
export class UpdateStaffDto {
  @Type(() => Number) @IsInt() @Min(1) version!: number;
  @ValidateIf((_object, value: unknown) => value !== undefined && value !== null)
  @IsString()
  @MinLength(1)
  @MaxLength(30)
  specialtyCategoryCode?: string | null;
  @ValidateIf((_object, value: unknown) => value !== undefined) @IsBoolean() isAvailable?: boolean;
}
