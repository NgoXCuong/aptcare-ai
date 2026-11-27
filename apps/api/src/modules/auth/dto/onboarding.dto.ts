import { Transform, Type } from "class-transformer";
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  MaxLength,
  MinLength,
  ValidateNested,
} from "class-validator";

const trim = ({ value }: { value: unknown }) =>
  typeof value === "string" ? value.trim().normalize("NFC") : value;
export class EmailDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === "string"
      ? value.trim().normalize("NFC").toLowerCase()
      : value,
  )
  @IsEmail()
  @MaxLength(255)
  email!: string;
}
export class ResidenceDto {
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  buildingCode!: string;
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  apartmentCode!: string;
  @IsIn(["OWNER", "TENANT", "OCCUPANT"]) relationship!: string;
}
export class InvitationRowDto extends ResidenceDto {
  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(150) fullName!: string;
  @Transform(({ value }: { value: unknown }) =>
    typeof value === "string"
      ? value.trim().normalize("NFC").toLowerCase()
      : value,
  )
  @IsEmail()
  @MaxLength(255)
  email!: string;
  @IsOptional() @Transform(trim) @IsString() @MaxLength(30) phone?: string;
}
export class RegisterDto extends InvitationRowDto {
  @IsString() @MinLength(12) @MaxLength(128) password!: string;
}
export class TokenDto {
  @IsString() @Length(43, 43) token!: string;
}
export class ResetDto extends TokenDto {
  @IsString() @MinLength(12) @MaxLength(128) password!: string;
}
export class ChangePasswordDto {
  @IsString() @MinLength(1) @MaxLength(128) currentPassword!: string;
  @IsString() @MinLength(12) @MaxLength(128) password!: string;
}
export class ReviewDto {
  @IsBoolean() approve!: boolean;
  @IsOptional() @Transform(trim) @IsString() @MaxLength(500) reason?: string;
}
export class ImportDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(1000)
  @ValidateNested({ each: true })
  @Type(() => InvitationRowDto)
  rows!: InvitationRowDto[];
  @IsBoolean() preview!: boolean;
}
