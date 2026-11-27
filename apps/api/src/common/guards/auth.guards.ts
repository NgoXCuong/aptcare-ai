import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Reflector } from "@nestjs/core";
import { JwtService } from "@nestjs/jwt";
import { parseCookie } from "cookie";
import { isUUID } from "class-validator";
import { PrismaService } from "../../infrastructure/prisma/prisma.service";
import {
  ALLOWED_ROLES,
  PUBLIC_ROUTE,
} from "../decorators/auth.decorators";
import type { AuthRequest, Role, SessionClaims } from "../types/auth.types";
import {
  safeUser,
  safeUserSelect,
} from "../../modules/users/presenters/user.presenter";

// Trả về tên cookie phiên theo môi trường (dùng tiền tố __Host ở production)
export function sessionCookieName(config: ConfigService) {
  return config.get("NODE_ENV") === "production"
    ? "__Host-aptcare_session"
    : "aptcare_session";
}

// Chặn CSRF cho mọi request ghi bằng cách kiểm tra Origin được phép
@Injectable()
export class OriginGuard implements CanActivate {
  constructor(@Inject(ConfigService) private readonly config: ConfigService) {}

  // Xác minh header Origin khớp với CORS_ORIGIN hoặc API_ORIGIN
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<AuthRequest>();
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return true;
    const allowed = [
      this.config.get("CORS_ORIGIN"),
      this.config.get("API_ORIGIN"),
    ];
    if (!allowed.includes(req.headers.origin)) {
      throw new ForbiddenException("Nguồn yêu cầu không được phép.");
    }
    return true;
  }
}

// Xác thực cookie JWT HttpOnly và đối chiếu trạng thái tài khoản trực tiếp từ DB
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    @Inject(Reflector) private readonly reflector: Reflector,
    @Inject(JwtService) private readonly jwt: JwtService,
    @Inject(ConfigService) private readonly config: ConfigService,
    @Inject(PrismaService) private readonly prisma: PrismaService,
  ) {}

  // Kiểm tra phiên đăng nhập và gắn user an toàn vào request
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(PUBLIC_ROUTE, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const req = context.switchToHttp().getRequest<AuthRequest>();
    const token = parseCookie(req.headers.cookie ?? "")[
      sessionCookieName(this.config)
    ];
    if (!token) throw new UnauthorizedException("Vui lòng đăng nhập.");

    let claims: SessionClaims;
    try {
      claims = await this.jwt.verifyAsync<SessionClaims>(token);
      if (
        typeof claims.sub !== "string" ||
        !isUUID(claims.sub) ||
        !Number.isInteger(claims.version)
      ) {
        throw new Error("Invalid claims");
      }
    } catch {
      throw new UnauthorizedException(
        "Phiên đăng nhập không hợp lệ hoặc đã hết hạn.",
      );
    }

    const user = await this.prisma.users.findUnique({
      where: { id: claims.sub },
      select: { ...safeUserSelect, token_version: true },
    });
    const invalid =
      !user ||
      !user.is_active ||
      user.account_state !== "ACTIVE" ||
      user.token_version !== claims.version;
    if (invalid) {
      throw new UnauthorizedException("Phiên đăng nhập đã bị vô hiệu hóa.");
    }
    req.user = safeUser(user);
    return true;
  }
}

// Kiểm tra vai trò người dùng theo metadata @Roles trên route/controller
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(@Inject(Reflector) private readonly reflector: Reflector) {}

  // Từ chối truy cập nếu vai trò hiện tại không nằm trong danh sách cho phép
  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<Role[]>(ALLOWED_ROLES, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!roles) return true;
    const user = context.switchToHttp().getRequest<AuthRequest>().user;
    if (!user || !roles.includes(user.role)) {
      throw new ForbiddenException(
        "Bạn không có quyền thực hiện thao tác này.",
      );
    }
    return true;
  }
}
