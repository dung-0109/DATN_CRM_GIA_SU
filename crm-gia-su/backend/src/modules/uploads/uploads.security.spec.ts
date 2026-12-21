import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import {
  UploadsController,
  hasValidImageMagicBytes,
} from './uploads.controller';

describe('TC-10: Bảo mật Upload ảnh KYC & Biên lai', () => {
  const prismaMock: any = {
    refundSlip: { findFirst: jest.fn() },
  };
  const controller = new UploadsController(prismaMock);
  let tmpDir: string;

  beforeEach(() => {
    jest.clearAllMocks();
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'upload-sec-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('chấp nhận magic bytes hợp lệ của PNG và JPEG, từ chối file thực thi đổi đuôi .jpg', () => {
    const validPng = path.join(tmpDir, 'valid.png');
    fs.writeFileSync(validPng, Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]));
    expect(hasValidImageMagicBytes(validPng)).toBe(true);

    const validJpg = path.join(tmpDir, 'valid.jpg');
    fs.writeFileSync(validJpg, Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]));
    expect(hasValidImageMagicBytes(validJpg)).toBe(true);

    const fakeJpg = path.join(tmpDir, 'fake.jpg');
    fs.writeFileSync(fakeJpg, Buffer.from('MZ<?php echo "hacked"; ?>'));
    expect(hasValidImageMagicBytes(fakeJpg)).toBe(false);
  });

  it('uploadKyc xóa ngay file giả mạo và ném BadRequestException', () => {
    const fakePath = path.join(tmpDir, 'evil.jpg');
    fs.writeFileSync(fakePath, Buffer.from('not-an-image'));

    expect(() =>
      controller.uploadKyc({
        originalname: 'evil.jpg',
        mimetype: 'image/jpeg',
        size: 12,
        filename: 'tutor-1_uuid.jpg',
        path: fakePath,
      }),
    ).toThrow(BadRequestException);
    expect(fs.existsSync(fakePath)).toBe(false);
  });

  it('chặn path traversal (../) khi tải file KYC và biên lai', async () => {
    const mockRes: any = { sendFile: jest.fn() };

    expect(() =>
      controller.getKycFile('../.env', { role: UserRole.ADMIN, profileId: 'a1' }, mockRes),
    ).toThrow(BadRequestException);
    await expect(
      controller.getReceiptFile('..%2fsecret.png', { role: UserRole.ADMIN, profileId: 'a1' }, mockRes),
    ).rejects.toThrow(BadRequestException);
  });

  it('chặn Gia sư A tải ảnh CCCD/KYC và ảnh biên lai của Gia sư B (IDOR)', async () => {
    const mockRes: any = { sendFile: jest.fn() };

    expect(() =>
      controller.getKycFile(
        'tutor-b_123456.jpg',
        { role: UserRole.TUTOR, profileId: 'tutor-a' },
        mockRes,
      ),
    ).toThrow(ForbiddenException);

    prismaMock.refundSlip.findFirst.mockResolvedValue(null);
    await expect(
      controller.getReceiptFile(
        'receipt-tutor-b.png',
        { role: UserRole.TUTOR, profileId: 'tutor-a' },
        mockRes,
      ),
    ).rejects.toThrow(ForbiddenException);
  });
});
