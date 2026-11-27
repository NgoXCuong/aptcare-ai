import { ConfigService } from "@nestjs/config";
import type { JwtModuleOptions } from "@nestjs/jwt";

// Tạo cấu hình ký và xác thực JWT chuẩn HS256 cho phiên đăng nhập
export function createJwtOptions(config: ConfigService): JwtModuleOptions {
  return {
    secret: config.getOrThrow<string>("JWT_SECRET"),
    signOptions: {
      algorithm: "HS256",
      expiresIn: "30m",
      issuer: "aptcare-api",
      audience: "aptcare-web",
    },
    verifyOptions: {
      algorithms: ["HS256"],
      issuer: "aptcare-api",
      audience: "aptcare-web",
    },
  };
}
