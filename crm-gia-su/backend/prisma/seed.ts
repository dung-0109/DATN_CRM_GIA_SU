import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();
const ADMIN_PHONE = '0123456789';

async function main() {
  console.log('--- RESET TOÀN BỘ DỮ LIỆU: 0 PHỤ HUYNH, 0 GIA SƯ (CHỈ GIỮ ADMIN) ---');

  // 1. Xóa tất cả bảng nghiệp vụ và liên kết
  console.log('1. Xóa dữ liệu các bảng nghiệp vụ...');
  await prisma.karmaLog.deleteMany();
  await prisma.trialAssignment.deleteMany();
  await prisma.warrantyClaim.deleteMany();
  await prisma.refundSlip.deleteMany();
  await prisma.review.deleteMany();
  await prisma.disputeEvidence.deleteMany();
  await prisma.studentLeave.deleteMany();
  await prisma.tutorLeave.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.session.deleteMany();
  await prisma.classSchedule.deleteMany();
  await prisma.classApplication.deleteMany();
  await prisma.class.deleteMany();
  await prisma.tutorRequest.deleteMany();
  await prisma.tutorBankAccount.deleteMany();
  await prisma.tutorSchedule.deleteMany();
  await prisma.tutorSubject.deleteMany();
  await prisma.student.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();

  // 2. Xóa 100% hồ sơ Phụ huynh và Gia sư
  console.log('2. Xóa 100% hồ sơ Phụ huynh và Gia sư...');
  await prisma.parent.deleteMany();
  await prisma.tutor.deleteMany();

  // 3. Xóa Staff không phải Admin
  await prisma.staff.deleteMany({ where: { user: { phone: { not: ADMIN_PHONE } } } });

  // 4. Xóa tất cả người dùng không phải Admin
  console.log('3. Xóa tất cả tài khoản người dùng cũ...');
  await prisma.user.deleteMany({ where: { phone: { not: ADMIN_PHONE } } });

  // 5. Thiết lập lại tài khoản Admin duy nhất
  console.log('4. Cấu hình tài khoản Quản trị viên (Admin CRM)...');
  await prisma.staff.deleteMany({ where: { user: { phone: ADMIN_PHONE } } });
  await prisma.user.deleteMany({ where: { phone: ADMIN_PHONE } });

  const adminPasswordHash = await bcrypt.hash('admin123', 10);
  const adminUser = await prisma.user.create({
    data: {
      phone: ADMIN_PHONE,
      email: 'admin@trungtamgiasu.com',
      fullName: 'Trần Văn Quyết (Admin CRM)',
      passwordHash: adminPasswordHash,
      role: UserRole.ADMIN,
      isActive: true,
      staffProfile: {
        create: {
          fullName: 'Trần Văn Quyết (Admin CRM)',
          department: 'ADMIN',
          isActive: true,
        },
      },
    },
  });

  console.log('\n=== ĐÃ RESET HOÀN TOÀN THÀNH CÔNG ===');
  console.log(`- Tài khoản Admin CRM: ${adminUser.phone} | Mật khẩu: admin123`);
  console.log('- Số lượng Phụ huynh: 0');
  console.log('- Số lượng Gia sư: 0');
  console.log('- Số lượng Yêu cầu / Lớp học: 0');
  console.log('-> Hệ thống hoàn toàn trống để bạn test Đăng ký và Đăng nhập từ đầu!');
}

main()
  .catch((e) => {
    console.error('Lỗi khi reset cơ sở dữ liệu:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
