import {
  createParamDecorator,
  ExecutionContext,
  SetMetadata,
} from "@nestjs/common";
import type { AuthRequest, Role, SessionUser } from "../types/auth.types";

export const PUBLIC_ROUTE = "auth.public";
export const ALLOWED_ROLES = "auth.roles";

// Đánh dấu route công khai không yêu cầu cookie phiên đăng nhập
export const Public = () => SetMetadata(PUBLIC_ROUTE, true);

// Khai báo các vai trò được phép truy cập vào controller hoặc route
export const Roles = (...roles: Role[]) => SetMetadata(ALLOWED_ROLES, roles);

// Trích xuất thông tin người dùng hiện tại đã xác thực từ request
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): SessionUser =>
    ctx.switchToHttp().getRequest<AuthRequest>().user!,
);
