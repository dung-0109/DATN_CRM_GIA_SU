import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import {
  BadRequestException,
  Controller,
  ForbiddenException,
  Get,
  NotFoundException,
  Optional,
  Param,
  Post,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { diskStorage } from 'multer';
import type { Response } from 'express';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../../prisma.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

export interface UploadedImageFile {
  originalname: string;
  mimetype: string;
  size: number;
  filename: string;
  path: string;
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const UPLOAD_ROOT = path.resolve(process.cwd(), 'uploads');
const KYC_DIR = path.join(UPLOAD_ROOT, 'kyc');
const RECEIPT_DIR = path.join(UPLOAD_ROOT, 'receipts');

function ensureDir(dirPath: string) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

/**
 * Kiểm tra magic bytes thực tế của file ảnh (chống đổi đuôi .exe/.php thành .jpg)
 * và đối chiếu khớp với expectedMime nếu có.
 */
export function hasValidImageMagicBytes(filePath: string, expectedMime?: string): boolean {
  const fd = fs.openSync(filePath, 'r');
  try {
    const buffer = Buffer.alloc(12);
    const bytesRead = fs.readSync(fd, buffer, 0, 12, 0);
    if (bytesRead < 4) return false;

    // JPEG: FF D8 FF
    const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    // PNG: 89 50 4E 47 0D 0A 1A 0A
    const isPng =
      bytesRead >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a;
    // WEBP: "RIFF"...."WEBP"
    const isWebp =
      bytesRead >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP';

    if (expectedMime === 'image/jpeg') return isJpeg;
    if (expectedMime === 'image/png') return isPng;
    if (expectedMime === 'image/webp') return isWebp;

    return isJpeg || isPng || isWebp;
  } finally {
    fs.closeSync(fd);
  }
}

function setPrivateImageHeaders(res: Response) {
  res.setHeader?.('Cache-Control', 'private, no-store');
  res.setHeader?.('X-Content-Type-Options', 'nosniff');
}

function isSafeFilename(rawName: string): boolean {
  return /^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(rawName);
}

function makeMulterOptions(subdir: 'kyc' | 'receipts') {
  return {
    limits: { fileSize: MAX_FILE_SIZE_BYTES },
    fileFilter: (_req: any, file: UploadedImageFile, cb: (error: Error | null, acceptFile: boolean) => void) => {
      if (!ALLOWED_MIME_TO_EXT[file.mimetype]) {
        cb(new BadRequestException('Chỉ chấp nhận file ảnh JPG, PNG hoặc WEBP (tối đa 5MB).'), false);
        return;
      }
      cb(null, true);
    },
    storage: diskStorage({
      destination: (_req: any, _file: UploadedImageFile, cb: (error: Error | null, destination: string) => void) => {
        const dir = subdir === 'kyc' ? KYC_DIR : RECEIPT_DIR;
        ensureDir(dir);
        cb(null, dir);
      },
      filename: (req: any, file: UploadedImageFile, cb: (error: Error | null, filename: string) => void) => {
        const ext = ALLOWED_MIME_TO_EXT[file.mimetype] || 'jpg';
        const ownerId =
          req?.user?.profileId && (subdir === 'kyc' || req?.user?.role === UserRole.TUTOR)
            ? `${String(req.user.profileId).replace(/[^a-zA-Z0-9-]/g, '')}_`
            : '';
        cb(null, `${ownerId}${crypto.randomUUID()}.${ext}`);
      },
    }),
  };
}

@Controller('api/v1/uploads')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UploadsController {
  constructor(@Optional() private readonly prisma?: PrismaService) {}
  @Post('kyc')
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @Throttle({ default: { limit: 15, ttl: 60000 } })
  @UseInterceptors(FileInterceptor('file', makeMulterOptions('kyc')))
  uploadKyc(@UploadedFile() file?: UploadedImageFile) {
    if (!file) {
      throw new BadRequestException('Vui lòng chọn file ảnh minh chứng KYC (JPG/PNG/WEBP, tối đa 5MB).');
    }
    if (!hasValidImageMagicBytes(file.path, file.mimetype)) {
      fs.unlinkSync(file.path);
      throw new BadRequestException('Nội dung file không khớp định dạng ảnh JPG/PNG/WEBP hợp lệ.');
    }
    return {
      filename: file.filename,
      url: `/api/v1/uploads/kyc/${file.filename}`,
      size: file.size,
      mimetype: file.mimetype,
    };
  }

  @Post('receipt')
  @Roles(UserRole.ADMIN)
  @Throttle({ default: { limit: 15, ttl: 60000 } })
  @UseInterceptors(FileInterceptor('file', makeMulterOptions('receipts')))
  uploadReceipt(@UploadedFile() file?: UploadedImageFile) {
    if (!file) {
      throw new BadRequestException('Vui lòng chọn ảnh biên lai chuyển khoản (JPG/PNG/WEBP, tối đa 5MB).');
    }
    if (!hasValidImageMagicBytes(file.path, file.mimetype)) {
      fs.unlinkSync(file.path);
      throw new BadRequestException('Nội dung file không khớp định dạng ảnh JPG/PNG/WEBP hợp lệ.');
    }
    return {
      filename: file.filename,
      url: `/api/v1/uploads/receipts/${file.filename}`,
      size: file.size,
      mimetype: file.mimetype,
    };
  }

  @Get('kyc/:filename')
  @Roles(UserRole.ADMIN, UserRole.TUTOR)
  getKycFile(
    @Param('filename') rawFilename: string,
    @CurrentUser() user: { role: string; profileId: string },
    @Res() res: Response,
  ) {
    const filename = path.basename(rawFilename || '');
    if (!isSafeFilename(filename) || filename !== rawFilename) {
      throw new BadRequestException('Tên file không hợp lệ');
    }

    // Chỉ Admin hoặc chính Gia sư sở hữu file mới được phép xem ảnh KYC/CCCD
    if (user.role !== UserRole.ADMIN) {
      const ownerPrefix = `${user.profileId}_`;
      if (!filename.startsWith(ownerPrefix)) {
        throw new ForbiddenException('Bạn không có quyền truy cập ảnh giấy tờ KYC của người khác');
      }
    }

    const fullPath = path.resolve(KYC_DIR, filename);
    if (!fullPath.startsWith(KYC_DIR + path.sep) || !fs.existsSync(fullPath)) {
      throw new NotFoundException('Không tìm thấy file ảnh KYC');
    }

    setPrivateImageHeaders(res);
    return res.sendFile(fullPath);
  }

  @Get('receipts/:filename')
  @Roles(UserRole.ADMIN, UserRole.TUTOR)
  async getReceiptFile(
    @Param('filename') rawFilename: string,
    @CurrentUser() user: { role: string; profileId: string },
    @Res() res: Response,
  ) {
    const filename = path.basename(rawFilename || '');
    if (!isSafeFilename(filename) || filename !== rawFilename) {
      throw new BadRequestException('Tên file không hợp lệ');
    }

    // Gia sư chỉ được xem ảnh biên lai thuộc phiếu hoàn cọc của chính mình (chống IDOR)
    if (user.role !== UserRole.ADMIN) {
      const receiptUrl = `/api/v1/uploads/receipts/${filename}`;
      const ownedSlip = await this.prisma?.refundSlip.findFirst({
        where: { tutorId: user.profileId, receiptImageUrl: receiptUrl },
        select: { id: true },
      });
      if (!ownedSlip) {
        throw new ForbiddenException('Bạn không có quyền truy cập ảnh biên lai của người khác');
      }
    }

    const fullPath = path.resolve(RECEIPT_DIR, filename);
    if (!fullPath.startsWith(RECEIPT_DIR + path.sep) || !fs.existsSync(fullPath)) {
      throw new NotFoundException('Không tìm thấy ảnh biên lai');
    }

    setPrivateImageHeaders(res);
    return res.sendFile(fullPath);
  }

  /**
   * Gia sư tải ảnh biên lai (bill) chuyển khoản nộp cọc giữ lớp
   */
  @Post('deposit-receipt')
  @Roles(UserRole.TUTOR)
  @Throttle({ default: { limit: 15, ttl: 60000 } })
  @UseInterceptors(FileInterceptor('file', makeMulterOptions('receipts')))
  uploadDepositReceipt(@UploadedFile() file?: UploadedImageFile) {
    if (!file) {
      throw new BadRequestException('Vui lòng chọn ảnh bill chuyển khoản (JPG/PNG/WEBP, tối đa 5MB).');
    }
    if (!hasValidImageMagicBytes(file.path, file.mimetype)) {
      fs.unlinkSync(file.path);
      throw new BadRequestException('Nội dung file không khớp định dạng ảnh JPG/PNG/WEBP hợp lệ.');
    }
    return {
      filename: file.filename,
      url: `/api/v1/uploads/deposit-receipt/${file.filename}`,
      size: file.size,
      mimetype: file.mimetype,
    };
  }

  /**
   * Xem ảnh bill nộp cọc của gia sư (chỉ Admin hoặc chính gia sư sở hữu)
   */
  @Get('deposit-receipt/:filename')
  @Roles(UserRole.ADMIN, UserRole.TUTOR)
  getDepositReceiptFile(
    @Param('filename') rawFilename: string,
    @CurrentUser() user: { role: string; profileId: string },
    @Res() res: Response,
  ) {
    const filename = path.basename(rawFilename || '');
    if (!isSafeFilename(filename) || filename !== rawFilename) {
      throw new BadRequestException('Tên file không hợp lệ');
    }
    if (user.role !== UserRole.ADMIN) {
      const ownerPrefix = `${user.profileId}_`;
      if (!filename.startsWith(ownerPrefix)) {
        throw new ForbiddenException('Bạn không có quyền xem ảnh biên lai cọc của người khác');
      }
    }
    const fullPath = path.resolve(RECEIPT_DIR, filename);
    if (!fullPath.startsWith(RECEIPT_DIR + path.sep) || !fs.existsSync(fullPath)) {
      throw new NotFoundException('Không tìm thấy ảnh biên lai nộp cọc');
    }
    setPrivateImageHeaders(res);
    return res.sendFile(fullPath);
  }

  /**
   * Cho phép Phụ huynh xem ảnh Bằng cấp / Bằng khen (TUYỆT ĐỐI KHÔNG cho xem CCCD)
   * của đúng Gia sư đang được trung tâm đề xuất cho yêu cầu của phụ huynh đó.
   */
  @Get('public-credential/:tutorId/:filename')
  @Roles(UserRole.PARENT, UserRole.ADMIN)
  async getPublicCredentialFile(
    @Param('tutorId') tutorId: string,
    @Param('filename') rawFilename: string,
    @CurrentUser() user: { role: string; profileId: string },
    @Res() res: Response,
  ) {
    const filename = path.basename(rawFilename || '');
    if (!isSafeFilename(filename) || filename !== rawFilename) {
      throw new BadRequestException('Tên file không hợp lệ');
    }

    if (user.role !== UserRole.ADMIN) {
      const assignedReq = await this.prisma?.tutorRequest.findFirst({
        where: {
          parentId: user.profileId,
          proposedTutorId: tutorId,
          deletedAt: null,
        },
        select: { id: true },
      });
      if (!assignedReq) {
        throw new ForbiddenException('Bạn không có quyền xem tài liệu của gia sư này');
      }
    }

    const tutor = await this.prisma?.tutor.findFirst({
      where: { id: tutorId, deletedAt: null },
      select: { certificatesJson: true },
    });
    const certs = (tutor?.certificatesJson as any) || {};
    const degreeDocs: string[] = Array.isArray(certs.degreeDocs) ? certs.degreeDocs : [];
    const teachingDocs: string[] = Array.isArray(certs.teachingDocs) ? certs.teachingDocs : [];
    const legacyDegree = typeof certs.degree === 'string' && certs.degree ? [certs.degree] : [];
    const allowedUrls = [...degreeDocs, ...teachingDocs, ...legacyDegree].filter(Boolean);
    const matchesAllowed = allowedUrls.some((u) => path.basename(String(u)) === filename);

    if (!matchesAllowed || !filename.startsWith(`${tutorId}_`)) {
      throw new ForbiddenException('Tài liệu này không được phép hiển thị công khai');
    }

    const fullPath = path.resolve(KYC_DIR, filename);
    if (!fullPath.startsWith(KYC_DIR + path.sep) || !fs.existsSync(fullPath)) {
      throw new NotFoundException('Không tìm thấy file ảnh tài liệu');
    }

    setPrivateImageHeaders(res);
    return res.sendFile(fullPath);
  }
}
