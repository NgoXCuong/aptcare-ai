import { ForbiddenException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { parseCookie } from 'cookie';
import { isUUID } from 'class-validator';
import type { Request, Response } from 'express';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { safeUser, safeUserSelect } from '../users/presenters/user.presenter';
import { LoginDto } from './dto/auth.dto';
import { sessionCookieName } from '../../common/guards/auth.guards';
import type { SessionClaims } from '../../common/types/auth.types';
import { DUMMY_HASH, verifyPassword } from '../../common/utils/password.util';

@Injectable()
export class AuthService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService, @Inject(JwtService) private readonly jwt: JwtService, @Inject(ConfigService) private readonly config: ConfigService) {}

  async login(dto: LoginDto, response: Response) {
    const user = await this.prisma.users.findUnique({ where: { email: dto.email }, select: { ...safeUserSelect, password_hash: true, token_version: true } });
    const valid = await verifyPassword(dto.password, user?.password_hash ?? DUMMY_HASH);
    if (!valid || !user || !user.is_active) throw new UnauthorizedException('Email hoặc mật khẩu không đúng, hoặc tài khoản không khả dụng.');
    if (user.account_state !== 'ACTIVE') throw new ForbiddenException('Vui lòng xác minh email hoặc kích hoạt tài khoản từ lời mời trước khi đăng nhập. Bạn có thể yêu cầu gửi lại email.');
    const token = await this.jwt.signAsync({ sub: user.id, version: user.token_version });
    response.cookie(sessionCookieName(this.config), token, { httpOnly: true, sameSite: 'lax', secure: this.config.get('NODE_ENV') === 'production', path: '/', maxAge: 30 * 60 * 1000 });
    return { user: safeUser(user) };
  }

  async logout(request: Request, response: Response) {
    const token = parseCookie(request.headers.cookie ?? '')[sessionCookieName(this.config)];
    let claims: SessionClaims | undefined;
    if (token) { try { claims = await this.jwt.verifyAsync<SessionClaims>(token); } catch { /* Expired session still needs its cookie cleared. */ } }
    if (claims && typeof claims.sub === 'string' && isUUID(claims.sub) && Number.isInteger(claims.version)) {
      await this.prisma.users.updateMany({ where: { id: claims.sub, token_version: claims.version }, data: { token_version: { increment: 1 } } });
    }
    response.clearCookie(sessionCookieName(this.config), { httpOnly: true, sameSite: 'lax', secure: this.config.get('NODE_ENV') === 'production', path: '/' });
    return { message: 'Đã đăng xuất khỏi các phiên hiện tại.' };
  }
}
