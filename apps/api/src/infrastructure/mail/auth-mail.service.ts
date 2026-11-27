import {
  Inject,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
  ServiceUnavailableException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from "node:crypto";
import nodemailer from "nodemailer";
import { PrismaService } from "../prisma/prisma.service";
import type { Prisma } from "../../generated/prisma/client";

@Injectable()
export class AuthMailService implements OnModuleInit, OnModuleDestroy {
  private timer?: NodeJS.Timeout;
  private running = false;
  private readonly logger = new Logger(AuthMailService.name);
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(ConfigService) private readonly config: ConfigService,
  ) {}
  private key() {
    return createHash("sha256")
      .update(
        this.config.get<string>("MAIL_ENCRYPTION_KEY") ||
          this.config.getOrThrow<string>("JWT_SECRET"),
      )
      .digest();
  }
  assertConfigured() {
    if (
      this.config.get("NODE_ENV") === "production" &&
      (!this.config.get("SMTP_HOST") ||
        !this.config.get("SMTP_FROM") ||
        String(this.config.get("MAIL_ENCRYPTION_KEY") ?? "").length < 32)
    )
      throw new ServiceUnavailableException(
        "Dịch vụ email chưa được cấu hình. Vui lòng liên hệ quản trị viên.",
      );
  }
  async queue(
    tx: Prisma.TransactionClient,
    email: string,
    purpose: string,
    token: string,
  ) {
    this.assertConfigured();
    const route =
      purpose === "VERIFY"
        ? "verify-email"
        : purpose === "INVITE"
          ? "accept-invitation"
          : "reset-password";
    // Fragment tokens do not enter HTTP access logs or Referer headers.
    const url = `${this.config.getOrThrow<string>("CORS_ORIGIN")}/${route}#token=${token}`;
    const title =
      purpose === "VERIFY"
        ? "Xác minh email"
        : purpose === "INVITE"
          ? "Lời mời tham gia AptCare AI"
          : "Đặt lại mật khẩu";
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", this.key(), iv);
    const body = Buffer.concat([
      cipher.update(
        JSON.stringify({
          to: email,
          subject: `${title} | AptCare AI`,
          text: `${title}\n\nMở liên kết sau để tiếp tục:\n${url}\n\nLiên kết chỉ dùng một lần. Xác minh/lời mời có hạn 24 giờ; đặt lại mật khẩu có hạn 30 phút. Nếu bạn không yêu cầu, hãy bỏ qua email này. Không chia sẻ liên kết này.`,
        }),
      ),
      cipher.final(),
    ]);
    await tx.authMail.create({
      data: {
        payload: Buffer.concat([iv, cipher.getAuthTag(), body]).toString(
          "base64",
        ),
      },
    });
  }
  onModuleInit() {
    this.timer = setInterval(() => {
      void this.flush();
    }, 2000);
    this.timer.unref();
    void this.flush();
  }
  onModuleDestroy() {
    clearInterval(this.timer);
  }
  private async flush() {
    if (this.running) return;
    this.running = true;
    try {
      const now = new Date();
      const rows = await this.prisma.authMail.findMany({
        where: {
          sentAt: null,
          attempts: { lt: 8 },
          availableAt: { lte: now },
          OR: [{ lockedUntil: null }, { lockedUntil: { lt: now } }],
        },
        orderBy: { createdAt: "asc" },
        take: 10,
      });
      for (const row of rows) {
        const claim = await this.prisma.authMail.updateMany({
          where: {
            id: row.id,
            sentAt: null,
            OR: [{ lockedUntil: null }, { lockedUntil: { lt: new Date() } }],
          },
          data: {
            lockedUntil: new Date(Date.now() + 120000),
            attempts: { increment: 1 },
          },
        });
        if (!claim.count) continue;
        try {
          const bytes = Buffer.from(row.payload, "base64");
          const decipher = createDecipheriv(
            "aes-256-gcm",
            this.key(),
            bytes.subarray(0, 12),
          );
          decipher.setAuthTag(bytes.subarray(12, 28));
          const message = JSON.parse(
            Buffer.concat([
              decipher.update(bytes.subarray(28)),
              decipher.final(),
            ]).toString(),
          ) as { to: string; subject: string; text: string };
          const transport = nodemailer.createTransport({
            host: this.config.get<string>("SMTP_HOST") || "127.0.0.1",
            port: Number(this.config.get("SMTP_PORT") || 1025),
            secure: this.config.get("SMTP_SECURE") === "true",
            requireTLS: this.config.get("SMTP_REQUIRE_TLS") === "true",
            auth: this.config.get("SMTP_USER")
              ? {
                  user: this.config.getOrThrow<string>("SMTP_USER"),
                  pass: this.config.getOrThrow<string>("SMTP_PASSWORD"),
                }
              : undefined,
            connectionTimeout: 10000,
            greetingTimeout: 10000,
            socketTimeout: 15000,
          });
          await transport.sendMail({
            from:
              this.config.get<string>("SMTP_FROM") ||
              "AptCare AI <no-reply@aptcare.local>",
            ...message,
            messageId: `<${row.id}@aptcare.local>`,
          });
          await this.prisma.authMail.update({
            where: { id: row.id },
            data: { sentAt: new Date(), lockedUntil: null, payload: "" },
          });
        } catch {
          // Never log SMTP errors: they may contain recipients, credentials or token links.
          this.logger.warn(
            `Không gửi được email ${row.id}; sẽ thử lại (lần ${row.attempts + 1}/8).`,
          );
          await this.prisma.authMail.update({
            where: { id: row.id },
            data: {
              lockedUntil: null,
              availableAt: new Date(
                Date.now() + Math.min(3600000, 30000 * 2 ** row.attempts),
              ),
            },
          });
        }
      }
      await this.prisma.authToken.deleteMany({
        where: { expiresAt: { lt: new Date(Date.now() - 86400000) } },
      });
      await this.prisma.authMail.deleteMany({
        where: {
          OR: [
            { sentAt: { lt: new Date(Date.now() - 7 * 86400000) } },
            { createdAt: { lt: new Date(Date.now() - 7 * 86400000) } },
          ],
        },
      });
    } catch {
      this.logger.warn("Hàng đợi email tạm thời chưa khả dụng.");
    } finally {
      this.running = false;
    }
  }
  async status() {
    const [pending, failed] = await Promise.all([
      this.prisma.authMail.count({
        where: { sentAt: null, attempts: { lt: 8 } },
      }),
      this.prisma.authMail.count({
        where: { sentAt: null, attempts: { gte: 8 } },
      }),
    ]);
    return { pending, failed };
  }
}
