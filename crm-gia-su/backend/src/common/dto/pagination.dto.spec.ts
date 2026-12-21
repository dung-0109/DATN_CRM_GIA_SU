import 'reflect-metadata';
import {
  buildPaginatedResponse,
  resolvePagination,
} from './pagination.dto';
import { CrmService } from '../../modules/crm/crm.service';

describe('Phân trang Server-side & Tương thích ngược', () => {
  it('resolvePagination tính đúng skip/take và giới hạn limit <= 100', () => {
    expect(resolvePagination(undefined)).toEqual({
      hasPagination: false,
      page: 1,
      limit: 20,
      skip: 0,
      take: 20,
    });
    expect(resolvePagination({ page: 3, limit: 15 })).toEqual({
      hasPagination: true,
      page: 3,
      limit: 15,
      skip: 30,
      take: 15,
    });
    expect(resolvePagination({ page: 1, limit: 999 }).limit).toBe(100);
  });

  it('buildPaginatedResponse trả đúng metadata totalPages', () => {
    const res = buildPaginatedResponse(['a', 'b'], 25, 2, 10);
    expect(res).toEqual({
      items: ['a', 'b'],
      meta: { total: 25, page: 2, limit: 10, totalPages: 3 },
    });
  });

  it('CrmService.getUsers trả paginated envelope khi có page/limit và giữ mảng thường khi không truyền', async () => {
    const prismaMock: any = {
      user: {
        findMany: jest.fn().mockResolvedValue([
          { id: 'u1', tutorProfile: { identityNumber: '001201012345' } },
        ]),
        count: jest.fn().mockResolvedValue(42),
      },
    };
    const service = new CrmService(prismaMock);

    // Không truyền page/limit -> trả mảng tương thích ngược
    const plainList: any = await service.getUsers({});
    expect(Array.isArray(plainList)).toBe(true);
    expect(plainList[0].tutorProfile.identityNumber).toBe('********2345');
    expect(prismaMock.user.count).not.toHaveBeenCalled();

    // Có truyền page/limit -> chạy skip/take & count
    const paged: any = await service.getUsers({ page: 2, limit: 10 });
    expect(paged.meta).toEqual({ total: 42, page: 2, limit: 10, totalPages: 5 });
    expect(prismaMock.user.findMany).toHaveBeenLastCalledWith(
      expect.objectContaining({ skip: 10, take: 10 }),
    );
  });
});
