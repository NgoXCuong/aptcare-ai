import { ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from "class-validator";

// Chỉ nhận các trường tìm kiếm/sắp xếp công khai và giới hạn phân trang.
export class UsersQueryDto {
  @ApiPropertyOptional({ default: 1 })
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100000) page = 1;

  @ApiPropertyOptional()
  @IsOptional() @Transform(({ value }: { value: unknown }) => typeof value === "string" ? value.trim() : value)
  @IsString() @MaxLength(150) search?: string;

  @ApiPropertyOptional({ enum: ["fullName", "email", "role", "status", "createdAt"] })
  @IsOptional() @IsIn(["fullName", "email", "role", "status", "createdAt"]) sortBy: "fullName" | "email" | "role" | "status" | "createdAt" = "createdAt";

  @ApiPropertyOptional({ enum: ["asc", "desc"] })
  @IsOptional() @IsIn(["asc", "desc"]) sortOrder: "asc" | "desc" = "desc";
}
