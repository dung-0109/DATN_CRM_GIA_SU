# 🎓 Hệ Thống CRM Trung Tâm Gia Sư & Client / Tutor Portal

> **Hệ thống Quản lý Quan hệ Khách hàng (CRM) kết hợp Đa Cổng thông tin (Client Portal - Tutor Portal - Admin CRM)** kết nối **Phụ huynh (`PARENT`)** – **Gia sư (`TUTOR`)** do **Quản trị viên (`ADMIN`)** điều phối.  
> **Mô hình dòng tiền chốt:** Trung tâm **chỉ thu phí môi giới 1 lần từ tiền cọc nhận lớp** (`40% × học phí/buổi × số buổi/tuần × 4 tuần`). Học phí tháng do Phụ huynh thanh toán **trực tiếp cho Gia sư**; hệ thống cung cấp **Bảng đối soát số buổi & học phí tháng** minh bạch cho cả 2 bên.

---

## 📌 Kiến Trúc & Dịch Vụ

* 🌐 **Frontend Web App (React 19 + Vite 8 + Tailwind CSS):** [http://localhost:5173](http://localhost:5173)
* ⚙️ **Backend API Server (NestJS 11 + Prisma 5 + PostgreSQL):** [http://localhost:3000](http://localhost:3000)
* 🗄️ **Database:** PostgreSQL (`localhost:5432/tutor_crm`) với 18 chỉ mục `@@index`, enum hóa trạng thái, `TrialAssignment`, `WarrantyClaim`, `KarmaLog`, `AuditLog`, `Notification`.
* 👥 **3 vai trò thống nhất toàn hệ thống:** `ADMIN` | `PARENT` | `TUTOR`.

---

## 🌟 4 Điểm Đột Phá (USP) Nổi Bật

1. **Explainable Smart Matching (Thang 100 có giải thích):** Chấm điểm đa tiêu chí minh bạch theo 5 nhóm (Môn & Khối lớp 30đ • Lịch rảnh & Xung đột lịch 20đ • Khu vực/Online 20đ • Giới tính/Loại GS/Bằng cấp 15đ • Rating/Karma/Tỉ lệ đậu dạy thử 15đ) kèm thanh tiến độ và cảnh báo xung đột trực quan.
2. **Dynamic Karma & Reliability Engine (`KarmaLog`):** Tự động cộng/trừ điểm uy tín (`+5` đậu thử, `+2` đánh giá 5★, `-5` báo nghỉ muộn <24h, `-10` từ chối sau khi PH duyệt / thua tranh chấp, `-15` trượt thử lỗi GS); ≥110 gắn huy hiệu **Gia sư Uy tín**, <40 **tạm khóa quyền nhận lớp mới**.
3. **Escrow VietQR + Cron SLA 48h/72h + Bảng đối soát học phí tháng:** Mã VietQR động cho hoàn cọc (`HOANCOC-<shortId>`), Cron `@nestjs/schedule` chạy mỗi giờ (tự xác nhận buổi `ATTENDED` quá 48h & tự hoàn tất phiếu hoàn cọc quá 72h), và bảng đối soát `CONFIRMED × đơn giá` đồng bộ 2 chiều cho Phụ huynh & Gia sư.
4. **Class Health Early-Warning Dashboard (Xanh / Vàng / Đỏ):** Cảnh báo sớm lớp nguy cơ cao (`DISPUTED`, rating TB 3 buổi ≤ 3★, có yêu cầu bảo hành 30 ngày) và lớp cần chăm sóc (≥2 đơn nghỉ/14 ngày, >10 ngày chưa điểm danh) ngay trên trang Tổng quan Admin.

---

## 🔐 Bảo Mật & Chất Lượng Kỹ Thuật Đã Hoàn Thiện

* Chặn leo thang đặc quyền `ADMIN` khi đăng ký (`@IsIn([PARENT, TUTOR])`).
* OTP ngẫu nhiên 6 số (`crypto.randomInt`, lưu SHA-256, hạn 5 phút, tối đa 5 lần thử sai, dùng 1 lần).
* Bắt buộc `JWT_SECRET` ≥ 16 ký tự từ `.env` (không còn fallback cứng), giới hạn CORS theo `FRONTEND_URL`, Rate Limit (`@nestjs/throttler`: 5 req/phút cho `/auth/login`, `/register`, `/reset-password`).
* Kiểm tra ownership chống IDOR trên mọi API theo `classId`/`sessionId`/`uploads/kyc`.
* Mã hóa **AES-256-GCM** cho số tài khoản ngân hàng và che (mask) CCCD/STK trên mọi API danh sách.
* Upload ảnh KYC & biên lai qua **Multer local storage** (`backend/uploads/`), kiểm tra MIME + dung lượng ≤ 5MB + **magic bytes thực tế** + chống path traversal + tải ảnh KYC có JWT (`SecureImage`).
* Khóa **Concurrency / Race Condition** bằng atomic conditional `updateMany` trong `prisma.$transaction`.
* `class-validator` DTO cho 100% endpoint `POST`/`PUT`, `AllExceptionsFilter` chuẩn hóa lỗi, phân trang Server-side (`?page=&limit=`), bộ kiểm thử tự động Jest đầy đủ cho bảo mật, concurrency và nghiệp vụ lõi.

---

## 🔄 Luồng Nghiệp Vụ Cốt Lõi

`Client gửi yêu cầu` → `Admin xem Explainable Smart Matching & đề xuất GS` → `Client duyệt` → `Gia sư nộp cọc (ẩn SĐT trước cọc, mở khóa sau cọc)` → `Chốt lịch dạy thử & dạy thử` → `Đánh giá`:
* **Đạt:** Tạo lớp `TEACHING`, sinh lịch & buổi học cố định (+5 Karma, lưu `TrialAssignment`); nếu giảm số buổi/tuần → tự sinh phiếu hoàn cọc chênh lệch.
* **Không đạt:** Admin phân xử (`FAILED_NO_FAULT`: hoàn 100% cọc | `FAILED_TUTOR_FAULT`: giữ cọc & -15 Karma) → ghép lại.
* **Hủy yêu cầu / Ghép lại sau khi đã cọc:** Tự động sinh `RefundSlip` hoàn 100% cọc cho gia sư.
* **Đang học:** Gia sư điểm danh → Phụ huynh xác nhận (hoặc Cron 48h) → Cập nhật **Bảng đối soát học phí tháng** (2 bên tự thanh toán trực tiếp).

---

## 🚀 Khởi Chạy & Đồng Bộ Cơ Sở Dữ Liệu

```bash
# 1. Sao chép file môi trường và điền DATABASE_URL, JWT_SECRET (>= 16 ký tự)
cp crm-gia-su/backend/.env.example crm-gia-su/backend/.env
cp crm-gia-su/frontend/.env.example crm-gia-su/frontend/.env

# 2. Cài đặt dependencies (khi cài mới)
npm --prefix crm-gia-su/backend install --legacy-peer-deps
npm --prefix crm-gia-su/frontend install

# 3. Đồng bộ schema mới xuống PostgreSQL & nạp dữ liệu mẫu
npm --prefix crm-gia-su/backend exec prisma db push
npm --prefix crm-gia-su/backend run db:seed-demo

# 4. Chạy bộ kiểm thử tự động (54/54 tests)
npm --prefix crm-gia-su/backend test

# 5. Chạy ứng dụng
npm run dev
```

*(Tài khoản kiểm thử xem ở output của `npm run db:seed-demo` — không commit mật khẩu hay `.env` lên Git.)*

---

## 🎤 Kịch Bản Demo Bảo Vệ 7 Phút

1. **(1') Đăng nhập đa cổng:** Mở song song `/admin`, `/client`, `/tutor` nhờ `sessionStore`.
2. **(1'30) USP 1 — Explainable Smart Matching:** Tạo/chọn yêu cầu Toán 9 → mở gợi ý → chỉ rõ điểm **`/100`**, 5 thanh giải thích tiêu chí, cảnh báo trùng lịch & huy hiệu **Gia sư Uy tín**.
3. **(1'30) Bảo mật cọc & Mở khóa SĐT:** Ở cổng Gia sư cho thấy SĐT bị che trước cọc → nộp cọc → mở khóa liên hệ → hoàn tất dạy thử → chốt lớp chính thức.
4. **(1') USP 3 — Đối soát học phí tháng & VietQR hoàn cọc:** Mở bảng đối soát tháng ở cả `ParentAttendance` và `TutorTransactions` (khớp 100% số buổi × đơn giá); ở Admin mở modal chuyển khoản phiếu hoàn cọc thấy mã **VietQR động `HOANCOC-...`**.
5. **(1') USP 2 & USP 4 — Karma + Class Health + AuditLog + SLA:** Xem `TutorKarmaCard` trên hồ sơ gia sư, `ClassHealthWidget` (🔴/🟡/🟢) trên Tổng quan Admin, tab **Nhật ký & SLA** bấm quét SLA 48h/72h.
6. **(1') Bằng chứng chất lượng & bảo mật:** Chạy `npm test` (12/12 suites, 54/54 PASS) chứng minh chống leo thang `ADMIN`, chống OTP cứng `123456`, chống IDOR, chống bấm đúp, magic bytes upload và AES-256-GCM.
