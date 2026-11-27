import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import sharp from "sharp";

@Injectable()
export class PrivateImageService {
  private readonly directory = resolve(process.env.STORAGE_DIR || ".data/incident-images");

  // Giải mã và mã hóa lại ảnh, loại metadata và từ chối tệp giả định dạng.
  async save(file: Express.Multer.File) {
    if (!file || !["image/jpeg", "image/png", "image/webp"].includes(file.mimetype))
      throw new BadRequestException("Chỉ nhận ảnh JPEG, PNG hoặc WebP, tối đa 5 MB.");
    const bytes = await this.encode(file.buffer);
    const key = `${randomUUID()}.jpg`;
    await mkdir(this.directory, { recursive: true });
    await writeFile(resolve(this.directory, key), bytes, { flag: "wx", mode: 0o600 });
    return { key, size: bytes.length };
  }

  // Giới hạn số pixel và kích thước ảnh đầu ra để kiểm soát tài nguyên giải mã.
  private async encode(buffer: Buffer) {
    try {
      const image = sharp(buffer, { limitInputPixels: 32000000, animated: false });
      const metadata = await image.metadata();
      if (!["jpeg", "png", "webp"].includes(metadata.format ?? "") || (metadata.pages ?? 1) > 1)
        throw new Error("Invalid image");
      return await image
        .rotate()
        .resize({ width: 2048, height: 2048, fit: "inside", withoutEnlargement: true })
        .jpeg({ quality: 88 })
        .toBuffer();
    } catch {
      throw new BadRequestException("Ảnh bị lỗi, quá lớn hoặc không đúng định dạng JPEG/PNG/WebP.");
    }
  }

  // Đọc tệp qua khóa nội bộ được kiểm tra, không nhận đường dẫn từ người dùng.
  async read(key: string) {
    if (!/^[a-f0-9-]{36}\.jpg$/.test(key)) throw new NotFoundException("Không tìm thấy ảnh.");
    try {
      return await readFile(resolve(this.directory, key));
    } catch {
      throw new NotFoundException("Không tìm thấy ảnh trong kho lưu trữ.");
    }
  }

  // Dọn tệp vừa ghi nếu transaction lưu metadata không thành công.
  async discard(key: string) {
    if (/^[a-f0-9-]{36}\.jpg$/.test(key)) await unlink(resolve(this.directory, key)).catch(() => undefined);
  }
}
