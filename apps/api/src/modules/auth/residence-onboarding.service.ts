import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { randomBytes } from "node:crypto";
import { Prisma } from "../../generated/prisma/client";
import { PrismaService } from "../../infrastructure/prisma/prisma.service";
import { AuthMailService } from "../../infrastructure/mail/auth-mail.service";
import type { ImportDto, ResidenceDto, ReviewDto } from "./dto/onboarding.dto";
import { hashPassword } from "../../common/utils/password.util";
import type { SessionUser } from "../../common/types/auth.types";
import {
  assertReviewer,
  createMembership,
  findActiveApartment,
  issueAuthToken,
  runSerializableTx,
} from "./helpers/onboarding.helpers";
import { validateImportRows } from "./helpers/onboarding-import.helper";

@Injectable()
export class ResidenceOnboardingService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuthMailService) private readonly mail: AuthMailService,
  ) {}

  // Lấy danh sách yêu cầu cư trú và các căn hộ đang liên kết của cư dân hiện tại
  async myResidence(actor: SessionUser) {
    const [applications, memberships] = await Promise.all([
      this.prisma.residentApplication.findMany({
        where: { userId: actor.id },
        include: {
          apartment: {
            select: {
              code: true,
              buildings: { select: { code: true, name: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.apartment_memberships.findMany({
        where: { user_id: actor.id },
        select: {
          id: true,
          relationship: true,
          start_date: true,
          end_date: true,
          apartments: {
            select: {
              code: true,
              buildings: { select: { code: true, name: true } },
            },
          },
        },
        orderBy: { start_date: "desc" },
      }),
    ]);
    return { applications, memberships };
  }

  // Tạo yêu cầu liên kết căn hộ mới cho cư dân đã xác minh email
  async apply(actor: SessionUser, dto: ResidenceDto) {
    return runSerializableTx(this.prisma, async (tx) => {
      const apartment = await findActiveApartment(tx, dto);
      const user = await tx.users.findUniqueOrThrow({ where: { id: actor.id } });
      if (!user.email_verified_at) {
        throw new BadRequestException(
          "Cần xác minh email trước khi gửi yêu cầu. Dùng chức năng gửi lại email xác minh.",
        );
      }
      const pending = await tx.residentApplication.count({
        where: { userId: actor.id, status: "PENDING" },
      });
      if (pending >= 5) {
        throw new BadRequestException(
          "Bạn đang có 5 yêu cầu chờ duyệt. Hãy liên hệ ban quản lý.",
        );
      }
      await tx.residentApplication.create({
        data: {
          userId: actor.id,
          apartmentId: apartment.id,
          relationship: dto.relationship,
        },
      });
      return { message: "Đã gửi yêu cầu xác nhận cư trú." };
    });
  }

  // Lấy danh sách phân trang các hồ sơ cư trú chờ duyệt theo phạm vi quản lý
  async applications(actor: SessionUser, page: number) {
    if (actor.role !== "ADMIN") throw new ForbiddenException("Chỉ ADMIN được duyệt cư trú.");
    const where: Prisma.ResidentApplicationWhereInput = {
      status: "PENDING",
      user: {
        account_state: "ACTIVE",
        is_active: true,
        email_verified_at: { not: null },
      },
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.residentApplication.findMany({
        where,
        select: {
          id: true,
          relationship: true,
          createdAt: true,
          user: { select: { full_name: true, email: true, phone: true } },
          apartment: {
            select: {
              code: true,
              buildings: { select: { code: true, name: true } },
            },
          },
        },
        orderBy: [{ createdAt: "asc" }, { id: "asc" }],
        take: 20,
        skip: (page - 1) * 20,
      }),
      this.prisma.residentApplication.count({ where }),
    ]);
    return { items, total, page, pageSize: 20 };
  }

  // Phê duyệt hoặc từ chối một yêu cầu cư trú và cấp membership nếu đồng ý
  async review(actor: SessionUser, id: string, dto: ReviewDto) {
    if (!dto.approve && !dto.reason) {
      throw new BadRequestException("Cần nêu lý do từ chối.");
    }
    await runSerializableTx(this.prisma, async (tx) => {
      await assertReviewer(tx, actor);
      const app = await tx.residentApplication.findUnique({
        where: { id },
        include: { apartment: { include: { buildings: true } }, user: true },
      });
      if (!app) {
        throw new NotFoundException(
          "Không tìm thấy yêu cầu trong phạm vi quản lý.",
        );
      }
      if (
        app.status !== "PENDING" ||
        !app.user.is_active ||
        !app.user.email_verified_at
      ) {
        throw new BadRequestException("Yêu cầu chưa sẵn sàng hoặc đã xử lý.");
      }
      if (dto.approve) {
        if (!app.apartment.is_active || !app.apartment.buildings.is_active) {
          throw new BadRequestException("Tòa/căn hộ đã ngừng hoạt động.");
        }
        await createMembership(
          tx,
          app.userId,
          app.apartmentId,
          app.relationship,
          actor.id,
        );
      }
      await tx.residentApplication.update({
        where: { id },
        data: {
          status: dto.approve ? "APPROVED" : "REJECTED",
          reviewedBy: actor.id,
          reviewedAt: new Date(),
          reason: dto.reason || null,
        },
      });
    });
    return {
      message: dto.approve
        ? "Đã xác nhận cư trú và cấp liên kết căn hộ."
        : "Đã từ chối yêu cầu.",
    };
  }

  // Kiểm tra hoặc phát hành hàng loạt lời mời kích hoạt tài khoản cư dân từ CSV
  async import(actor: SessionUser, dto: ImportDto) {
    if (actor.role !== "ADMIN") {
      throw new ForbiddenException();
    }
    if (!dto.preview && dto.rows.length > 100) {
      throw new BadRequestException("Mỗi đợt gửi tối đa 100 lời mời.");
    }
    const results = await validateImportRows(this.prisma, dto.rows);
    if (dto.preview || results.some((r) => r.error)) {
      return { results, queued: 0 };
    }
    this.mail.assertConfigured();
    // Không dùng mật khẩu mặc định; cư dân bắt buộc đặt mật khẩu qua link lời mời.
    const unusablePassword = await hashPassword(
      randomBytes(48).toString("base64url"),
    );
    await runSerializableTx(this.prisma, async (tx) => {
      await assertReviewer(tx, actor);
      for (const row of dto.rows) {
        const apartment = await findActiveApartment(tx, row);
        const user = await tx.users.create({
          data: {
            full_name: row.fullName,
            email: row.email,
            phone: row.phone || null,
            role: "RESIDENT",
            account_state: "INVITED",
            password_hash: unusablePassword,
          },
        });
        await tx.residentApplication.create({
          data: {
            userId: user.id,
            apartmentId: apartment.id,
            relationship: row.relationship,
            status: "INVITED",
            reviewedBy: actor.id,
            reviewedAt: new Date(),
          },
        });
        await issueAuthToken(tx, this.mail, user.id, user.email, "INVITE");
      }
    });
    return { results, queued: dto.rows.length };
  }
}
