import { Transform, Type } from "class-transformer";
import { IsIn, IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min, MinLength, ValidateIf } from "class-validator";

// Chuẩn hóa ghi chú công khai trước khi lưu lịch sử xử lý.
const trim = ({ value }: { value: unknown }) => (typeof value === "string" ? value.trim().normalize("NFC") : value);

export class AssignIncidentDto {
  @IsUUID() technicianId!: string;
  @Type(() => Number) @IsInt() @Min(1) version!: number;
  @Transform(trim) @IsString() @MinLength(3) @MaxLength(1000) reason!: string;
}
export class CandidateQueryDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100000) page = 1;
}
export class TechnicianWorkDto {
  @IsUUID() assignmentId!: string;
  @Type(() => Number) @IsInt() @Min(1) version!: number;
  @IsIn(["ACCEPT", "WAIT", "RESUME", "COMPLETE", "NOTE"]) action!: "ACCEPT" | "WAIT" | "RESUME" | "COMPLETE" | "NOTE";
  @IsOptional() @Transform(trim) @IsString() @MinLength(3) @MaxLength(1000) reason?: string;
  @ValidateIf((dto: TechnicianWorkDto) => dto.action === "COMPLETE")
  @Transform(trim)
  @IsString()
  @MinLength(3)
  @MaxLength(2000)
  rootCause?: string;
  @ValidateIf((dto: TechnicianWorkDto) => dto.action === "COMPLETE")
  @Transform(trim)
  @IsString()
  @MinLength(10)
  @MaxLength(5000)
  summary?: string;
}
