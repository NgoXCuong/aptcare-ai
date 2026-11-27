import { Body, Controller, Get, HttpCode, Inject, Post, Req, Res } from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { LoginDto } from './dto/auth.dto';
import { AuthService } from './auth.service';
import { CurrentUser, Public } from '../../common/decorators/auth.decorators';
import type { SessionUser } from '../../common/types/auth.types';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(@Inject(AuthService) private readonly auth: AuthService) {}
  @Public()
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @Post('login')
  @HttpCode(200)
  login(@Body() dto: LoginDto, @Res({ passthrough: true }) response: Response) { return this.auth.login(dto, response); }

  @Public()
  @Post('logout')
  @HttpCode(200)
  logout(@Req() request: Request, @Res({ passthrough: true }) response: Response) { return this.auth.logout(request, response); }

  @ApiCookieAuth()
  @Get('me')
  me(@CurrentUser() user: SessionUser) { return { user }; }
}

@ApiTags('Auth')
@ApiCookieAuth()
@Controller('me')
export class MeController {
  @Get()
  me(@CurrentUser() user: SessionUser) { return { user }; }
}
