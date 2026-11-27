import type { Prisma } from '../../../generated/prisma/client';
import type { Role, SessionUser } from '../../../common/types/auth.types';

export const safeUserSelect = {
  id: true, email: true, full_name: true, phone: true, role: true,
  building_id: true, is_active: true, created_at: true, updated_at: true,
  email_verified_at: true, account_state: true,
} as const satisfies Prisma.usersSelect;
export function safeUser(user: Prisma.usersGetPayload<{ select: typeof safeUserSelect }>): SessionUser {
  return { id: user.id, email: user.email, fullName: user.full_name, phone: user.phone, role: user.role as Role,
    buildingId: user.building_id, isActive: user.is_active, emailVerifiedAt: user.email_verified_at, accountState: user.account_state, createdAt: user.created_at, updatedAt: user.updated_at };
}
