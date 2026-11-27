import { randomBytes, scrypt, scryptSync, timingSafeEqual } from "node:crypto";

const N = 32768;
const options = { N, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

// Sinh khóa băm scrypt 64 byte từ mật khẩu và salt ngẫu nhiên
function derive(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    scrypt(password, salt, 64, options, (error, key) =>
      error ? reject(error) : resolve(key),
    ),
  );
}

// Băm mật khẩu người dùng bằng thuật toán scrypt an toàn
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(32);
  const key = await derive(password, salt);
  return `scrypt$${N}$8$1$${salt.toString("base64url")}$${key.toString("base64url")}`;
}

const dummySalt = Buffer.alloc(32, 19);
export const DUMMY_HASH = `scrypt$${N}$8$1$${dummySalt.toString("base64url")}$${scryptSync("dummy-password-not-an-account", dummySalt, 64, options).toString("base64url")}`;

// Đối chiếu mật khẩu nhập vào với chuỗi băm đã lưu (chống timing attack)
export async function verifyPassword(
  password: string,
  encoded: string,
): Promise<boolean> {
  const parts = encoded.split("$");
  if (
    parts.length !== 6 ||
    parts[0] !== "scrypt" ||
    parts[1] !== String(N) ||
    parts[2] !== "8" ||
    parts[3] !== "1"
  ) {
    await derive(password, dummySalt);
    return false;
  }
  const salt = Buffer.from(parts[4], "base64url");
  const expected = Buffer.from(parts[5], "base64url");
  if (salt.length !== 32 || expected.length !== 64) {
    await derive(password, dummySalt);
    return false;
  }
  return timingSafeEqual(await derive(password, salt), expected);
}
