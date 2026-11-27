import {
  BadRequestException,
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  Inject,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Post,
  Query,
} from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, Public, Roles } from "../../common/decorators/auth.decorators";
import type { SessionUser } from "../../common/types/auth.types";
import {
  ChangePasswordDto,
  EmailDto,
  ImportDto,
  RegisterDto,
  ResetDto,
  ResidenceDto,
  ReviewDto,
  TokenDto,
} from "./dto/onboarding.dto";
import { OnboardingService } from "./onboarding.service";
import { AuthMailService } from "../../infrastructure/mail/auth-mail.service";

@ApiTags("Auth onboarding")
@Controller("auth")
export class OnboardingController {
  constructor(
    @Inject(OnboardingService) private readonly service: OnboardingService,
  ) {}
  @Public()
  @Throttle({ default: { limit: 5, ttl: 900000 } })
  @Post("register")
  register(@Body() dto: RegisterDto) {
    return this.service.register(dto);
  }
  @Public()
  @Throttle({ default: { limit: 5, ttl: 900000 } })
  @Post("resend-verification")
  resend(@Body() dto: EmailDto) {
    return this.service.send(dto.email, "VERIFY");
  }
  @Public()
  @Throttle({ default: { limit: 5, ttl: 900000 } })
  @Post("forgot-password")
  forgot(@Body() dto: EmailDto) {
    return this.service.send(dto.email, "RESET");
  }
  @Public()
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @Post("verify-email")
  verify(@Body() dto: TokenDto) {
    return this.service.verify(dto.token);
  }
  @Public()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post("reset-password")
  reset(@Body() dto: ResetDto) {
    return this.service.reset(dto.token, dto.password);
  }
  @Public()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post("accept-invitation")
  accept(@Body() dto: ResetDto) {
    return this.service.reset(dto.token, dto.password, true);
  }
  @ApiCookieAuth()
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post("change-password")
  change(@CurrentUser() user: SessionUser, @Body() dto: ChangePasswordDto) {
    return this.service.changePassword(user, dto);
  }
  @ApiCookieAuth()
  @Get("residence")
  residence(@CurrentUser() user: SessionUser) {
    return this.service.myResidence(user);
  }
  @ApiCookieAuth()
  @Roles("RESIDENT")
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post("residence")
  apply(@CurrentUser() user: SessionUser, @Body() dto: ResidenceDto) {
    return this.service.apply(user, dto);
  }
}

@ApiTags("Resident onboarding")
@ApiCookieAuth()
@Roles("ADMIN")
@Controller("onboarding")
export class ResidentOnboardingController {
  constructor(
    @Inject(OnboardingService) private readonly service: OnboardingService,
    @Inject(AuthMailService) private readonly mail: AuthMailService,
  ) {}
  @Get("applications")
  list(
    @CurrentUser() user: SessionUser,
    @Query("page", new DefaultValuePipe(1), ParseIntPipe) page: number,
  ) {
    if (page < 1 || page > 100000)
      throw new BadRequestException("Trang không hợp lệ.");
    return this.service.applications(user, page);
  }
  @Post("applications/:id/review")
  review(
    @CurrentUser() user: SessionUser,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: ReviewDto,
  ) {
    return this.service.review(user, id, dto);
  }
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @Post("invitations")
  import(@CurrentUser() user: SessionUser, @Body() dto: ImportDto) {
    return this.service.import(user, dto);
  }
  @Roles("ADMIN")
  @Get("mail-status")
  status() {
    return this.mail.status();
  }
}
