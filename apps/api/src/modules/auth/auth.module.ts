import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { createJwtOptions } from '../../config/jwt.config';
import { OriginGuard, RolesGuard, SessionGuard } from '../../common/guards/auth.guards';
import { AuthController, MeController } from './auth.controller';
import { AuthService } from './auth.service';
import { OnboardingController, ResidentOnboardingController } from './onboarding.controller';
import { OnboardingService } from './onboarding.service';
import { ResidenceOnboardingService } from './residence-onboarding.service';

// Module xác thực phiên, đăng ký, tiếp nhận cư dân và bảo vệ route toàn cục
@Module({
  imports: [
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 120 }]),
    JwtModule.registerAsync({ inject: [ConfigService], useFactory: createJwtOptions }),
  ],
  controllers: [AuthController, MeController, OnboardingController, ResidentOnboardingController],
  providers: [AuthService, OnboardingService, ResidenceOnboardingService,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: OriginGuard },
    { provide: APP_GUARD, useClass: SessionGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AuthModule {}
