BEGIN;
-- Giữ nguyên ID tài khoản và mọi FK lịch sử khi hợp nhất quyền quản trị/điều phối.
ALTER TABLE users DROP CONSTRAINT users_role_check;
ALTER TABLE users DROP CONSTRAINT users_check;
UPDATE users
SET role = 'ADMIN', building_id = NULL, token_version = token_version + 1,
    updated_at = clock_timestamp()
WHERE role = 'MANAGER';
ALTER TABLE users ADD CONSTRAINT users_role_check
  CHECK (role IN ('ADMIN','TECHNICIAN','RESIDENT'));
ALTER TABLE users ADD CONSTRAINT users_check
  CHECK ((role = 'TECHNICIAN') = (building_id IS NOT NULL));
COMMIT;
