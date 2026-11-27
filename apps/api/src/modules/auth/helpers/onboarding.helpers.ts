import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from "@nestjs/common";
import { createHash, randomBytes } from "node:crypto";
import { Prisma } from "../../../generated/prisma/client";
import { PrismaService } from "../../../infrastructure/prisma/prisma.service";
import { AuthMailService } from "../../../infrastructure/mail/auth-mail.service";
import type { ResidenceDto } from "../dto/onboarding.dto";
import type { SessionUser } from "../../../common/types/auth.types";

export type Tx = Prisma.TransactionClient;

// Tạo mã băm SHA-256 cho token xác thực trước khi lưu hoặc tra cứu
export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

// Chạy giao dịch Prisma ở mức Serializable và chuẩn hóa lỗi xung đột dữ liệu
export async function runSerializableTx<T>(
  prisma: PrismaService,
  work: (tx: Tx) => Promise<T>,
) {
  try {
    return await prisma.$transaction(work, {
      isolationLevel: "Serializable",
      timeout: 30000,
    });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      ["P2002", "P2034"].includes(err.code)
    ) {
      throw new ConflictException(
        "Dữ liệu vừa thay đổi hoặc đã tồn tại. Vui lòng tải lại và thử lại.",
      );
    }
    throw err;
  }
}

// Xác minh lại quyền quản lý/duyệt hồ sơ trực tiếp từ database trong giao dịch
export async function assertReviewer(tx: Tx, actor: SessionUser) {
  const current = await tx.users.findUnique({ where: { id: actor.id } });
  const valid =
    current?.is_active &&
    current.account_state === "ACTIVE" &&
    current.role === actor.role &&
    current.building_id === actor.buildingId &&
    current.role === "ADMIN";
  if (!valid) {
    throw new ForbiddenException(
      "Quyền quản lý vừa thay đổi. Vui lòng đăng nhập lại.",
    );
  }
}

// Tìm căn hộ đang hoạt động theo mã tòa và mã căn hộ
export async function findActiveApartment(
  tx: Tx,
  dto: ResidenceDto,
) {
  const apartment = await tx.apartments.findFirst({
    where: {
      code: dto.apartmentCode,
      is_active: true,
      buildings: { code: dto.buildingCode, is_active: true },
    },
    include: { buildings: { select: { code: true, name: true } } },
  });
  if (!apartment) {
    throw new BadRequestException(
      "Mã tòa/căn hộ không hợp lệ hoặc đã ngừng hoạt động. Hãy hỏi ban quản lý để lấy mã chính xác.",
    );
  }
  return apartment;
}

// Phát hành token xác thực mới (giới hạn 60 giây/lần) và đưa email vào hàng đợi gửi
export async function issueAuthToken(
  tx: Tx,
  mail: AuthMailService,
  userId: string,
  email: string,
  purpose: string,
) {
  const latest = await tx.authToken.findFirst({
    where: { userId, purpose },
    orderBy: { createdAt: "desc" },
  });
  if (latest && Date.now() - latest.createdAt.getTime() < 60000) return;

  const token = randomBytes(32).toString("base64url");
  await tx.authToken.deleteMany({ where: { userId, purpose } });
  await tx.authToken.create({
    data: {
      userId,
      purpose,
      digest: hashToken(token),
      expiresAt: new Date(
        Date.now() + (purpose === "RESET" ? 30 * 60000 : 86400000),
      ),
    },
  });
  await mail.queue(tx, email, purpose, token);
}

// Kiểm tra và tiêu thụ token một lần theo mục đích sử dụng
export async function consumeAuthToken(
  tx: Tx,
  token: string,
  purpose: string,
) {
  const item = await tx.authToken.findUnique({
    where: { digest: hashToken(token) },
    include: { user: true },
  });
  if (
    !item ||
    item.purpose !== purpose ||
    item.expiresAt.getTime() <= Date.now() ||
    !item.user.is_active
  ) {
    throw new BadRequestException(
      "Liên kết không hợp lệ, đã dùng hoặc hết hạn. Vui lòng yêu cầu email mới.",
    );
  }
  await tx.authToken.delete({ where: { id: item.id } });
  return item.user;
}

// Tạo liên kết cư trú mới cho cư dân và chặn chồng lấn thời gian trên cùng căn hộ
export async function createMembership(
  tx: Tx,
  userId: string,
  apartmentId: string,
  relationship: string,
  actorId: string,
) {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const date = new Date(`${today}T00:00:00Z`);

  const overlaps = await tx.apartment_memberships.findFirst({
    where: {
      user_id: userId,
      apartment_id: apartmentId,
      OR: [{ end_date: null }, { end_date: { gt: date } }],
    },
  });
  if (overlaps) {
    throw new ConflictException(
      "Cư dân đã có liên kết hoặc lịch cư trú tại căn hộ này.",
    );
  }
  await tx.apartment_memberships.create({
    data: {
      user_id: userId,
      apartment_id: apartmentId,
      relationship,
      created_by: actorId,
      start_date: date,
    },
  });
}

// Duyệt và cấp liên kết căn hộ từ các lời mời đang chờ khi cư dân kích hoạt tài khoản
export async function activateInvitedApplications(tx: Tx, userId: string) {
  const applications = await tx.residentApplication.findMany({
    where: { userId, status: "INVITED" },
    include: { apartment: { include: { buildings: true } } },
  });
  for (const app of applications) {
    if (
      !app.apartment.is_active ||
      !app.apartment.buildings.is_active ||
      !app.reviewedBy
    ) {
      throw new BadRequestException(
        "Lời mời cần được ban quản lý kiểm tra lại.",
      );
    }
    const inviter = await tx.users.findUnique({
      where: { id: app.reviewedBy },
    });
    const inviterValid = inviter?.is_active && inviter.role === "ADMIN";
    if (!inviterValid) {
      throw new BadRequestException(
        "Người mời không còn quyền xác nhận. Hãy liên hệ ban quản lý.",
      );
    }
    await createMembership(
      tx,
      userId,
      app.apartmentId,
      app.relationship,
      app.reviewedBy,
    );
    await tx.residentApplication.update({
      where: { id: app.id },
      data: { status: "APPROVED", reviewedAt: new Date() },
    });
  }
}
