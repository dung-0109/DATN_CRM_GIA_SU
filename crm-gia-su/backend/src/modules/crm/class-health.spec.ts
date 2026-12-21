import { CrmService } from './crm.service';

describe('USP 4: Class Health Early-Warning Dashboard', () => {
  it('phân loại chính xác lớp RED, YELLOW, GREEN và sắp xếp ưu tiên RED -> YELLOW -> GREEN', async () => {
    const now = new Date();
    const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
    const twentyDaysAgo = new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000);

    const prismaMock: any = {
      class: {
        findMany: jest.fn().mockResolvedValue([
          {
            id: 'cls-green',
            createdAt: twentyDaysAgo,
            student: { fullName: 'Bé An' },
            parent: { fullName: 'PH An' },
            tutor: { fullName: 'GS An', karmaScore: 110 },
            tutorRequest: { subject: 'Toán', grade: 'Lớp 9' },
            warrantyClaims: [],
            sessions: [
              { status: 'CONFIRMED', parentRating: 5, scheduledTime: threeDaysAgo, tutorLeaves: [], studentLeaves: [] },
            ],
          },
          {
            id: 'cls-yellow',
            createdAt: twentyDaysAgo,
            student: { fullName: 'Bé Bình' },
            parent: { fullName: 'PH Bình' },
            tutor: { fullName: 'GS Bình', karmaScore: 95 },
            tutorRequest: { subject: 'Văn', grade: 'Lớp 8' },
            warrantyClaims: [],
            sessions: [
              { status: 'CONFIRMED', parentRating: 4, scheduledTime: threeDaysAgo, tutorLeaves: [{ id: 'l1' }, { id: 'l2' }], studentLeaves: [] },
            ],
          },
          {
            id: 'cls-red',
            createdAt: twentyDaysAgo,
            student: { fullName: 'Bé Chi' },
            parent: { fullName: 'PH Chi' },
            tutor: { fullName: 'GS Chi', karmaScore: 70 },
            tutorRequest: { subject: 'Anh', grade: 'Lớp 7' },
            warrantyClaims: [],
            sessions: [
              { status: 'DISPUTED', parentRating: 2, scheduledTime: threeDaysAgo, tutorLeaves: [], studentLeaves: [] },
            ],
          },
        ]),
      },
    };

    const crm = new CrmService(prismaMock);
    const res = await crm.getClassHealthStats();

    expect(res.summary).toEqual({ total: 3, red: 1, yellow: 1, green: 1 });
    expect(res.classes.map((c) => c.classId)).toEqual(['cls-red', 'cls-yellow', 'cls-green']);
    expect(res.classes[0].reasons.length).toBeGreaterThanOrEqual(2);
    expect(res.classes[1].reasons[0]).toContain('đơn xin nghỉ');
  });
});
