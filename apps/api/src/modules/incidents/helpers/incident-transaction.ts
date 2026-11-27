import { ConflictException, ForbiddenException } from "@nestjs/common";
import { Prisma } from "../../../generated/prisma/client";
import { PrismaService } from "../../../infrastructure/prisma/prisma.service";
import type { SessionUser } from "../../../common/types/auth.types";

// Ghi nghiệp vụ trong transaction và kiểm tra lại quyền trước mọi thay đổi.
export async function incidentTransaction<T>(
  prisma: PrismaService,
  actor: SessionUser,
  work: (tx: Prisma.TransactionClient) => Promise<T>,
) {
  try {
    return await prisma.$transaction(
      async (tx) => {
        const user = await tx.users.findUnique({
          where: { id: actor.id },
          select: { is_active: true, account_state: true, role: true, building_id: true },
        });
        if (
          !user?.is_active ||
          user.account_state !== "ACTIVE" ||
          user.role !== actor.role ||
          user.building_id !== actor.buildingId
        )
          throw new ForbiddenException("Quyền tài khoản vừa thay đổi. Vui lòng đăng nhập lại.");
        return work(tx);
      },
      { isolationLevel: "Serializable", timeout: 15000 },
    );
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034")
      throw new ConflictException("Phiếu vừa thay đổi. Hãy tải lại và thử lại.");
    throw error;
  }
}
