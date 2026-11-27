import { Transform } from "class-transformer";
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from "class-validator";
import { trimText } from "../../../common/utils/transform.util";

export const FUNDING_SOURCES = [
  "UNDETERMINED",
  "MAINTENANCE_FUND",
  "OPERATING_FUND",
  "OWNER_OCCUPANT",
  "WARRANTY",
  "OTHER",
] as const;

export type FundingSource = (typeof FUNDING_SOURCES)[number];

// Dữ liệu tạo bình luận hoặc ghi chú nội bộ trên phiếu sự cố
export class CreateIncidentCommentDto {
  @Transform(trimText)
  @IsString()
  @IsNotEmpty({ message: "Nội dung trao đổi không được để trống." })
  @MaxLength(2000)
  body!: string;

  @IsOptional()
  @IsBoolean()
  isInternal?: boolean;
}

// Dữ liệu cập nhật chi phí dự kiến, thực tế và nguồn chi của sự cố
export class UpdateIncidentCostDto {
  @IsInt()
  @Min(1)
  version!: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10_000_000_000)
  estimatedCost?: number | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10_000_000_000)
  actualCost?: number | null;

  @IsIn(FUNDING_SOURCES)
  fundingSource!: FundingSource;

  @IsOptional()
  @Transform(trimText)
  @IsString()
  @MaxLength(300)
  payerDescription?: string | null;

  @IsOptional()
  @Transform(trimText)
  @IsString()
  @MaxLength(1000)
  costBasis?: string | null;

  @IsOptional()
  @IsBoolean()
  costVisibleToReporter?: boolean;

  @IsOptional()
  @IsBoolean()
  confirm?: boolean;

  @IsOptional()
  @Transform(trimText)
  @IsString()
  @MaxLength(500)
  reason?: string;
}

// Dữ liệu đánh giá mức độ hài lòng của cư dân sau khi phiếu đã đóng
export class CreateIncidentFeedbackDto {
  @IsInt()
  @Min(1)
  @Max(5)
  rating!: number;

  @IsOptional()
  @Transform(trimText)
  @IsString()
  @MaxLength(1000)
  comment?: string;
}
