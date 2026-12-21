import { ForbiddenException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { ClassesController } from './classes.controller';
import { ClassesService } from './classes.service';
import { SessionService } from '../session/session.service';

describe('TC-03: Chống IDOR trên ClassesController & SessionService', () => {
  const sampleClass = {
    id: 'class-b',
    parentId: 'parent-b',
    tutorId: 'tutor-b',
    status: 'TEACHING',
    deletedAt: null,
  };

  const makeController = (prismaMock: any) =>
    new ClassesController(new ClassesService(prismaMock, {} as any));

  describe('ClassesController.getClassDetail', () => {
    it('chặn Gia sư A xem chi tiết lớp B (tránh lộ SĐT/địa chỉ)', async () => {
      const prismaMock: any = {
        class: { findUnique: jest.fn().mockResolvedValue(sampleClass) },
      };
      const controller = makeController(prismaMock);

      await expect(
        controller.getClassDetail('class-b', { role: UserRole.TUTOR, profileId: 'tutor-a' }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('chặn Phụ huynh A xem chi tiết lớp B', async () => {
      const prismaMock: any = {
        class: { findUnique: jest.fn().mockResolvedValue(sampleClass) },
      };
      const controller = makeController(prismaMock);

      await expect(
        controller.getClassDetail('class-b', { role: UserRole.PARENT, profileId: 'parent-a' }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('cho phép đúng Phụ huynh B, Gia sư B và Admin xem lớp B', async () => {
      const prismaMock: any = {
        class: { findUnique: jest.fn().mockResolvedValue(sampleClass) },
      };
      const controller = makeController(prismaMock);

      await expect(
        controller.getClassDetail('class-b', { role: UserRole.PARENT, profileId: 'parent-b' }),
      ).resolves.toEqual(sampleClass);
      await expect(
        controller.getClassDetail('class-b', { role: UserRole.TUTOR, profileId: 'tutor-b' }),
      ).resolves.toEqual(sampleClass);
      await expect(
        controller.getClassDetail('class-b', { role: UserRole.ADMIN, profileId: 'admin-1' }),
      ).resolves.toEqual(sampleClass);
    });
  });

  describe('ClassesController.setSchedules', () => {
    it('chặn Gia sư A ghi đè lịch học lớp B', async () => {
      const prismaMock: any = {
        class: { findUnique: jest.fn().mockResolvedValue(sampleClass) },
      };
      const controller = makeController(prismaMock);

      await expect(
        controller.setSchedules(
          'class-b',
          { schedules: [{ dayOfWeek: 2, slotStart: '19:00', slotEnd: '20:30' }] },
          { role: UserRole.TUTOR, profileId: 'tutor-a' },
        ),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('ClassesController.generateMonthlySessions', () => {
    it('chặn Phụ huynh A sinh buổi học cho lớp B', async () => {
      const prismaMock: any = {
        class: { findUnique: jest.fn().mockResolvedValue(sampleClass) },
      };
      const controller = makeController(prismaMock);

      await expect(
        controller.generateMonthlySessions(
          'class-b',
          { month: 12, year: 2026 },
          { role: UserRole.PARENT, profileId: 'parent-a' },
        ),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('SessionService.getSessionsByClass', () => {
    it('chặn Gia sư A xem danh sách buổi học lớp B', async () => {
      const prismaMock: any = {
        class: { findUnique: jest.fn().mockResolvedValue(sampleClass) },
        session: { findMany: jest.fn().mockResolvedValue([]) },
      };
      const service = new SessionService(prismaMock);

      await expect(
        service.getSessionsByClass('class-b', { role: UserRole.TUTOR, profileId: 'tutor-a' }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('cho phép Gia sư B xem danh sách buổi học lớp B', async () => {
      const prismaMock: any = {
        class: { findUnique: jest.fn().mockResolvedValue(sampleClass) },
        session: { findMany: jest.fn().mockResolvedValue([{ id: 's1' }]) },
      };
      const service = new SessionService(prismaMock);

      await expect(
        service.getSessionsByClass('class-b', { role: UserRole.TUTOR, profileId: 'tutor-b' }),
      ).resolves.toEqual([{ id: 's1' }]);
    });
  });
});
