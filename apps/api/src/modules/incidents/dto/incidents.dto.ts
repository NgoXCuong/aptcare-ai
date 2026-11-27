import { Transform, Type } from "class-transformer";
import { IsIn, IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min, MinLength } from "class-validator";

export const INCIDENT_STATUSES = [
  "NEW",
  "RECEIVED",
  "ASSIGNED",
  "IN_PROGRESS",
  "WAITING",
  "AWAITING_CONFIRMATION",
  "CLOSED",
  "REOPENED",
  "REJECTED",
  "CANCELLED",
] as const;
export const PRIORITIES = ["LOW", "NORMAL", "HIGH", "CRITICAL"] as const;

// Chuẩn hóa văn bản người dùng nhưng giữ nguyên xuống dòng trong mô tả.
const trimText = ({ value }: { value: unknown }) => (typeof value === "string" ? value.trim().normalize("NFC") : value);

export class CreateIncidentDto {
  @Transform(trimText) @IsString() @MinLength(3) @MaxLength(200) title!: string;
  @Transform(trimText) @IsString() @MinLength(10) @MaxLength(10000) description!: string;
  @IsUUID() buildingId!: string;
  @IsOptional() @IsUUID() apartmentId?: string;
  @IsIn(["PRIVATE_UNIT", "COMMON_AREA"]) locationType!: string;
  @Transform(trimText) @IsString() @MinLength(3) @MaxLength(500) locationDescription!: string;
  @IsOptional() @IsString() @MaxLength(30) categoryCode?: string;
}

export class IncidentQueryDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100000) page = 1;
  @IsOptional() @IsIn(INCIDENT_STATUSES) status?: string;
  @IsOptional() @IsIn(PRIORITIES) priority?: string;
  @IsOptional() @IsUUID() buildingId?: string;
  @IsOptional() @IsString() @MaxLength(30) categoryCode?: string;
  @IsOptional() @Transform(trimText) @IsString() @MaxLength(100) search?: string;
}

export class IncidentVersionDto {
  @Type(() => Number) @IsInt() @Min(1) version!: number;
}

export class IncidentStatusDto extends IncidentVersionDto {
  @IsIn(["RECEIVED", "REJECTED", "CANCELLED", "CLOSED", "REOPENED"]) status!: string;
  @IsOptional() @Transform(trimText) @IsString() @MaxLength(1000) reason?: string;
}

export class IncidentTriageDto extends IncidentVersionDto {
  @IsIn(PRIORITIES) priority!: string;
  @IsString() @MinLength(1) @MaxLength(30) categoryCode!: string;
  @Transform(trimText) @IsString() @MinLength(3) @MaxLength(1000) reason!: string;
}

export class IncidentHistoryQueryDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100000) page = 1;
}
