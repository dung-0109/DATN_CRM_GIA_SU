import { MatchingService } from './matching.service';

describe('USP 1: Explainable Smart Matching 5 tiêu chí', () => {
  it('chấm điểm thang 100 minh bạch, đẩy gia sư phù hợp nhất lên đầu và gắn cảnh báo trùng lịch', async () => {
    const prismaMock: any = {
      tutorRequest: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'req-1',
          subject: 'Toán',
          grade: 'Lớp 9',
          learningMode: 'OFFLINE',
          tutorGenderPref: 'FEMALE',
          tutorTypePref: 'TEACHER',
          scheduleNotes: 'Ca rảnh: Thứ 3 (19:30 - 21:00)',
          classApplications: [
            { tutorId: 't-perfect', status: 'PENDING', deletedAt: null },
            { tutorId: 't-conflict', status: 'PENDING', deletedAt: null },
          ],
          parent: { district: 'Cầu Giấy', province: 'Hà Nội' },
        }),
      },
      tutor: {
        findMany: jest.fn().mockResolvedValue([
          {
            id: 't-perfect',
            fullName: 'Cô Lan Sư Phạm',
            gender: 'Nữ',
            tutorType: 'TEACHER',
            qualification: 'Cử nhân Sư phạm Toán',
            occupation: 'Giáo viên',
            ratingAvg: 5,
            karmaScore: 115,
            publicProfile: { teachingAreas: ['Cầu Giấy', 'Thanh Xuân'] },
            tutorSubjects: [{ subject: 'Toán', grade: 'Lớp 9' }],
            tutorSchedules: [{ dayOfWeek: 3, slotStart: '19:00', slotEnd: '21:30' }],
            trialAssignments: [{ clientPassed: true }, { clientPassed: true }],
            classes: [],
            user: { phone: '0901', email: 'lan@test.com' },
          },
          {
            id: 't-conflict',
            fullName: 'Thầy Nam Bận',
            gender: 'Nam',
            tutorType: 'STUDENT',
            qualification: 'Đại học',
            occupation: 'Sinh viên',
            ratingAvg: 4,
            karmaScore: 55,
            publicProfile: { teachingAreas: ['Long Biên'] },
            tutorSubjects: [{ subject: 'Toán', grade: 'Lớp 8' }],
            tutorSchedules: [],
            trialAssignments: [],
            classes: [
              {
                status: 'TEACHING',
                tutorRequest: { subject: 'Vật lý' },
                classSchedules: [{ dayOfWeek: 3, slotStart: '19:30', slotEnd: '21:00' }],
              },
            ],
            user: { phone: '0902', email: 'nam@test.com' },
          },
        ]),
      },
    };

    const service = new MatchingService(prismaMock);
    const ranked = await service.suggestTutors('req-1');

    expect(ranked[0].tutorId).toBe('t-perfect');
    expect(ranked[0].matchScore).toBe(100);
    expect(ranked[0].matchLevel).toBe('EXCELLENT');
    expect(ranked[0].isVerifiedBadge).toBe(true);
    expect(ranked[0].trialPassRate).toBe(100);
    expect(ranked[0].scoreBreakdown).toHaveLength(5);
    expect(ranked[0].warnings).toHaveLength(0);

    expect(ranked[1].tutorId).toBe('t-conflict');
    expect(ranked[1].hasScheduleConflict).toBe(true);
    expect(ranked[1].warnings.some((w: string) => w.includes('Trùng lịch'))).toBe(true);
    expect(ranked[1].warnings.some((w: string) => w.includes('giới tính'))).toBe(true);
    expect(ranked[1].warnings.some((w: string) => w.includes('Karma'))).toBe(true);
    expect(ranked[1].matchScore).toBeLessThan(ranked[0].matchScore);
  });

  it('chỉ trả về gia sư đã ứng tuyển; không tự gợi ý người ngoài khi chưa có ứng viên', async () => {
    const prismaMock: any = {
      tutorRequest: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'req-empty',
          subject: 'Toán',
          grade: 'Lớp 9',
          classApplications: [],
          parent: { district: 'Cầu Giấy', province: 'Hà Nội' },
        }),
      },
      tutor: { findMany: jest.fn() },
    };

    const service = new MatchingService(prismaMock);
    const ranked = await service.suggestTutors('req-empty');
    expect(ranked).toEqual([]);
    expect(prismaMock.tutor.findMany).not.toHaveBeenCalled();
  });

  it('chấm điểm tổ hợp nhiều môn học trong cùng 1 yêu cầu theo tỷ lệ khớp và cảnh báo môn còn thiếu', async () => {
    const prismaMock: any = {
      tutorRequest: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'req-multi',
          subject: 'Toán, Vật Lý',
          grade: 'Lớp 9',
          learningMode: 'ONLINE',
          tutorGenderPref: 'ANY',
          tutorTypePref: 'ANY',
          scheduleNotes: 'Thỏa thuận linh hoạt',
          classApplications: [
            { tutorId: 't-both', status: 'PENDING', deletedAt: null },
            { tutorId: 't-one', status: 'PENDING', deletedAt: null },
          ],
          parent: { district: 'Cầu Giấy', province: 'Hà Nội' },
        }),
      },
      tutor: {
        findMany: jest.fn().mockResolvedValue([
          {
            id: 't-both',
            fullName: 'Gia sư Toán Lý',
            gender: 'Nam',
            tutorType: 'STUDENT',
            qualification: 'Đại học Bách Khoa',
            occupation: 'Sinh viên',
            ratingAvg: 5,
            karmaScore: 100,
            publicProfile: {},
            tutorSubjects: [
              { subject: 'Toán', grade: 'Lớp 9' },
              { subject: 'Vật Lý', grade: 'Lớp 9' },
            ],
            tutorSchedules: [],
            trialAssignments: [],
            classes: [],
            user: { phone: '0903', email: 'both@test.com' },
          },
          {
            id: 't-one',
            fullName: 'Gia sư chỉ Toán',
            gender: 'Nam',
            tutorType: 'STUDENT',
            qualification: 'Đại học Bách Khoa',
            occupation: 'Sinh viên',
            ratingAvg: 5,
            karmaScore: 100,
            publicProfile: {},
            tutorSubjects: [{ subject: 'Toán', grade: 'Lớp 9' }],
            tutorSchedules: [],
            trialAssignments: [],
            classes: [],
            user: { phone: '0904', email: 'one@test.com' },
          },
        ]),
      },
    };

    const service = new MatchingService(prismaMock);
    const ranked = await service.suggestTutors('req-multi');

    expect(ranked[0].tutorId).toBe('t-both');
    expect(ranked[0].scoreBreakdown[0].score).toBe(30);
    expect(ranked[0].warnings).toHaveLength(0);

    expect(ranked[1].tutorId).toBe('t-one');
    expect(ranked[1].scoreBreakdown[0].score).toBe(15);
    expect(ranked[1].warnings.some((w: string) => w.includes('Vật Lý'))).toBe(true);
  });
});
