# SƠ ĐỒ LỚP (UML 2.0 CLASS DIAGRAM)
## HỆ THỐNG CRM QUẢN LÝ VÀ ĐIỀU PHỐI GIA SƯ (NESTJS / PRISMA)

> **Nguồn sự thật duy nhất:** Trích xuất trực tiếp 100% từ `crm-gia-su/backend/prisma/schema.prisma` (**24 lớp thực thể `«Entity»`**) và mã nguồn `crm-gia-su/backend/src/modules/` (**30 lớp tầng điều khiển, nghiệp vụ, bảo vệ và lập lịch**).  
> **File draw.io tổng hợp 6 trang (UML 2.0 đen trắng học thuật):** [CRM_Class_Tong_Hop_6_Trang.drawio](drawio/class/CRM_Class_Tong_Hop_6_Trang.drawio)

---

## PHẦN 1: DANH MỤC 6 SƠ ĐỒ LỚP UML (DRAW.IO)

| STT | Tên Sơ đồ Lớp | Số lớp | Góc nhìn thiết kế | File draw.io |
| :-: | :--- | :-: | :--- | :--- |
| 1 | SƠ ĐỒ LỚP THỰC THỂ TỔNG THỂ HỆ THỐNG CRM GIA SƯ (24 LỚP NGHIỆP VỤ — UML 2.0) | 24 | Lớp Thực thể tổng thể (Domain Model — 24 Entity) | [Class_01_Tong_The_Thuc_The_24_Lop.drawio](drawio/class/Class_01_Tong_The_Thuc_The_24_Lop.drawio) |
| 2 | XÁC THỰC, TÀI KHOẢN, HỒ SƠ VÀ THẨM ĐỊNH KYC | 19 | Lớp Thiết kế phân tầng (Controller – Service – Entity) | [Class_02_Xac_Thuc_Ho_So_Va_KYC.drawio](drawio/class/Class_02_Xac_Thuc_Ho_So_Va_KYC.drawio) |
| 3 | TUYỂN CHỌN, GHÉP LỚP SMART MATCHING VÀ DẠY THỬ | 10 | Lớp Thiết kế phân tầng (Controller – Service – Entity) | [Class_03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu.drawio](drawio/class/Class_03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu.drawio) |
| 4 | LỚP HỌC, THỜI KHÓA BIỂU, ĐIỂM DANH, NGHỈ BÙ VÀ SLA 48H | 14 | Lớp Thiết kế phân tầng (Controller – Service – Entity) | [Class_04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu.drawio](drawio/class/Class_04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu.drawio) |
| 5 | BẢO HÀNH, ĐÁNH GIÁ, ĐIỂM KARMA, KÝ QUỸ VÀ HOÀN CỌC | 14 | Lớp Thiết kế phân tầng (Controller – Service – Entity) | [Class_05_Bao_Hanh_Danh_Gia_Karma_Va_Tai_Chinh.drawio](drawio/class/Class_05_Bao_Hanh_Danh_Gia_Karma_Va_Tai_Chinh.drawio) |
| 6 | THÔNG BÁO, NHẬT KÝ KIỂM TOÁN, CẤU HÌNH VÀ TẦNG DỮ LIỆU | 10 | Lớp Thiết kế phân tầng (Controller – Service – Entity) | [Class_06_Thong_Bao_Audit_Log_Va_Cau_Hinh.drawio](drawio/class/Class_06_Thong_Bao_Audit_Log_Va_Cau_Hinh.drawio) |

### Quy ước ký hiệu UML 2.0 trên Sơ đồ Lớp
| Ký hiệu | Ý nghĩa | Áp dụng trong hệ thống |
| :---: | :--- | :--- |
| `«Entity»` / `«Controller»` / `«Service»` / `«Guard»` / `«Scheduler»` / `«Repository»` | Định kiến tầng kiến trúc (Stereotype) | Phân tách rõ API Controller, Business Service, Security Guard, Cron Job và Prisma Entity |
| `-` / `+` | Phạm vi truy cập (`private` / `public`) | Thuộc tính dữ liệu (`-`) và phương thức nghiệp vụ công khai (`+`) |
| `♦──` (Thoi đặc) | Quan hệ **Thành phần (Composition)** | Vòng đời lớp con gắn chặt lớp cha (`Parent ♦── Student`, `Class ♦── Session`, `Tutor ♦── KarmaLog`) |
| `──` (Nét liền kèm bội số) | Quan hệ **Kết hợp (Association)** | Liên kết nghiệp vụ kèm bội số `1`, `0..1`, `0..*` (`User 1 ── 0..1 Tutor`, `Class 1 ── 0..* Review`) |
| `- - >` (Nét đứt mũi tên mở) | Quan hệ **Phụ thuộc (Dependency)** | Tiêm phụ thuộc NestJS DI (`Controller ..> Service ..> Entity / PrismaService`) |

---

## PHẦN 2: CHI TIẾT 6 SƠ ĐỒ LỚP (MERMAID CLASS DIAGRAM)

### 2.1. SƠ ĐỒ LỚP THỰC THỂ TỔNG THỂ HỆ THỐNG CRM GIA SƯ (24 LỚP NGHIỆP VỤ — UML 2.0)

- **File draw.io:** [Class_01_Tong_The_Thuc_The_24_Lop.drawio](drawio/class/Class_01_Tong_The_Thuc_The_24_Lop.drawio)

```mermaid
classDiagram
    class User {
        <<Entity>>
        - id: UUID
        - phone: String
        - email: String
        - fullName: String
        - passwordHash: String
        - role: UserRole
        - isActive: Boolean
        + login(identifier, password): AuthToken
        + changePassword(oldPwd, newPwd): void
        + lockAccount(reason): void
        + unlockAccount(): void
    }
    class Notification {
        <<Entity>>
        - id: UUID
        - userId: UUID
        - type: NotificationType
        - title: String
        - content: String
        - isRead: Boolean
        - deepLink: String
        + createSafe(userId, type, title): void
        + markAsRead(id): void
        + markAllAsRead(userId): void
    }
    class AuditLog {
        <<Entity>>
        - id: UUID
        - userId: UUID
        - action: String
        - entityType: String
        - entityId: UUID
        - oldValue: Json
        - newValue: Json
        + log(actorId, action, entity, diff): void
        + findRecent(filters): AuditLog[]
    }
    class SystemSetting {
        <<Entity>>
        - key: String
        - value: Json
        + getDepositBankConfig(): Json
        + updateDepositBankConfig(dto): void
    }
    class TutorLeave {
        <<Entity>>
        - id: UUID
        - sessionId: UUID
        - tutorId: UUID
        - requestTime: DateTime
        - reason: String
        - status: LeaveStatus
        - rescheduleSuggested: DateTime
        + requestLeave(dto): TutorLeave
        + approveByParent(): void
        + rejectByParent(): void
    }
    class ClassSchedule {
        <<Entity>>
        - id: UUID
        - classId: UUID
        - dayOfWeek: Int
        - slotStart: String
        - slotEnd: String
        - isActive: Boolean
        + replaceActiveSlots(slots[]): void
        + softDeactivate(): void
    }
    class Parent {
        <<Entity>>
        - id: UUID
        - fullName: String
        - address: String
        - district: String
        - province: String
        - occupation: String
        - contactTimePref: String
        + updateProfile(dto): Parent
        + getStats(): ParentStats
        + getMyClasses(): Class[]
    }
    class Student {
        <<Entity>>
        - id: UUID
        - parentId: UUID
        - fullName: String
        - gender: String
        - dateOfBirth: DateTime
        - school: String
        - grade: String
        + create(parentId, dto): Student
        + update(dto): Student
        + softDelete(parentId): void
    }
    class StudentLeave {
        <<Entity>>
        - id: UUID
        - sessionId: UUID
        - studentId: UUID
        - requestTime: DateTime
        - reason: String
        - status: LeaveStatus
        - parentApprovedAt: DateTime
        + requestLeave(dto): StudentLeave
        + approveByTutor(): void
        + rejectByTutor(): void
    }
    class Session {
        <<Entity>>
        - id: UUID
        - classId: UUID
        - scheduledTime: DateTime
        - actualStart: DateTime
        - actualEnd: DateTime
        - status: SessionStatus
        - disputeResolution: DisputeResolution
        + recordAttendance(dto): Session
        + parentConfirm(rating, feedback): void
        + parentDispute(reason): void
        + resolveDispute(outcome, note): void
        + autoConfirmAfter48h(): Int
    }
    class Class {
        <<Entity>>
        - id: UUID
        - tutorRequestId: UUID
        - tutorId: UUID
        - parentId: UUID
        - studentId: UUID
        - hourlyRate: Decimal
        - tutorWageRate: Decimal
        + openOfficialClass(request): Class
        + setSchedules(slots[]): void
        + generateMonthlySessions(ym): Session[]
        + closeClass(reason): void
    }
    class Review {
        <<Entity>>
        - id: UUID
        - classId: UUID
        - tutorId: UUID
        - parentId: UUID
        - rating: Int
        - comment: String
        - status: ReviewStatus
        + createOrUpdate(dto): Review
        + toggleVisibility(): void
        + toggleFeatured(): void
        + respondByAdmin(text): void
    }
    class TutorRequest {
        <<Entity>>
        - id: UUID
        - parentId: UUID
        - studentId: UUID
        - proposedTutorId: UUID
        - clientApprovedAt: DateTime
        - subject: String
        - grade: String
        + publish(): void
        + proposeTutor(tutorId): void
        + submitDeposit(receiptUrl): void
        + confirmDeposit(): void
        + evaluateTrial(passed, feedback): void
        + rematch(): void
    }
    class ClassApplication {
        <<Entity>>
        - id: UUID
        - tutorRequestId: UUID
        - tutorId: UUID
        - coverLetter: String
        - status: ApplicationStatus
        - note: String
        - appliedAt: DateTime
        + apply(requestId, coverLetter): Application
        + reject(note): void
    }
    class TrialAssignment {
        <<Entity>>
        - id: UUID
        - tutorRequestId: UUID
        - tutorId: UUID
        - depositAmount: Decimal
        - depositPaid: Boolean
        - depositPaidAt: DateTime
        - trialDate: DateTime
        + recordOutcome(verdict, note): TrialAssignment
        + calcPassRate(tutorId): Number
    }
    class WarrantyClaim {
        <<Entity>>
        - id: UUID
        - classId: UUID
        - parentId: UUID
        - oldTutorId: UUID
        - reason: String
        - notes: String
        - status: WarrantyStatus
        + submitWarrantyOrClose(dto): WarrantyClaim
        + confirmByTutor(agreed): void
        + withdrawByParent(): void
        + resolveByAdmin(action, note): void
    }
    class Transaction {
        <<Entity>>
        - id: UUID
        - tutorId: UUID
        - classId: UUID
        - type: TransactionType
        - amount: Decimal
        - status: TransactionStatus
        - reference: String
        + recordDepositHeld(amount): Transaction
        + confirmBrokerageFee(amount): Transaction
        + recordForfeit(amount): Transaction
        + recordRefund(amount): Transaction
    }
    class RefundSlip {
        <<Entity>>
        - id: UUID
        - tutorId: UUID
        - tutorRequestId: UUID
        - classId: UUID
        - amount: Decimal
        - reasonType: String
        - reasonNote: String
        + createSlip(amount, reasonType): RefundSlip
        + confirmTransfer(txCode, receipt): void
        + confirmReceivedByTutor(): void
        + reportDispute(note): void
        + autoCompleteAfter72h(): Int
    }
    class TutorBankAccount {
        <<Entity>>
        - id: UUID
        - tutorId: UUID
        - bankName: String
        - accountHolder: String
        - accountNumberEncrypted: String
        - isDefault: Boolean
        + addAccount(dto): TutorBankAccount
        + softDelete(tutorId): void
        + decryptAccountNumber(): String
    }
    class TutorSubject {
        <<Entity>>
        - id: UUID
        - tutorId: UUID
        - subject: String
        - grade: String
        + addSubject(subject, grade): TutorSubject
        + removeSubject(id): void
    }
    class TutorSchedule {
        <<Entity>>
        - id: UUID
        - tutorId: UUID
        - dayOfWeek: Int
        - slotStart: String
        - slotEnd: String
        - isActive: Boolean
        + replaceSchedules(slots[]): void
        + checkConflict(slot): Boolean
    }
    class Tutor {
        <<Entity>>
        - id: UUID
        - fullName: String
        - gender: String
        - dateOfBirth: DateTime
        - identityNumber: String
        - identityNumberHash: String
        - occupation: String
        + updateProfile(dto): Tutor
        + submitKycForReview(): void
        + reviewKyc(status, notes): void
        + recalculateRating(): Decimal
    }
    class KarmaLog {
        <<Entity>>
        - id: UUID
        - tutorId: UUID
        - delta: Int
        - reason: String
        - refType: String
        - refId: UUID
        + adjustKarma(delta, reason, ref): KarmaLog
        + getHistory(tutorId): KarmaLog[]
    }
    class TutorProfileChangeRequest {
        <<Entity>>
        - id: UUID
        - tutorId: UUID
        - version: Int
        - status: ProfileChangeStatus
        - changedFields: String[]
        - oldSnapshot: Json
        - newSnapshot: Json
        + createDraft(snapshot): ChangeRequest
        + submitForReview(): void
        + withdraw(): void
        + review(approved, note): void
    }
    User "1" -- "0..*" Notification : userId
    User "0..1" -- "0..*" AuditLog : userId
    Session "1" -- "0..*" TutorLeave : sessionId
    Tutor "1" -- "0..*" TutorLeave : tutorId
    Class "1" *-- "0..*" ClassSchedule : classId
    User "1" -- "0..1" Parent : id
    Parent "1" *-- "0..*" Student : parentId
    Session "1" -- "0..*" StudentLeave : sessionId
    Student "1" -- "0..*" StudentLeave : studentId
    Class "1" *-- "0..*" Session : classId
    TutorRequest "1" -- "0..*" Class : tutorRequestId
    Tutor "0..1" -- "0..*" Class : tutorId
    Parent "1" -- "0..*" Class : parentId
    Student "1" -- "0..*" Class : studentId
    Class "1" -- "0..*" Review : classId
    Tutor "1" -- "0..*" Review : tutorId
    Parent "1" -- "0..*" Review : parentId
    Parent "1" -- "0..*" TutorRequest : parentId
    Student "1" -- "0..*" TutorRequest : studentId
    Tutor "0..1" -- "0..*" TutorRequest : proposedTutorId
    TutorRequest "1" -- "0..*" ClassApplication : tutorRequestId
    Tutor "1" -- "0..*" ClassApplication : tutorId
    TutorRequest "1" *-- "0..*" TrialAssignment : tutorRequestId
    Tutor "1" -- "0..*" TrialAssignment : tutorId
    Class "1" -- "0..*" WarrantyClaim : classId
    Parent "1" -- "0..*" WarrantyClaim : parentId
    Tutor "0..1" -- "0..*" WarrantyClaim : oldTutorId
    Tutor "0..1" -- "0..*" Transaction : tutorId
    Class "0..1" -- "0..*" Transaction : classId
    Tutor "1" -- "0..*" RefundSlip : tutorId
    TutorRequest "0..1" -- "0..*" RefundSlip : tutorRequestId
    Class "0..1" -- "0..*" RefundSlip : classId
    Tutor "1" *-- "0..*" TutorBankAccount : tutorId
    Tutor "1" *-- "0..*" TutorSubject : tutorId
    Tutor "1" *-- "0..*" TutorSchedule : tutorId
    User "1" -- "0..1" Tutor : id
    Tutor "1" *-- "0..*" KarmaLog : tutorId
    Tutor "1" *-- "0..*" TutorProfileChangeRequest : tutorId
```

### 2.2. SƠ ĐỒ LỚP THIẾT KẾ CỤM 1: XÁC THỰC, TÀI KHOẢN, HỒ SƠ VÀ THẨM ĐỊNH KYC

- **File draw.io:** [Class_02_Xac_Thuc_Ho_So_Va_KYC.drawio](drawio/class/Class_02_Xac_Thuc_Ho_So_Va_KYC.drawio)

```mermaid
classDiagram
    class AuthController {
        <<Controller>>
        - authService: AuthService
        + login(dto: LoginDto)
        + sendRegisterOtp(dto)
        + register(dto: RegisterDto)
        + forgotPassword(dto)
        + resetPassword(dto)
        + changePassword(user, dto)
        + profileSwitch(user, dto)
    }
    class JwtAuthGuard {
        <<Guard>>
        - jwtService: JwtService
        - prisma: PrismaService
        + canActivate(ctx): Boolean
    }
    class RolesGuard {
        <<Guard>>
        - reflector: Reflector
        + canActivate(ctx): Boolean
    }
    class StudentsController {
        <<Controller>>
        - studentsService: StudentsService
        + findAll(parentId)
        + create(parentId, dto)
        + update(parentId, id, dto)
        + remove(parentId, id)
    }
    class CrmController {
        <<Controller>>
        - crmService: CrmService
        + getUsers()
        + lockUser()
        + getPendingTutors()
        + reviewTutorChangeRequest()
        + updateTutorProfile()
        + updateParentProfile()
        + getDepositBankConfig()
    }
    class AuthService {
        <<Service>>
        - prisma: PrismaService
        - jwtService: JwtService
        - otpService: OtpService
        - mailService: MailService
        + login(dto): AuthResult
        + sendRegisterOtp(dto)
        + register(dto)
        + forgotPassword(dto)
        + resetPassword(dto)
        + changePassword(userId, dto)
        + profileSwitch(userId, dto)
    }
    class OtpService {
        <<Service>>
        - store: Map<String, OtpRecord>
        + generateOtp(key, ttlSec): String
        + verifyAndConsumeOtp(key, code): Boolean
        + getCooldownRemainingSeconds(key): Int
    }
    class MailService {
        <<Service>>
        - transporter: Transporter
        + sendRegisterOtpEmail(email, otp)
        + sendResetPasswordOtpEmail(email, otp)
    }
    class StudentsService {
        <<Service>>
        - prisma: PrismaService
        + findAll(parentId): Student[]
        + create(parentId, dto): Student
        + update(parentId, id, dto): Student
        + remove(parentId, id): void
    }
    class CrmService {
        <<Service>>
        - prisma: PrismaService
        - karma: KarmaService
        - audit: AuditLogService
        + getUsers()
        + lockUser()
        + reviewTutor()
        + updateTutorProfile()
        + updateSchedules()
        + createParentReview()
        + getEscrowRevenueStats()
    }
    class User {
        <<Entity>>
        - id: UUID
        - phone: String
        - email: String
        - fullName: String
        - passwordHash: String
        - role: UserRole
        - isActive: Boolean
        + login(identifier, password): AuthToken
        + changePassword(oldPwd, newPwd): void
        + lockAccount(reason): void
        + unlockAccount(): void
    }
    class Parent {
        <<Entity>>
        - id: UUID
        - fullName: String
        - address: String
        - district: String
        - province: String
        - occupation: String
        - contactTimePref: String
        + updateProfile(dto): Parent
        + getStats(): ParentStats
        + getMyClasses(): Class[]
    }
    class Student {
        <<Entity>>
        - id: UUID
        - parentId: UUID
        - fullName: String
        - gender: String
        - dateOfBirth: DateTime
        - school: String
        - grade: String
        + create(parentId, dto): Student
        + update(dto): Student
        + softDelete(parentId): void
    }
    class Tutor {
        <<Entity>>
        - id: UUID
        - fullName: String
        - gender: String
        - dateOfBirth: DateTime
        - identityNumber: String
        - identityNumberHash: String
        - occupation: String
        + updateProfile(dto): Tutor
        + submitKycForReview(): void
        + reviewKyc(status, notes): void
        + recalculateRating(): Decimal
    }
    class TutorProfileChangeRequest {
        <<Entity>>
        - id: UUID
        - tutorId: UUID
        - version: Int
        - status: ProfileChangeStatus
        - changedFields: String[]
        - oldSnapshot: Json
        - newSnapshot: Json
        + createDraft(snapshot): ChangeRequest
        + submitForReview(): void
        + withdraw(): void
        + review(approved, note): void
    }
    class UploadsController {
        <<Controller>>
        - prisma: PrismaService
        + uploadKyc(file)
        + uploadReceipt(file)
        + uploadDepositReceipt(file)
        + getKycFile(filename, user)
        + getReceiptFile(filename, user)
    }
    class TutorBankAccount {
        <<Entity>>
        - id: UUID
        - tutorId: UUID
        - bankName: String
        - accountHolder: String
        - accountNumberEncrypted: String
        - isDefault: Boolean
        + addAccount(dto): TutorBankAccount
        + softDelete(tutorId): void
        + decryptAccountNumber(): String
    }
    class TutorSubject {
        <<Entity>>
        - id: UUID
        - tutorId: UUID
        - subject: String
        - grade: String
        + addSubject(subject, grade): TutorSubject
        + removeSubject(id): void
    }
    class TutorSchedule {
        <<Entity>>
        - id: UUID
        - tutorId: UUID
        - dayOfWeek: Int
        - slotStart: String
        - slotEnd: String
        - isActive: Boolean
        + replaceSchedules(slots[]): void
        + checkConflict(slot): Boolean
    }
    User "1" -- "0..1" Parent : id
    Parent "1" *-- "0..*" Student : parentId
    User "1" -- "0..1" Tutor : id
    Tutor "1" *-- "0..*" TutorProfileChangeRequest : tutorId
    Tutor "1" *-- "0..*" TutorBankAccount : tutorId
    Tutor "1" *-- "0..*" TutorSubject : tutorId
    Tutor "1" *-- "0..*" TutorSchedule : tutorId
    AuthController ..> AuthService : use
    AuthService ..> OtpService : use
    AuthService ..> MailService : use
    AuthService ..> User : manage
    JwtAuthGuard ..> User : verify
    StudentsController ..> StudentsService : use
    StudentsService ..> Student : manage
    CrmController ..> CrmService : use
    CrmService ..> Tutor : manage
    CrmService ..> TutorProfileChangeRequest : review
    UploadsController ..> Tutor : attach
```

### 2.3. SƠ ĐỒ LỚP THIẾT KẾ CỤM 2: TUYỂN CHỌN, GHÉP LỚP SMART MATCHING VÀ DẠY THỬ

- **File draw.io:** [Class_03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu.drawio](drawio/class/Class_03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu.drawio)

```mermaid
classDiagram
    class MatchingController {
        <<Controller>>
        - matchingService: MatchingService
        + getAllRequests()
        + publishRequest()
        + suggestTutors(requestId)
        + proposeTutor(requestId, tutorId)
        + confirmDeposit()
        + verdictTrial()
    }
    class MatchingService {
        <<Service>>
        - prisma: PrismaService
        - karma: KarmaService
        - audit: AuditLogService
        + suggestTutors(requestId): ScoredTutor[]
        + publishRequest()
        + tutorAcceptAndDeposit()
        + proposeTrialSchedule()
        + evaluateTrialClient()
        + adminVerdictTrial()
    }
    class TutorRequestsController {
        <<Controller>>
        - matchingService: MatchingService
        + create()
        + approveProposedTutor()
        + proposeTrialSchedule()
        + applyRequest()
        + completeTrial()
    }
    class Parent {
        <<Entity>>
        - id: UUID
        - fullName: String
        - address: String
        - district: String
        - province: String
        - occupation: String
        - contactTimePref: String
        + updateProfile(dto): Parent
        + getStats(): ParentStats
        + getMyClasses(): Class[]
    }
    class TutorRequest {
        <<Entity>>
        - id: UUID
        - parentId: UUID
        - studentId: UUID
        - proposedTutorId: UUID
        - clientApprovedAt: DateTime
        - subject: String
        - grade: String
        + publish(): void
        + proposeTutor(tutorId): void
        + submitDeposit(receiptUrl): void
        + confirmDeposit(): void
        + evaluateTrial(passed, feedback): void
        + rematch(): void
    }
    class Student {
        <<Entity>>
        - id: UUID
        - parentId: UUID
        - fullName: String
        - gender: String
        - dateOfBirth: DateTime
        - school: String
        - grade: String
        + create(parentId, dto): Student
        + update(dto): Student
        + softDelete(parentId): void
    }
    class ClassApplication {
        <<Entity>>
        - id: UUID
        - tutorRequestId: UUID
        - tutorId: UUID
        - coverLetter: String
        - status: ApplicationStatus
        - note: String
        - appliedAt: DateTime
        + apply(requestId, coverLetter): Application
        + reject(note): void
    }
    class TrialAssignment {
        <<Entity>>
        - id: UUID
        - tutorRequestId: UUID
        - tutorId: UUID
        - depositAmount: Decimal
        - depositPaid: Boolean
        - depositPaidAt: DateTime
        - trialDate: DateTime
        + recordOutcome(verdict, note): TrialAssignment
        + calcPassRate(tutorId): Number
    }
    class Class {
        <<Entity>>
        - id: UUID
        - tutorRequestId: UUID
        - tutorId: UUID
        - parentId: UUID
        - studentId: UUID
        - hourlyRate: Decimal
        - tutorWageRate: Decimal
        + openOfficialClass(request): Class
        + setSchedules(slots[]): void
        + generateMonthlySessions(ym): Session[]
        + closeClass(reason): void
    }
    class Tutor {
        <<Entity>>
        - id: UUID
        - fullName: String
        - gender: String
        - dateOfBirth: DateTime
        - identityNumber: String
        - identityNumberHash: String
        - occupation: String
        + updateProfile(dto): Tutor
        + submitKycForReview(): void
        + reviewKyc(status, notes): void
        + recalculateRating(): Decimal
    }
    Parent "1" -- "0..*" TutorRequest : parentId
    Student "1" -- "0..*" TutorRequest : studentId
    Tutor "0..1" -- "0..*" TutorRequest : proposedTutorId
    Parent "1" *-- "0..*" Student : parentId
    TutorRequest "1" -- "0..*" ClassApplication : tutorRequestId
    Tutor "1" -- "0..*" ClassApplication : tutorId
    TutorRequest "1" *-- "0..*" TrialAssignment : tutorRequestId
    Tutor "1" -- "0..*" TrialAssignment : tutorId
    TutorRequest "1" -- "0..*" Class : tutorRequestId
    Tutor "0..1" -- "0..*" Class : tutorId
    Parent "1" -- "0..*" Class : parentId
    Student "1" -- "0..*" Class : studentId
    MatchingController ..> MatchingService : use
    TutorRequestsController ..> MatchingService : use
    MatchingService ..> TutorRequest : orchestrate
    MatchingService ..> ClassApplication : evaluate
    MatchingService ..> Class : create
```

### 2.4. SƠ ĐỒ LỚP THIẾT KẾ CỤM 3: LỚP HỌC, THỜI KHÓA BIỂU, ĐIỂM DANH, NGHỈ BÙ VÀ SLA 48H

- **File draw.io:** [Class_04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu.drawio](drawio/class/Class_04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu.drawio)

```mermaid
classDiagram
    class ClassesController {
        <<Controller>>
        - classesService: ClassesService
        + getClasses(user)
        + getClassDetail(id, user)
        + setSchedules(id, slots)
        + generateMonthlySessions(id, ym)
    }
    class SessionController {
        <<Controller>>
        - sessionService: SessionService
        + getSessions(classId)
        + recordAttendance(dto)
        + confirmSession(id, dto)
        + disputeSession(id, dto)
        + getDisputes()
    }
    class LeaveController {
        <<Controller>>
        - leaveService: LeaveService
        + findAllLeaves(user)
        + requestTutorLeave()
        + rejectTutorLeave()
        + requestStudentLeave()
        + rejectStudentLeave()
    }
    class SlaCronService {
        <<Scheduler>>
        - sessionService: SessionService
        - financeService: FinanceService
        + handleHourlySlaJobs(): void
    }
    class ClassesService {
        <<Service>>
        - prisma: PrismaService
        - crmService: CrmService
        + getClasses(user): Class[]
        + getClassDetail(id, user): Class
        + setSchedules(id, slots): void
        + generateMonthlySessions(id, ym): Session[]
    }
    class SessionService {
        <<Service>>
        - prisma: PrismaService
        - karma: KarmaService
        - audit: AuditLogService
        + getSessionsByClass(classId): Session[]
        + recordAttendance(tutorId, dto): Session
        + parentConfirmSession(id, dto): void
        + parentDisputeSession(id, dto): void
        + resolveDispute(id, outcome, note): void
        + triggerAutoConfirm(): Int
    }
    class LeaveService {
        <<Service>>
        - prisma: PrismaService
        - karma: KarmaService
        + findAllLeaves(user)
        + requestTutorLeave()
        + rejectTutorLeave()
        + requestStudentLeave()
        + rejectStudentLeave()
    }
    class ClassSchedule {
        <<Entity>>
        - id: UUID
        - classId: UUID
        - dayOfWeek: Int
        - slotStart: String
        - slotEnd: String
        - isActive: Boolean
        + replaceActiveSlots(slots[]): void
        + softDeactivate(): void
    }
    class Class {
        <<Entity>>
        - id: UUID
        - tutorRequestId: UUID
        - tutorId: UUID
        - parentId: UUID
        - studentId: UUID
        - hourlyRate: Decimal
        - tutorWageRate: Decimal
        + openOfficialClass(request): Class
        + setSchedules(slots[]): void
        + generateMonthlySessions(ym): Session[]
        + closeClass(reason): void
    }
    class Session {
        <<Entity>>
        - id: UUID
        - classId: UUID
        - scheduledTime: DateTime
        - actualStart: DateTime
        - actualEnd: DateTime
        - status: SessionStatus
        - disputeResolution: DisputeResolution
        + recordAttendance(dto): Session
        + parentConfirm(rating, feedback): void
        + parentDispute(reason): void
        + resolveDispute(outcome, note): void
        + autoConfirmAfter48h(): Int
    }
    class Student {
        <<Entity>>
        - id: UUID
        - parentId: UUID
        - fullName: String
        - gender: String
        - dateOfBirth: DateTime
        - school: String
        - grade: String
        + create(parentId, dto): Student
        + update(dto): Student
        + softDelete(parentId): void
    }
    class Tutor {
        <<Entity>>
        - id: UUID
        - fullName: String
        - gender: String
        - dateOfBirth: DateTime
        - identityNumber: String
        - identityNumberHash: String
        - occupation: String
        + updateProfile(dto): Tutor
        + submitKycForReview(): void
        + reviewKyc(status, notes): void
        + recalculateRating(): Decimal
    }
    class TutorLeave {
        <<Entity>>
        - id: UUID
        - sessionId: UUID
        - tutorId: UUID
        - requestTime: DateTime
        - reason: String
        - status: LeaveStatus
        - rescheduleSuggested: DateTime
        + requestLeave(dto): TutorLeave
        + approveByParent(): void
        + rejectByParent(): void
    }
    class StudentLeave {
        <<Entity>>
        - id: UUID
        - sessionId: UUID
        - studentId: UUID
        - requestTime: DateTime
        - reason: String
        - status: LeaveStatus
        - parentApprovedAt: DateTime
        + requestLeave(dto): StudentLeave
        + approveByTutor(): void
        + rejectByTutor(): void
    }
    Class "1" *-- "0..*" ClassSchedule : classId
    Tutor "0..1" -- "0..*" Class : tutorId
    Student "1" -- "0..*" Class : studentId
    Class "1" *-- "0..*" Session : classId
    Session "1" -- "0..*" TutorLeave : sessionId
    Tutor "1" -- "0..*" TutorLeave : tutorId
    Session "1" -- "0..*" StudentLeave : sessionId
    Student "1" -- "0..*" StudentLeave : studentId
    ClassesController ..> ClassesService : use
    SessionController ..> SessionService : use
    LeaveController ..> LeaveService : use
    SlaCronService ..> SessionService : cron 48h
    ClassesService ..> Class : manage
    SessionService ..> Session : manage
    LeaveService ..> StudentLeave : manage
    LeaveService ..> TutorLeave : manage
```

### 2.5. SƠ ĐỒ LỚP THIẾT KẾ CỤM 4: BẢO HÀNH, ĐÁNH GIÁ, ĐIỂM KARMA, KÝ QUỸ VÀ HOÀN CỌC

- **File draw.io:** [Class_05_Bao_Hanh_Danh_Gia_Karma_Va_Tai_Chinh.drawio](drawio/class/Class_05_Bao_Hanh_Danh_Gia_Karma_Va_Tai_Chinh.drawio)

```mermaid
classDiagram
    class FinanceController {
        <<Controller>>
        - financeService: FinanceService
        + getClassMonthlyStatement()
        + requestWarrantyClaim()
        + tutorConfirmCloseClass()
        + resolveWarrantyRequest()
        + getAllRefundSlips()
        + tutorConfirmReceivedRefund()
    }
    class FinanceService {
        <<Service>>
        - prisma: PrismaService
        - karma: KarmaService
        - audit: AuditLogService
        + getClassMonthlyStatement()
        + requestWarrantyClaim()
        + tutorConfirmCloseClass()
        + resolveWarrantyRequest()
        + adminConfirmTransfer()
        + tutorConfirmReceivedRefund()
    }
    class KarmaController {
        <<Controller>>
        - karmaService: KarmaService
        + getMyKarma(tutorId)
        + getTutorKarma(tutorId)
    }
    class SlaCronService {
        <<Scheduler>>
        - sessionService: SessionService
        - financeService: FinanceService
        + handleHourlySlaJobs(): void
    }
    class Parent {
        <<Entity>>
        - id: UUID
        - fullName: String
        - address: String
        - district: String
        - province: String
        - occupation: String
        - contactTimePref: String
        + updateProfile(dto): Parent
        + getStats(): ParentStats
        + getMyClasses(): Class[]
    }
    class Class {
        <<Entity>>
        - id: UUID
        - tutorRequestId: UUID
        - tutorId: UUID
        - parentId: UUID
        - studentId: UUID
        - hourlyRate: Decimal
        - tutorWageRate: Decimal
        + openOfficialClass(request): Class
        + setSchedules(slots[]): void
        + generateMonthlySessions(ym): Session[]
        + closeClass(reason): void
    }
    class KarmaService {
        <<Service>>
        - prisma: PrismaService
        + adjustKarma(input): KarmaLog
        + getKarmaHistory(tutorId): KarmaLog[]
    }
    class TutorRequest {
        <<Entity>>
        - id: UUID
        - parentId: UUID
        - studentId: UUID
        - proposedTutorId: UUID
        - clientApprovedAt: DateTime
        - subject: String
        - grade: String
        + publish(): void
        + proposeTutor(tutorId): void
        + submitDeposit(receiptUrl): void
        + confirmDeposit(): void
        + evaluateTrial(passed, feedback): void
        + rematch(): void
    }
    class Review {
        <<Entity>>
        - id: UUID
        - classId: UUID
        - tutorId: UUID
        - parentId: UUID
        - rating: Int
        - comment: String
        - status: ReviewStatus
        + createOrUpdate(dto): Review
        + toggleVisibility(): void
        + toggleFeatured(): void
        + respondByAdmin(text): void
    }
    class WarrantyClaim {
        <<Entity>>
        - id: UUID
        - classId: UUID
        - parentId: UUID
        - oldTutorId: UUID
        - reason: String
        - notes: String
        - status: WarrantyStatus
        + submitWarrantyOrClose(dto): WarrantyClaim
        + confirmByTutor(agreed): void
        + withdrawByParent(): void
        + resolveByAdmin(action, note): void
    }
    class KarmaLog {
        <<Entity>>
        - id: UUID
        - tutorId: UUID
        - delta: Int
        - reason: String
        - refType: String
        - refId: UUID
        + adjustKarma(delta, reason, ref): KarmaLog
        + getHistory(tutorId): KarmaLog[]
    }
    class RefundSlip {
        <<Entity>>
        - id: UUID
        - tutorId: UUID
        - tutorRequestId: UUID
        - classId: UUID
        - amount: Decimal
        - reasonType: String
        - reasonNote: String
        + createSlip(amount, reasonType): RefundSlip
        + confirmTransfer(txCode, receipt): void
        + confirmReceivedByTutor(): void
        + reportDispute(note): void
        + autoCompleteAfter72h(): Int
    }
    class Tutor {
        <<Entity>>
        - id: UUID
        - fullName: String
        - gender: String
        - dateOfBirth: DateTime
        - identityNumber: String
        - identityNumberHash: String
        - occupation: String
        + updateProfile(dto): Tutor
        + submitKycForReview(): void
        + reviewKyc(status, notes): void
        + recalculateRating(): Decimal
    }
    class Transaction {
        <<Entity>>
        - id: UUID
        - tutorId: UUID
        - classId: UUID
        - type: TransactionType
        - amount: Decimal
        - status: TransactionStatus
        - reference: String
        + recordDepositHeld(amount): Transaction
        + confirmBrokerageFee(amount): Transaction
        + recordForfeit(amount): Transaction
        + recordRefund(amount): Transaction
    }
    TutorRequest "1" -- "0..*" Class : tutorRequestId
    Tutor "0..1" -- "0..*" Class : tutorId
    Parent "1" -- "0..*" Class : parentId
    Parent "1" -- "0..*" TutorRequest : parentId
    Tutor "0..1" -- "0..*" TutorRequest : proposedTutorId
    Class "1" -- "0..*" Review : classId
    Tutor "1" -- "0..*" Review : tutorId
    Parent "1" -- "0..*" Review : parentId
    Class "1" -- "0..*" WarrantyClaim : classId
    Parent "1" -- "0..*" WarrantyClaim : parentId
    Tutor "0..1" -- "0..*" WarrantyClaim : oldTutorId
    Tutor "1" *-- "0..*" KarmaLog : tutorId
    Tutor "1" -- "0..*" RefundSlip : tutorId
    TutorRequest "0..1" -- "0..*" RefundSlip : tutorRequestId
    Class "0..1" -- "0..*" RefundSlip : classId
    Tutor "0..1" -- "0..*" Transaction : tutorId
    Class "0..1" -- "0..*" Transaction : classId
    FinanceController ..> FinanceService : use
    KarmaController ..> KarmaService : use
    SlaCronService ..> FinanceService : cron 72h
    FinanceService ..> WarrantyClaim : resolve
    FinanceService ..> RefundSlip : manage
    FinanceService ..> KarmaService : adjust
    KarmaService ..> KarmaLog : record
```

### 2.6. SƠ ĐỒ LỚP THIẾT KẾ CỤM 5: THÔNG BÁO, NHẬT KÝ KIỂM TOÁN, CẤU HÌNH VÀ TẦNG DỮ LIỆU

- **File draw.io:** [Class_06_Thong_Bao_Audit_Log_Va_Cau_Hinh.drawio](drawio/class/Class_06_Thong_Bao_Audit_Log_Va_Cau_Hinh.drawio)

```mermaid
classDiagram
    class NotificationsController {
        <<Controller>>
        - notificationsService: NotificationsService
        + getMyNotifications(userId)
        + markAsRead(id, userId)
        + markAllAsRead(userId)
    }
    class AuditLogController {
        <<Controller>>
        - auditLogService: AuditLogService
        + findRecent(query)
    }
    class CrmController {
        <<Controller>>
        - crmService: CrmService
        + getUsers()
        + lockUser()
        + getPendingTutors()
        + reviewTutorChangeRequest()
        + updateTutorProfile()
        + updateParentProfile()
        + getDepositBankConfig()
    }
    class NotificationsService {
        <<Service>>
        - prisma: PrismaService
        + getMyNotifications(userId)
        + markAsRead(id, userId)
        + markAllAsRead(userId)
        + createSafe(dto)
    }
    class AuditLogService {
        <<Service>>
        - prisma: PrismaService
        + log(input): AuditLog
        + findRecent(filters): AuditLog[]
    }
    class PrismaService {
        <<Repository>>
        - client: PrismaClient
        + onModuleInit(): Promise<void>
        + onModuleDestroy(): Promise<void>
        + $transaction(fn): Promise<T>
    }
    class Notification {
        <<Entity>>
        - id: UUID
        - userId: UUID
        - type: NotificationType
        - title: String
        - content: String
        - isRead: Boolean
        - deepLink: String
        + createSafe(userId, type, title): void
        + markAsRead(id): void
        + markAllAsRead(userId): void
    }
    class AuditLog {
        <<Entity>>
        - id: UUID
        - userId: UUID
        - action: String
        - entityType: String
        - entityId: UUID
        - oldValue: Json
        - newValue: Json
        + log(actorId, action, entity, diff): void
        + findRecent(filters): AuditLog[]
    }
    class SystemSetting {
        <<Entity>>
        - key: String
        - value: Json
        + getDepositBankConfig(): Json
        + updateDepositBankConfig(dto): void
    }
    class User {
        <<Entity>>
        - id: UUID
        - phone: String
        - email: String
        - fullName: String
        - passwordHash: String
        - role: UserRole
        - isActive: Boolean
        + login(identifier, password): AuthToken
        + changePassword(oldPwd, newPwd): void
        + lockAccount(reason): void
        + unlockAccount(): void
    }
    User "1" -- "0..*" Notification : userId
    User "0..1" -- "0..*" AuditLog : userId
    NotificationsController ..> NotificationsService : use
    AuditLogController ..> AuditLogService : use
    NotificationsService ..> Notification : manage
    NotificationsService ..> PrismaService : query
    AuditLogService ..> AuditLog : record
    AuditLogService ..> PrismaService : query
    CrmController ..> SystemSetting : config
```

---

## PHẦN 3: DANH MỤC 30 LỚP THIẾT KẾ BACKEND (NESTJS MODULES)

| STT | Tên Lớp | Stereotype | Phụ thuộc chính | Nhóm phương thức đại diện |
| :-: | :--- | :---: | :--- | :--- |
| 1 | `AuthController` | `«Controller»` | AuthService | `login()`; `sendRegisterOtp()`; `register()`; `forgotPassword()` |
| 2 | `AuthService` | `«Service»` | PrismaService, JwtService, OtpService, MailService | `login()`; `sendRegisterOtp()`; `register()`; `forgotPassword()` |
| 3 | `OtpService` | `«Service»` | Map<String, OtpRecord> | `generateOtp()`; `verifyAndConsumeOtp()`; `getCooldownRemainingSeconds()` |
| 4 | `MailService` | `«Service»` | Transporter | `sendRegisterOtpEmail()`; `sendResetPasswordOtpEmail()` |
| 5 | `JwtAuthGuard` | `«Guard»` | JwtService, PrismaService | `canActivate()` |
| 6 | `RolesGuard` | `«Guard»` | Reflector | `canActivate()` |
| 7 | `StudentsController` | `«Controller»` | StudentsService | `findAll()`; `create()`; `update()`; `remove()` |
| 8 | `StudentsService` | `«Service»` | PrismaService | `findAll()`; `create()`; `update()`; `remove()` |
| 9 | `UploadsController` | `«Controller»` | PrismaService | `uploadKyc()`; `uploadReceipt()`; `uploadDepositReceipt()`; `getKycFile()` |
| 10 | `CrmController` | `«Controller»` | CrmService | `getUsers()`; `lockUser()`; `getPendingTutors()`; `reviewTutorChangeRequest()` |
| 11 | `CrmService` | `«Service»` | PrismaService, KarmaService, AuditLogService | `getUsers()`; `lockUser()`; `reviewTutor()`; `updateTutorProfile()` |
| 12 | `MatchingController` | `«Controller»` | MatchingService | `getAllRequests()`; `publishRequest()`; `suggestTutors()`; `proposeTutor()` |
| 13 | `TutorRequestsController` | `«Controller»` | MatchingService | `create()`; `approveProposedTutor()`; `proposeTrialSchedule()`; `applyRequest()` |
| 14 | `MatchingService` | `«Service»` | PrismaService, KarmaService, AuditLogService | `suggestTutors()`; `publishRequest()`; `tutorAcceptAndDeposit()`; `proposeTrialSchedule()` |
| 15 | `ClassesController` | `«Controller»` | ClassesService | `getClasses()`; `getClassDetail()`; `setSchedules()`; `generateMonthlySessions()` |
| 16 | `ClassesService` | `«Service»` | PrismaService, CrmService | `getClasses()`; `getClassDetail()`; `setSchedules()`; `generateMonthlySessions()` |
| 17 | `SessionController` | `«Controller»` | SessionService | `getSessions()`; `recordAttendance()`; `confirmSession()`; `disputeSession()` |
| 18 | `SessionService` | `«Service»` | PrismaService, KarmaService, AuditLogService | `getSessionsByClass()`; `recordAttendance()`; `parentConfirmSession()`; `parentDisputeSession()` |
| 19 | `LeaveController` | `«Controller»` | LeaveService | `findAllLeaves()`; `requestTutorLeave()`; `rejectTutorLeave()`; `requestStudentLeave()` |
| 20 | `LeaveService` | `«Service»` | PrismaService, KarmaService | `findAllLeaves()`; `requestTutorLeave()`; `rejectTutorLeave()`; `requestStudentLeave()` |
| 21 | `SlaCronService` | `«Scheduler»` | SessionService, FinanceService | `handleHourlySlaJobs()` |
| 22 | `FinanceController` | `«Controller»` | FinanceService | `getClassMonthlyStatement()`; `requestWarrantyClaim()`; `tutorConfirmCloseClass()`; `resolveWarrantyRequest()` |
| 23 | `FinanceService` | `«Service»` | PrismaService, KarmaService, AuditLogService | `getClassMonthlyStatement()`; `requestWarrantyClaim()`; `tutorConfirmCloseClass()`; `resolveWarrantyRequest()` |
| 24 | `KarmaController` | `«Controller»` | KarmaService | `getMyKarma()`; `getTutorKarma()` |
| 25 | `KarmaService` | `«Service»` | PrismaService | `adjustKarma()`; `getKarmaHistory()` |
| 26 | `NotificationsController` | `«Controller»` | NotificationsService | `getMyNotifications()`; `markAsRead()`; `markAllAsRead()` |
| 27 | `NotificationsService` | `«Service»` | PrismaService | `getMyNotifications()`; `markAsRead()`; `markAllAsRead()`; `createSafe()` |
| 28 | `AuditLogController` | `«Controller»` | AuditLogService | `findRecent()` |
| 29 | `AuditLogService` | `«Service»` | PrismaService | `log()`; `findRecent()` |
| 30 | `PrismaService` | `«Repository»` | PrismaClient | `onModuleInit()`; `onModuleDestroy()`; `$transaction()` |

---

## PHẦN 4: DANH MỤC 24 LỚP THỰC THỂ NGHIỆP VỤ (PRISMA DOMAIN ENTITIES)

| STT | Tên Lớp Thực thể | Bảng CSDL | Số thuộc tính | Phương thức nghiệp vụ chính |
| :-: | :--- | :--- | :-: | :--- |
| 1 | `User` | `users` | 12 | `login()`; `changePassword()`; `lockAccount()`; `unlockAccount()` |
| 2 | `Parent` | `parents` | 9 | `updateProfile()`; `getStats()`; `getMyClasses()` |
| 3 | `Student` | `students` | 17 | `create()`; `update()`; `softDelete()` |
| 4 | `Tutor` | `tutors` | 19 | `updateProfile()`; `submitKycForReview()`; `reviewKyc()`; `recalculateRating()` |
| 5 | `TutorProfileChangeRequest` | `tutor_profile_change_requests` | 11 | `createDraft()`; `submitForReview()`; `withdraw()`; `review()` |
| 6 | `TutorSubject` | `tutor_subjects` | 7 | `addSubject()`; `removeSubject()` |
| 7 | `TutorSchedule` | `tutor_schedules` | 9 | `replaceSchedules()`; `checkConflict()` |
| 8 | `TutorRequest` | `tutor_requests` | 45 | `publish()`; `proposeTutor()`; `submitDeposit()`; `confirmDeposit()`; `evaluateTrial()`; `rematch()` |
| 9 | `ClassApplication` | `class_applications` | 10 | `apply()`; `reject()` |
| 10 | `Class` | `classes` | 13 | `openOfficialClass()`; `setSchedules()`; `generateMonthlySessions()`; `closeClass()` |
| 11 | `ClassSchedule` | `class_schedules` | 9 | `replaceActiveSlots()`; `softDeactivate()` |
| 12 | `Session` | `sessions` | 14 | `recordAttendance()`; `parentConfirm()`; `parentDispute()`; `resolveDispute()`; `autoConfirmAfter48h()` |
| 13 | `TutorLeave` | `tutor_leaves` | 12 | `requestLeave()`; `approveByParent()`; `rejectByParent()` |
| 14 | `StudentLeave` | `student_leaves` | 12 | `requestLeave()`; `approveByTutor()`; `rejectByTutor()` |
| 15 | `TutorBankAccount` | `tutor_bank_accounts` | 10 | `addAccount()`; `softDelete()`; `decryptAccountNumber()` |
| 16 | `Transaction` | `transactions` | 8 | `recordDepositHeld()`; `confirmBrokerageFee()`; `recordForfeit()`; `recordRefund()` |
| 17 | `Notification` | `notifications` | 8 | `createSafe()`; `markAsRead()`; `markAllAsRead()` |
| 18 | `AuditLog` | `audit_logs` | 9 | `log()`; `findRecent()` |
| 19 | `Review` | `reviews` | 12 | `createOrUpdate()`; `toggleVisibility()`; `toggleFeatured()`; `respondByAdmin()` |
| 20 | `RefundSlip` | `refund_slips` | 20 | `createSlip()`; `confirmTransfer()`; `confirmReceivedByTutor()`; `reportDispute()`; `autoCompleteAfter72h()` |
| 21 | `TrialAssignment` | `trial_assignments` | 15 | `recordOutcome()`; `calcPassRate()` |
| 22 | `WarrantyClaim` | `warranty_claims` | 12 | `submitWarrantyOrClose()`; `confirmByTutor()`; `withdrawByParent()`; `resolveByAdmin()` |
| 23 | `KarmaLog` | `karma_logs` | 7 | `adjustKarma()`; `getHistory()` |
| 24 | `SystemSetting` | `system_settings` | 3 | `getDepositBankConfig()`; `updateDepositBankConfig()` |