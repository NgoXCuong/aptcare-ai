import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { PrismaService } from "../../infrastructure/prisma/prisma.service";
import { AuthMailService } from "../../infrastructure/mail/auth-mail.service";
import type {
  ChangePasswordDto,
  ImportDto,
  RegisterDto,
  ResidenceDto,
  ReviewDto,
} from "./dto/onboarding.dto";
import { hashPassword, verifyPassword } from "../../common/utils/password.util";
import type { SessionUser } from "../../common/types/auth.types";
import {
  activateInvitedApplications,
  consumeAuthToken,
  findActiveApartment,
  issueAuthToken,
  runSerializableTx,
} from "./helpers/onboarding.helpers";
import { ResidenceOnboardingService } from "./residence-onboarding.service";

const GENERIC_RESPONSE = {
  message:
    "Nếu email phù hợp, hệ thống sẽ gửi hướng dẫn. Vui lòng kiểm tra hộp thư và thư rác.",
};

@Injectable()
export class OnboardingService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuthMailService) private readonly mail: AuthMailService,
    @Inject(ResidenceOnboardingService)
    private readonly residence: ResidenceOnboardingService,
  ) {}

  // Đăng ký tài khoản cư dân mới, tạo yêu cầu cư trú và gửi email xác minh
  async register(dto: RegisterDto) {
    this.mail.assertConfigured();
    const password = await hashPassword(dto.password);
    // Không ghi đè tài khoản hoặc hồ sơ cư trú nếu email đã tồn tại.
    await runSerializableTx(this.prisma, async (tx) => {
      const exists = await tx.users.findUnique({
        where: { email: dto.email },
        select: { id: true },
      });
      if (exists) return;
      const apartment = await findActiveApartment(tx, dto);
      const user = await tx.users.create({
        data: {
          full_name: dto.fullName,
          email: dto.email,
          password_hash: password,
          phone: dto.phone || null,
          role: "RESIDENT",
          account_state: "UNVERIFIED",
        },
      });
      await tx.residentApplication.create({
        data: {
          userId: user.id,
          apartmentId: apartment.id,
          relationship: dto.relationship,
        },
      });
      await issueAuthToken(tx, this.mail, user.id, user.email, "VERIFY");
    });
    return GENERIC_RESPONSE;
  }

  // Gửi lại email xác minh, kích hoạt lời mời hoặc khôi phục mật khẩu
  async send(email: string, purpose: "VERIFY" | "RESET") {
    this.mail.assertConfigured();
    await runSerializableTx(this.prisma, async (tx) => {
      const user = await tx.users.findUnique({ where: { email } });
      if (!user?.is_active) return;
      if (user.account_state === "INVITED") {
        await issueAuthToken(tx, this.mail, user.id, email, "INVITE");
      } else if (purpose === "VERIFY" && !user.email_verified_at) {
        await issueAuthToken(tx, this.mail, user.id, email, "VERIFY");
      } else if (purpose === "RESET" && user.account_state === "ACTIVE") {
        await issueAuthToken(tx, this.mail, user.id, email, "RESET");
      }
    });
    return GENERIC_RESPONSE;
  }

  // Xác minh địa chỉ email cư dân bằng token một lần và kích hoạt tài khoản
  async verify(token: string) {
    await runSerializableTx(this.prisma, async (tx) => {
      const user = await consumeAuthToken(tx, token, "VERIFY");
      if (user.account_state === "INVITED" || user.email_verified_at) {
        throw new BadRequestException("Tài khoản đã được xác minh.");
      }
      await tx.users.update({
        where: { id: user.id },
        data: {
          account_state: "ACTIVE",
          email_verified_at: new Date(),
          updated_at: new Date(),
          token_version: { increment: 1 },
        },
      });
    });
    return {
      message:
        "Email đã được xác minh. Bạn có thể đăng nhập để theo dõi yêu cầu xác nhận cư trú.",
    };
  }

  // Đặt lại mật khẩu hoặc kích hoạt tài khoản cư dân từ lời mời CSV
  async reset(token: string, password: string, invitation = false) {
    const encoded = await hashPassword(password);
    await runSerializableTx(this.prisma, async (tx) => {
      const user = await consumeAuthToken(
        tx,
        token,
        invitation ? "INVITE" : "RESET",
      );
      if (user.account_state !== (invitation ? "INVITED" : "ACTIVE")) {
        throw new BadRequestException("Trạng thái tài khoản không phù hợp.");
      }
      if (invitation) {
        await activateInvitedApplications(tx, user.id);
      }
      await tx.users.update({
        where: { id: user.id },
        data: {
          password_hash: encoded,
          account_state: "ACTIVE",
          ...(invitation ? { email_verified_at: new Date() } : {}),
          updated_at: new Date(),
          token_version: { increment: 1 },
        },
      });
      await tx.authToken.deleteMany({ where: { userId: user.id } });
    });
    return {
      message: invitation
        ? "Đã kích hoạt tài khoản. Hãy đăng nhập bằng mật khẩu vừa tạo."
        : "Đã đặt lại mật khẩu và kết thúc các phiên cũ. Vui lòng đăng nhập lại.",
    };
  }

  // Đổi mật khẩu tài khoản đang đăng nhập và thu hồi toàn bộ phiên hiện tại
  async changePassword(actor: SessionUser, dto: ChangePasswordDto) {
    const user = await this.prisma.users.findUniqueOrThrow({
      where: { id: actor.id },
    });
    if (!(await verifyPassword(dto.currentPassword, user.password_hash))) {
      throw new UnauthorizedException("Mật khẩu hiện tại không đúng.");
    }
    if (dto.password === dto.currentPassword) {
      throw new BadRequestException(
        "Mật khẩu mới phải khác mật khẩu hiện tại.",
      );
    }
    const encoded = await hashPassword(dto.password);
    await runSerializableTx(this.prisma, async (tx) => {
      const result = await tx.users.updateMany({
        where: {
          id: actor.id,
          token_version: user.token_version,
          password_hash: user.password_hash,
          is_active: true,
        },
        data: {
          password_hash: encoded,
          token_version: { increment: 1 },
          updated_at: new Date(),
        },
      });
      if (!result.count) {
        throw new ConflictException("Tài khoản vừa thay đổi. Vui lòng thử lại.");
      }
      await tx.authToken.deleteMany({ where: { userId: actor.id } });
    });
    return {
      message:
        "Đã đổi mật khẩu và kết thúc tất cả phiên. Vui lòng đăng nhập lại.",
    };
  }

  // Lấy thông tin căn hộ và hồ sơ cư trú của cư dân hiện tại
  myResidence(actor: SessionUser) {
    return this.residence.myResidence(actor);
  }

  // Gửi yêu cầu liên kết căn hộ mới cho cư dân
  apply(actor: SessionUser, dto: ResidenceDto) {
    return this.residence.apply(actor, dto);
  }

  // Lấy danh sách hồ sơ cư trú chờ duyệt cho quản lý/quản trị
  applications(actor: SessionUser, page: number) {
    return this.residence.applications(actor, page);
  }

  // Duyệt hoặc từ chối yêu cầu cư trú
  review(actor: SessionUser, id: string, dto: ReviewDto) {
    return this.residence.review(actor, id, dto);
  }

  // Kiểm tra hoặc gửi hàng loạt lời mời cư dân từ CSV
  import(actor: SessionUser, dto: ImportDto) {
    return this.residence.import(actor, dto);
  }
}
