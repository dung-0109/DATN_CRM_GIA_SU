# 📑 BÁO CÁO THIẾT KẾ: TẬP HỢP BIỂU ĐỒ HOẠT ĐỘNG (ACTIVITY DIAGRAMS)
## HỆ THỐNG CRM QUẢN LÝ VÀ ĐIỀU PHỐI GIA SƯ (TUTORING CRM SYSTEM)

> **Căn cứ tài liệu:**
> - [BieuDoVaDacTaChiTietUseCase_3Cong.md](BieuDoVaDacTaChiTietUseCase_3Cong.md) (Đặc tả chi tiết Use Cases con nguyên tử qua 15 phân hệ)
> - [BieuDoSequence_CRMGiaSu.md](BieuDoSequence_CRMGiaSu.md) (Tập hợp Biểu đồ tuần tự phân tầng 4 lớp)
> - [PhanTichVaBieuDoLop_ClassDiagram.md](PhanTichVaBieuDoLop_ClassDiagram.md) (Biểu đồ lớp BCE và Domain Entities)
>
> **Chuẩn mô hình hóa:** UML 2.5 Activity Diagram với kỹ thuật phân làn nghiệp vụ (**Swimlanes / Partitions**) thể hiện sự phối hợp đa tác nhân xuyên suốt giữa Phụ huynh, Gia sư, Đội ngũ Quản trị/Tư vấn Admin và Hệ thống máy chủ tự động.

---

# MỤC LỤC TỔNG THỂ

- [PHẦN 1: TỔNG QUAN PHƯƠNG PHÁP MÔ HÌNH HÓA BIỂU ĐỒ HOẠT ĐỘNG (UML ACTIVITY DIAGRAM)](#phần-1-tổng-quan-phương-pháp-mô-hình-hóa-biểu-đồ-hoạt-động-uml-activity-diagram)
  - [1.1. Mục đích và Ý nghĩa](#11-mục-đích-và-ý-nghĩa)
  - [1.2. Ký hiệu quy chuẩn UML 2.5 sử dụng](#12-ký-hiệu-quy-chuẩn-uml-25-sử-dụng)
  - [1.3. Bảng phân định làn trách nhiệm (Swimlanes / Partitions)](#13-bảng-phân-định-làn-trách-nhiệm-swimlanes--partitions)
- [PHẦN 2: BẢNG MA TRẬN ĐỐI CHIẾU CÁC QUY TRÌNH HOẠT ĐỘNG VÀ USE CASES](#phần-2-bảng-ma-trận-đối-chiếu-các-quy-trình-hoạt-động-và-use-cases)
- [PHẦN 3: CHI TIẾT 11 BIỂU ĐỒ HOẠT ĐỘNG NGHIỆP VỤ CỐT LÕI](#phần-3-chi-tiết-11-biểu-đồ-hoạt-động-nghiệp-vụ-cốt-lõi)
  - [3.1. NHÓM QUY TRÌNH XÁC THỰC, ĐĂNG KÝ & ĐĂNG NHẬP 3 PHÂN HỆ](#31-nhóm-quy-trình-xác-thực-đăng-ký--đăng-nhập-3-phân-hệ)
    - [ACT-AUTH-01: Quy trình Đăng ký Tài khoản từ Landing Page (Tùy chọn Phụ huynh / Gia sư)](#act-auth-01-quy-trình-đăng-ký-tài-khoản-từ-landing-page-tùy-chọn-phụ-huynh--gia-sư)
    - [ACT-AUTH-02: Quy trình Đăng nhập Hệ thống chung & Tự động Phân quyền Điều hướng (Phụ huynh & Gia sư)](#act-auth-02-quy-trình-đăng-nhập-hệ-thống-chung--tự-động-phân-quyền-điều-hướng-phụ-huynh--gia-sư)
    - [ACT-AUTH-03: Quy trình Đăng nhập Phân hệ Quản trị Admin Bảo mật Riêng biệt (Đường dẫn /admin)](#act-auth-03-quy-trình-đăng-nhập-phân-hệ-quản-trị-admin-bảo-mật-riêng-biệt-đường-dẫn-admin)
  - [3.2. NHÓM QUY TRÌNH VẬN HÀNH DỊCH VỤ GIA SƯ VÀ CRM NỘI BỘ](#32-nhóm-quy-trình-vận-hành-dịch-vụ-gia-sư-và-crm-nội-bộ)
    - [ACT-01: Quy trình Hoàn thiện Hồ sơ & Thẩm định KYC Gia sư](#act-01-quy-trình-hoàn-thiện-hồ-sơ--thẩm-định-kyc-gia-sư)
    - [ACT-02: Quy trình Phụ huynh Tạo yêu cầu Tìm gia sư & Tư vấn Nhu cầu](#act-02-quy-trình-phụ-huynh-tạo-yêu-cầu-tìm-gia-sư--tư-vấn-nhu-cầu)
    - [ACT-03: Quy trình Phân tích Điều phối & Ghép lớp thông minh (Smart Matching Engine)](#act-03-quy-trình-phân-tích-điều-phối--ghép-lớp-thông-minh-smart-matching-engine)
    - [ACT-04: Quy trình Ứng tuyển & Ký quỹ Đặt cọc Giữ lớp qua VietQR](#act-04-quy-trình-ứng-tuyển--ký-quỹ-đặt-cọc-giữ-lớp-qua-vietqr)
    - [ACT-05: Quy trình Dạy thử (Trial Class) & Đánh giá Nghiệm thu Dạy thử](#act-05-quy-trình-dạy-thử-trial-class--đánh-giá-nghiệm-thu-dạy-thử)
    - [ACT-06: Quy trình Kích hoạt Lớp chính thức, Điểm danh & Báo dời lịch / Học bù](#act-06-quy-trình-kích-hoạt-lớp-chính-thức-điểm-danh--báo-dời-lịch--học-bù)
    - [ACT-07: Quy trình Quyết toán Hoàn cọc & Xử lý Khiếu nại Cọc](#act-07-quy-trình-quyết-toán-hoàn-cọc--xử-lý-khiếu-nại-cọc)
    - [ACT-08: Quy trình Đổi gia sư Miễn phí & Bảo hành Lớp học 30 ngày](#act-08-quy-trình-đổi-gia-sư-miễn-phí--bảo-hành-lớp-học-30-ngày)
- [PHẦN 4: TỔNG KẾT VÀ TÍNH TOÀN VẸN KIẾN TRÚC](#phần-4-tổng-kết-và-tính-toàn-vẹn-kiến-trúc)

---

# PHẦN 1: TỔNG QUAN PHƯƠNG PHÁP MÔ HÌNH HÓA BIỂU ĐỒ HOẠT ĐỘNG (UML ACTIVITY DIAGRAM)

## 1.1. Mục đích và Ý nghĩa
Biểu đồ Hoạt động (Activity Diagram) trong tài liệu này được sử dụng để:
1. **Mô tả động thái luồng nghiệp vụ (Business Workflow):** Khắc họa rõ ràng chuỗi các hành động kế tiếp nhau, luồng dữ liệu, điều kiện rẽ nhánh và các bước xử lý song song trong hệ thống CRM Gia Sư.
2. **Minh định ranh giới trách nhiệm (Separation of Concerns):** Sử dụng các **Làn hoạt động (Swimlanes / Partitions)** để phân định cụ thể hành động nào do ai thực hiện: Phụ huynh, Gia sư, Nhân viên Điều phối/Admin, hay Hệ thống nền tảng tự động xử lý.
3. **Làm rõ kiến trúc phân quyền 3 Cổng:** Đặc biệt thể hiện cách thức phân tách đăng ký/đăng nhập giữa Người dùng đại chúng (Phụ huynh, Gia sư) từ trang Landing Page và Nhân viên nội bộ (Admin) tại đường dẫn bảo mật độc lập `/admin`.

## 1.2. Ký hiệu quy chuẩn UML 2.5 sử dụng
- **Initial Node (Nút khởi đầu):** Hình tròn đặc, biểu thị điểm bắt đầu của quy trình.
- **Activity / Action Node (Nút hành động):** Hình chữ nhật bo tròn, thể hiện một tác vụ nghiệp vụ nguyên tử được thực thi.
- **Decision Node & Merge Node (Nút quyết định & Hợp nhất):** Hình thoi, đánh dấu điểm rẽ nhánh có điều kiện canh giữ (`[guard condition]`) hoặc điểm hội tụ của các luồng rẽ nhánh.
- **Fork Node & Join Node (Nút phân nhánh & Đồng bộ song song):** Thanh ngang đậm, biểu thị sự bắt đầu hoặc kết thúc của các hành động diễn ra song song độc lập.
- **Swimlane / Partition (Làn trách nhiệm):** Cột/Khu vực nhóm các hành động theo từng Tác nhân đảm trách.
- **Activity Final Node (Nút kết thúc hoạt động):** Hình tròn đặc bên trong vòng tròn bao ngoài, biểu thị kết thúc thành công hoặc hủy bỏ quy trình.

## 1.3. Bảng phân định làn trách nhiệm (Swimlanes / Partitions)

| Tên Làn (Swimlane) | Tác nhân đại diện | Trách nhiệm chính trong hệ thống CRM |
| :--- | :--- | :--- |
| **Phụ huynh (Parent)** | Người dùng có nhu cầu tìm gia sư | Xem Landing Page, đăng ký tài khoản phụ huynh, đăng nhập, quản lý hồ sơ con, tạo yêu cầu tìm gia sư, nghiệm thu dạy thử, theo dõi lớp học. |
| **Gia sư (Tutor)** | Người ứng tuyển nhận lớp dạy kèm | Xem Landing Page, đăng ký làm gia sư, đăng nhập, nộp minh chứng KYC CCCD/bằng cấp, đăng ký môn dạy & ca rảnh, ứng tuyển nhận lớp, nộp cọc giữ lớp, dạy thử, điểm danh. |
| **Admin / Nhân sự Quản trị** | Quản trị viên, CSKH, Kế toán | Truy cập cổng riêng `/admin`, đăng nhập bằng tài khoản nội bộ có thẩm quyền, thẩm định hồ sơ KYC, vận hành Smart Matching ghép lớp, xử lý hoàn cọc. |
| **Hệ thống (CRM Core Platform)** | Máy chủ Backend, Engine & Database | Xử lý mã hóa mật khẩu, kiểm tra phân quyền RBAC, kiểm tra trạng thái khóa tài khoản, tự động điều hướng cổng làm việc theo vai trò, sinh mã VietQR. |

---

# PHẦN 2: BẢNG MA TRẬN ĐỐI CHIẾU CÁC QUY TRÌNH HOẠT ĐỘNG VÀ USE CASES

| Mã Biểu đồ | Tên Quy trình Hoạt động | Danh mục Use Cases liên quan trực tiếp | Các Tác nhân tham gia (Swimlanes) |
| :---: | :--- | :--- | :--- |
| **ACT-AUTH-01** | Quy trình Đăng ký Tài khoản từ Landing Page (Tùy chọn Phụ huynh / Gia sư) | `UC-COM-01`, `UC-CLI-01`, `UC-TUT-01` | Người dùng (Landing Page), Hệ thống CRM |
| **ACT-AUTH-02** | Quy trình Đăng nhập Hệ thống chung & Tự động Phân quyền (Phụ huynh & Gia sư) | `UC-COM-02`, `UC-CLI-01`, `UC-TUT-01` | Người dùng, Hệ thống CRM Backend |
| **ACT-AUTH-03** | Quy trình Đăng nhập Phân hệ Quản trị Admin Bảo mật Riêng biệt (`/admin`) | `UC-COM-03`, `UC-ADM-01..18` | Quản trị viên / Nhân sự nội bộ, Hệ thống CRM |
| **ACT-01** | Quy trình Hoàn thiện Hồ sơ & Thẩm định KYC Gia sư | `UC-TUT-01..05`, `UC-ADM-06..10` | Gia sư, Hệ thống CRM, Admin |
| **ACT-02** | Quy trình Phụ huynh Tạo yêu cầu Tìm gia sư & Tư vấn Nhu cầu | `UC-CLI-01..08`, `UC-ADM-11` | Phụ huynh, Hệ thống CRM, Tư vấn viên Sales |
| **ACT-03** | Quy trình Phân tích Điều phối & Ghép lớp thông minh (Smart Matching) | `UC-ADM-11..12`, `UC-TUT-06..07` | Admin Điều phối, Smart Engine, Gia sư |
| **ACT-04** | Quy trình Ứng tuyển & Ký quỹ Đặt cọc Giữ lớp qua VietQR | `UC-TUT-08..10`, `UC-TUT-13` | Gia sư, Hệ thống Escrow, Cổng Ngân hàng VietQR |
| **ACT-05** | Quy trình Dạy thử (Trial Class) & Đánh giá Nghiệm thu Dạy thử | `UC-CLI-09..11`, `UC-TUT-10`, `UC-ADM-13` | Gia sư, Phụ huynh, Hệ thống CRM |
| **ACT-06** | Quy trình Kích hoạt Lớp chính thức, Điểm danh & Báo dời lịch / Học bù | `UC-CLI-13..15`, `UC-TUT-11..12`, `UC-ADM-14..15` | Gia sư, Phụ huynh, Hệ thống CRM |
| **ACT-07** | Quy trình Quyết toán Hoàn cọc & Xử lý Khiếu nại Cọc | `UC-TUT-13..14`, `UC-ADM-13`, `UC-ADM-16` | Gia sư, Kế toán/Admin, Ngân hàng |
| **ACT-08** | Quy trình Đổi gia sư Miễn phí & Bảo hành Lớp học 30 ngày | `UC-CLI-12`, `UC-ADM-11..13` | Phụ huynh, Nhân viên CSKH/Admin, Hệ thống |

---

# PHẦN 3: CHI TIẾT 11 BIỂU ĐỒ HOẠT ĐỘNG NGHIỆP VỤ CỐT LÕI

---

## 3.1. NHÓM QUY TRÌNH XÁC THỰC, ĐĂNG KÝ & ĐĂNG NHẬP 3 PHÂN HỆ

### ACT-AUTH-01: Quy trình Đăng ký Tài khoản từ Landing Page (Tùy chọn Phụ huynh / Gia sư)

#### 1. Mục tiêu và Phạm vi
Mô tả quy trình người dùng tiếp cận hệ thống từ trang giới thiệu (Landing Page), tìm hiểu về các tiện ích tìm gia sư cho phụ huynh hoặc cơ hội việc làm dạy kèm cho gia sư, sau đó tiến hành đăng ký tài khoản với tùy chọn vai trò rõ ràng: **Đăng ký Phụ huynh** hoặc **Đăng ký làm Gia sư**.

#### 2. Sơ đồ Hoạt động (Activity Diagram with Swimlanes)

```mermaid
flowchart TD
    subgraph USER ["👤 NGƯỜI DÙNG (TỪ LANDING PAGE)"]
        R1([● Bắt đầu]) --> R2[Truy cập Trang chủ Landing Page giới thiệu dịch vụ]
        R2 --> R3[Tìm hiểu tiện ích: Tìm gia sư uy tín hoặc Đăng ký dạy kèm]
        R3 --> R4[Bấm nút 'Đăng Ký Tài Khoản' trên Header hoặc Hero Section]
        R4 --> R5[Hệ thống chuyển đến màn hình Đăng ký /register]
        R5 --> R6{Chọn vai trò đăng ký?}
        R6 -- Tùy chọn 1: Làm Phụ huynh --> R7A[Chọn '👨‍👩‍👧 Phụ huynh tìm gia sư' (Role = PARENT)]
        R6 -- Tùy chọn 2: Làm Gia sư --> R7B[Chọn '👨‍🏫 Gia sư nhận lớp' (Role = TUTOR)]
        R7A --> R8[Nhập Họ tên, Số điện thoại & Mật khẩu khởi tạo]
        R7B --> R8
        R8 --> R9[Bấm nút 'Tạo Tài Khoản']
        R9 --> SR1
        SR6A --> R10A([◉ Chuyển thẳng vào Cổng Phụ huynh /client])
        SR6B --> R10B([◉ Chuyển vào Cổng Gia sư /tutor/profile để hoàn thiện KYC])
    end

    subgraph SYSTEM ["⚙️ HỆ THỐNG CRM BACKEND"]
        SR1[Tiếp nhận yêu cầu Đăng ký] --> SR2{Kiểm tra tính hợp lệ dữ liệu?}
        SR2 -- Thiếu thông tin / Pass < 6 ký tự --> SR3A[Báo lỗi: Mật khẩu tối thiểu 6 ký tự]
        SR3A --> R8
        SR2 -- Hợp lệ --> SR3B{Số điện thoại đã tồn tại trong DB?}
        SR3B -- Đã tồn tại --> SR4A[Báo lỗi: Số điện thoại đã được đăng ký!]
        SR4A --> R8
        SR3B -- Chưa tồn tại --> SR4B[Băm bảo mật mật khẩu: bcrypt.hash]
        SR4B --> SR5[Tạo bản ghi User mới với Role tương ứng]
        SR5 --> SR5A{Vai trò tạo mới?}
        SR5A -- Role == PARENT --> SR5B[Tạo bản ghi ParentProfile rỗng]
        SR5B --> SR6A[Tạo phiên đăng nhập JWT & Điều hướng vào Cổng Phụ huynh]
        SR5A -- Role == TUTOR --> SR5C[Tạo bản ghi TutorProfile trạng thái DRAFT]
        SR5C --> SR6B[Tạo phiên đăng nhập JWT & Điều hướng vào Cổng Gia sư làm KYC]
    end
```

#### 3. Diễn giải chi tiết các bước xử lý
1. **Khởi đầu từ Landing Page:** Khách hàng đọc thông tin dịch vụ, giải pháp ghép gia sư chất lượng và cơ chế bảo hành 30 ngày cho phụ huynh, cũng như thu nhập hấp dẫn và hoàn cọc minh bạch cho gia sư.
2. **Chọn vai trò đăng ký:** Tại trang `/register`, hệ thống cung cấp 2 tùy chọn trực quan:
   - *Phụ huynh tìm gia sư:* Dành cho phụ huynh có con cần gia sư dạy kèm.
   - *Gia sư nhận lớp:* Dành cho sinh viên, giáo viên muốn tìm lớp dạy thêm.
3. **Tạo tài khoản & Phân nhánh điều hướng:** Sau khi kiểm tra số điện thoại chưa từng đăng ký, hệ thống lưu mật khẩu băm, tạo phiên làm việc JWT và tự động đưa người dùng vào đúng phân hệ chức năng tương ứng mà không cần phải đăng nhập lại.

---

### ACT-AUTH-02: Quy trình Đăng nhập Hệ thống chung & Tự động Phân quyền Điều hướng (Phụ huynh & Gia sư)

#### 1. Mục tiêu và Phạm vi
Mô tả quy trình đăng nhập chung cho cả Phụ huynh và Gia sư tại cùng một cổng đăng nhập duy nhất (`/login`). Người dùng không cần phải chọn trước vai trò; hệ thống sẽ tự động xác thực và phân quyền điều hướng người dùng vào đúng Cổng phân hệ tương ứng theo dữ liệu tài khoản.

#### 2. Sơ đồ Hoạt động (Activity Diagram with Swimlanes)

```mermaid
flowchart TD
    subgraph USER ["👤 NGƯỜI DÙNG (PHỤ HUYNH / GIA SƯ)"]
        L1([● Bắt đầu]) --> L2[Truy cập Landing Page hoặc gõ đường dẫn /login]
        L2 --> L3[Mở giao diện Đăng nhập chung của Hệ thống]
        L3 --> L4[Nhập Số điện thoại và Mật khẩu tài khoản]
        L4 --> L5[Bấm nút 'Đăng Nhập']
        L5 --> SL1
        SL5A --> L6A([◉ Đăng nhập thành công: Vào Cổng Phụ huynh /client])
        SL5B --> L6B([◉ Đăng nhập thành công: Vào Cổng Gia sư /tutor])
        SL3B --> L7[Hiển thị thông báo: Sai tài khoản hoặc mật khẩu]
        L7 --> L4
        SL4B --> L8([◉ Thông báo: Tài khoản đang bị Khóa - Liên hệ Hotline])
    end

    subgraph SYSTEM ["⚙️ HỆ THỐNG PHÂN QUYỀN CRM"]
        SL1[Tiếp nhận thông tin đăng nhập] --> SL2[Truy vấn bảng Users theo Số điện thoại]
        SL2 --> SL3{Tìm thấy User & Khớp mật khẩu Hash?}
        SL3 -- Không khớp / Không tìm thấy --> SL3B
        SL3 -- Khớp mật khẩu --> SL4{Kiểm tra trạng thái tài khoản isActive?}
        SL4 -- isActive == false hoặc BANNED --> SL4B[Từ chối cấp quyền & Báo lý do khóa tài khoản]
        SL4 -- isActive == true --> SL5{Đọc thuộc tính vai trò User.role?}
        SL5 -- role == PARENT --> SL5A[Cấp JWT Token Client & Điều hướng thẳng vào /client]
        SL5 -- role == TUTOR --> SL5B[Cấp JWT Token Tutor & Điều hướng thẳng vào /tutor]
    end
```

#### 3. Diễn giải chi tiết các bước xử lý
1. **Một cổng đăng nhập duy nhất:** Phụ huynh và Gia sư không cần băn khoăn chọn cổng; chỉ cần nhập số điện thoại và mật khẩu tại `/login`.
2. **Kiểm tra khóa tài khoản (BR-ADM-01):** Nếu tài khoản đã bị Admin khóa trước đó (do vi phạm nội quy hoặc gian lận), hệ thống lập tức từ chối đăng nhập và hiển thị thông điệp cảnh báo.
3. **Tự động phân quyền điều hướng (Auto Role-based Routing):** Hệ thống đọc trường `role` trong cơ sở dữ liệu:
   - Nếu là `PARENT` ➔ chuyển ngay vào **Tổng quan học tập Cổng Phụ huynh** (`/client`).
   - Nếu là `TUTOR` ➔ chuyển ngay vào **Tổng quan giảng dạy Cổng Gia sư** (`/tutor`).

---

### ACT-AUTH-03: Quy trình Đăng nhập Phân hệ Quản trị Admin Bảo mật Riêng biệt (Đường dẫn /admin)

#### 1. Mục tiêu và Phạm vi
Mô tả quy trình đăng nhập dành riêng cho đội ngũ nhân sự nội bộ của Trung tâm (Quản trị viên Admin, Tư vấn viên Sales, Học vụ Academic, Kế toán Accountant) tại đường dẫn bảo mật riêng biệt `/admin`. Hệ thống thực hiện kiểm soát quyền hạn nghiêm ngặt (Strict RBAC) nhằm ngăn chặn tuyệt đối người dùng thông thường truy cập trái phép vào dữ liệu vận hành.

#### 2. Sơ đồ Hoạt động (Activity Diagram with Swimlanes)

```mermaid
flowchart TD
    subgraph ADMIN_USER ["🛡️ NHÂN SỰ NỘI BỘ TRUNG TÂM"]
        ADL1([● Bắt đầu]) --> ADL2[Truy cập đường dẫn quản trị riêng biệt: /admin]
        ADL2 --> ADL3[Màn hình Đăng nhập Cổng Quản Trị Hệ Thống Sneat CRM]
        ADL3 --> ADL4[Nhập Tài khoản Quản trị / SĐT & Mật khẩu đặc quyền]
        ADL4 --> ADL5[Bấm 'Đăng Nhập Quản Trị']
        ADL5 --> SAD1
        SAD5 --> ADL6([◉ Đăng nhập thành công: Mở Bảng Điều Hành Sneat CRM Admin])
        SAD3B --> ADL7[Thông báo: Thông tin đăng nhập quản trị không đúng]
        ADL7 --> ADL4
        SAD4B --> ADL8([⛔ BỊ TỪ CHỐI 403: Không có quyền truy cập Phân hệ Quản trị])
    end

    subgraph SECURITY ["🔒 HỆ THỐNG KIỂM SOÁT BẢO MẬT ADMIN (RBAC GATEWAY)"]
        SAD1[Tiếp nhận thông tin tại Gateway /admin] --> SAD2[Truy vấn bảng Users trong cơ sở dữ liệu]
        SAD2 --> SAD3{Tài khoản tồn tại & Mật khẩu khớp?}
        SAD3 -- Sai thông tin --> SAD3B
        SAD3 -- Chính xác --> SAD4{Kiểm tra Vai trò Người dùng Role?}
        SAD4 -- Role là PARENT hoặc TUTOR --> SAD4B[Chặn ngay lập tức: Ghi log cảnh báo truy cập trái phép]
        SAD4 -- Role thuộc ADMIN, SALES, ACADEMIC, ACCOUNTANT --> SAD5[Cấp Quyền Phiên Làm Việc Quản Trị Viên & Khởi tạo Menu 6 Phân Hệ]
    end
```

#### 3. Diễn giải chi tiết các bước xử lý
1. **Tách biệt đường dẫn:** Cổng Quản trị không nằm chung với khách hàng, mà chạy tại route chuyên biệt `/admin`.
2. **Cơ chế tường lửa phân quyền (RBAC Protection):** Nếu một tài khoản Phụ huynh hoặc Gia sư cố tình gõ đường dẫn `/admin` để đăng nhập, hệ thống sẽ kiểm tra vai trò và ngay lập tức từ chối quyền truy cập (mã lỗi 403 Forbidden), bảo vệ an toàn 100% cho dữ liệu khách hàng, tài chính và đánh giá nội bộ.
3. **Phân quyền tính năng theo chuyên môn:** Sau khi đăng nhập hợp lệ, hệ thống mở giao diện Quản trị viên tương ứng với các phân hệ được giao (Quản lý người dùng, Duyệt hồ sơ KYC, Điều phối ghép lớp, Quản lý lớp học, Quản lý đánh giá và Báo cáo thống kê).

---

## 3.2. NHÓM QUY TRÌNH VẬN HÀNH DỊCH VỤ GIA SƯ VÀ CRM NỘI BỘ

---

### ACT-01: Quy trình Hoàn thiện Hồ sơ & Thẩm định KYC Gia sư

#### 1. Mục tiêu và Phạm vi
Mô tả tiến trình gia sư sau khi đã có tài khoản tiến hành hoàn thiện 5 thành phần hồ sơ năng lực (Thông tin cá nhân, Ảnh 2 mặt CCCD, Thẻ sinh viên/Bằng cấp, Danh mục môn dạy, Lịch rảnh trong tuần và Tài khoản ngân hàng), gửi hồ sơ cho Ban Quản trị thẩm định để được cấp quyền nhận lớp.

#### 2. Sơ đồ Hoạt động (Activity Diagram with Swimlanes)

```mermaid
flowchart TD
    subgraph TUTOR ["👨‍🏫 GIA SƯ (TUTOR)"]
        A1([● Đã đăng nhập Cổng Gia sư]) --> A3[Điền thông tin cá nhân & Số CCCD]
        A3 --> A4[Tải ảnh CCCD Mặt trước, Mặt sau & Thẻ SV/Bằng cấp]
        A4 --> A5[Đăng ký danh mục Môn dạy & Khối lớp đảm nhiệm]
        A5 --> A6[Đăng ký Lịch rảnh trong tuần]
        A6 --> A7[Thêm Tài khoản Ngân hàng nhận tiền hoàn cọc]
        A7 --> A8[Gửi Hồ sơ thẩm định KYC]
        A13[Nhận thông báo Yêu cầu bổ sung hồ sơ] --> A14[Đăng nhập & Cập nhật lại các giấy tờ còn thiếu]
        A14 --> A8
        A17[Nhận thông báo Duyệt thành công] --> A18([◉ Kích hoạt tài khoản: Sẵn sàng nhận lớp])
        A19[Nhận thông báo Từ chối hồ sơ] --> A20([◉ Hồ sơ bị khóa/từ chối])
    end

    subgraph SYSTEM ["⚙️ HỆ THỐNG CRM"]
        A8 --> S1[Kiểm tra tính hợp lệ dữ liệu & Định dạng ảnh]
        S1 --> S2[Cập nhật trạng thái: PENDING_REVIEW]
        S2 --> S3[Gửi thông báo có hồ sơ mới tới Ban Quản trị Admin]
        S4[Admin gửi kết quả] --> S5{Phân loại kết quả?}
        S5 -- APPROVED --> S6[Chuyển trạng thái: APPROVED / ACTIVE]
        S6 --> S7[Tự động thêm vào Pool Gia sư phục vụ Smart Matching]
        S7 --> S8[Gửi thông báo chào mừng gia sư]
        S8 --> A17
        S5 -- NEED_UPDATE --> S9[Chuyển trạng thái: NEED_UPDATE]
        S9 --> S10[Gửi thông báo kèm lý do yêu cầu bổ sung]
        S10 --> A13
        S5 -- REJECTED --> S11[Chuyển trạng thái: REJECTED]
        S11 --> S12[Gửi thông báo lý do từ chối hồ sơ]
        S12 --> A19
    end

    subgraph ADMIN ["🛡️ QUẢN TRỊ VIÊN (ADMIN)"]
        S3 --> AD1[Mở danh sách Duyệt hồ sơ Gia sư trong Admin CRM]
        AD1 --> AD2[Xem chi tiết hồ sơ 360 độ & Phóng to ảnh CCCD/Bằng cấp]
        AD2 --> AD3{Đánh giá hồ sơ?}
        AD3 -- Hợp lệ chuẩn mực --> AD4[Nhấn nút Phê duyệt hồ sơ]
        AD4 --> S4
        AD3 -- Thiếu/Mờ giấy tờ --> AD5[Nhập lý do chi tiết & Nhấn Yêu cầu bổ sung]
        AD5 --> S4
        AD3 -- Giả mạo/Vi phạm --> AD6[Nhập lý do từ chối & Nhấn Từ chối hồ sơ]
        AD6 --> S4
    end
```

---

### ACT-02: Quy trình Phụ huynh Tạo yêu cầu Tìm gia sư & Tư vấn Nhu cầu

#### 1. Mục tiêu và Phạm vi
Mô tả quy trình phụ huynh khởi tạo yêu cầu tìm gia sư dạy kèm tại nhà hoặc online: từ việc chọn hồ sơ con, thiết lập mục tiêu học tập, yêu cầu về gia sư (giới tính, nghề nghiệp, trường đào tạo), định mức học phí, đến giai đoạn tiếp nhận tư vấn từ Trung tâm.

#### 2. Sơ đồ Hoạt động (Activity Diagram with Swimlanes)

```mermaid
flowchart TD
    subgraph PARENT ["👤 PHỤ HUYNH (PARENT)"]
        B1([● Bắt đầu]) --> B2[Đăng nhập Cổng Phụ huynh]
        B2 --> B3{Đã có hồ sơ con chưa?}
        B3 -- Chưa có --> B4[Thêm hồ sơ con: Tên, Lớp, Học lực, Tính cách]
        B4 --> B5[Chọn con cần tìm gia sư]
        B3 -- Đã có --> B5
        B5 --> B6[Chọn Môn học & Mục tiêu học tập]
        B6 --> B7[Thiết lập Lịch học mong muốn: Thứ, Giờ & Số buổi/tuần]
        B7 --> B8[Thiết lập Tiêu chí gia sư: Sinh viên/Giáo viên, Giới tính, Trường]
        B8 --> B9[Xác nhận Mức thù lao buổi dạy & Địa chỉ học tại nhà]
        B9 --> B10[Gửi Yêu cầu Tìm Gia Sư]
        B13[Xem danh sách Gia sư phù hợp được Trung tâm đề xuất] --> B14([◉ Chuyển sang Quy trình Ghép lớp])
    end

    subgraph SYSTEM ["⚙️ HỆ THỐNG CRM"]
        B10 --> SB1[Xác thực thông tin yêu cầu tìm gia sư]
        SB1 --> SB2[Lưu bản ghi TutorRequest: Trạng thái PENDING]
        SB2 --> SB3[Gửi thông báo Realtime có Yêu cầu mới tới Phân hệ Điều phối]
        SB4[Nhận đề xuất gia sư từ Admin] --> SB5[Cập nhật trạng thái: PROPOSED]
        SB5 --> SB6[Bắn thông báo & SMS thông báo cho Phụ huynh có hồ sơ gia sư]
        SB6 --> B13
    end

    subgraph ADMIN ["💼 BỘ PHẬN ĐIỀU PHỐI / SALES ADMIN"]
        SB3 --> AB1[Nhận cảnh báo Yêu cầu tìm gia sư mới]
        AB1 --> AB2[Kiểm tra địa bàn khu vực, mức học phí và điều kiện học sinh]
        AB2 --> AB3{Cần gọi điện tư vấn thêm?}
        AB3 -- Có --> AB4[Liên hệ phụ huynh trao đổi kỹ đặc điểm con]
        AB4 --> AB5[Cập nhật bổ sung ghi chú vào yêu cầu]
        AB5 --> AB6[Kích hoạt bộ lọc Smart Matching]
        AB3 -- Đủ thông tin --> AB6
        AB6 --> SB4
    end
```

---

### ACT-03: Quy trình Phân tích Điều phối & Ghép lớp thông minh (Smart Matching Engine)

#### 1. Mục tiêu và Phạm vi
Mô tả quy trình cốt lõi của Trung tâm trong việc tìm kiếm, phân tích và đề xuất gia sư phù hợp nhất cho từng yêu cầu lớp. Quy trình kết hợp giữa **Thuật toán Matching tự động (Smart Matching Engine)** chấm điểm đa tiêu chí và **Sự phê duyệt của Admin Điều phối** nhằm đảm bảo độ chuẩn xác 100%.

#### 2. Sơ đồ Hoạt động (Activity Diagram with Swimlanes)

```mermaid
flowchart TD
    subgraph ADMIN ["🛡️ ADMIN ĐIỀU PHỐI"]
        C1([● Bắt đầu]) --> C2[Mở danh sách Yêu cầu cần ghép lớp trong Điều phối ghép lớp]
        C2 --> C3[Bấm '🔍 Ghép Lớp' tại yêu cầu lớp học cụ thể]
        C3 --> SM1
        SM6 --> C4[Xem danh sách ứng viên gia sư xếp hạng theo Match Score]
        C4 --> C5[Kiểm tra chi tiết Profile, Kinh nghiệm & Đánh giá sao gia sư]
        C5 --> C6{Chọn gia sư đề xuất?}
        C6 -- Đồng ý chọn --> C7[Bấm 'Đề Xuất Gia Sư Này' cho lớp]
        C7 --> SM7
        C6 -- Không có gia sư vừa ý --> C8[Chuyển trạng thái yêu cầu sang 'Bảng Tin Lớp Công Khai']
        C8 --> SM10
    end

    subgraph ENGINE ["🧠 SMART MATCHING ENGINE (HỆ THỐNG)"]
        SM1[Truy vấn Pool Gia sư đã duyệt: approvalStatus = APPROVED] --> SM2[Bộ lọc cứng 1: Trùng khớp Môn dạy & Khối lớp phụ trách]
        SM2 --> SM3[Bộ lọc cứng 2: Trùng khớp ít nhất 1 Khung giờ rảnh với Lịch học]
        SM3 --> SM4[Bộ lọc mềm: Tính điểm tương đồng Địa bàn & Tiêu chí giới tính/trường]
        SM4 --> SM5[Cộng điểm Uy tín Karma Score & Đánh giá sao từ các lớp trước]
        SM5 --> SM6[Trả về danh sách sắp xếp giảm dần theo Matching Score %]
        SM7[Tạo bản ghi Đề cử lớp học: Class status = DEPOSIT] --> SM8[Mở khóa thông báo lớp riêng cho Gia sư được chọn]
        SM8 --> SM9[Bắn thông báo đẩy Push Notification & SMS cho Gia sư]
        SM9 --> T1
        SM10[Cập nhật trạng thái lớp: PUBLIC_OPEN] --> SM11[Hiển thị lớp lên Bảng Tin Lớp Tuyển Toàn Quốc]
        SM11 --> T2
    end

    subgraph TUTOR ["👨‍🏫 GIA SƯ (TUTOR)"]
        T1[Gia sư nhận thông báo Được Chỉ Định Lớp Phù Hợp 95%+] --> T3[Xem chi tiết yêu cầu, mức lương, lịch dạy]
        T2[Gia sư lướt Bảng tin lớp tuyển công khai] --> T3
        T3 --> T4([◉ Tiến hành Nộp cọc ứng tuyển - ACT-04])
    end
```

---

### ACT-04: Quy trình Ứng tuyển & Ký quỹ Đặt cọc Giữ lớp qua VietQR

#### 1. Mục tiêu và Phạm vi
Mô tả quy trình gia sư nộp tiền ký quỹ cam kết (30% - 40% tháng đầu) thông qua mã thanh toán chuyển khoản **VietQR động** có chứa mã nhúng lớp tự động. Hệ thống xử lý ký quỹ qua cơ chế ví Escrow để đảm bảo tính khách quan và bảo vệ quyền lợi 100% cho gia sư.

#### 2. Sơ đồ Hoạt động (Activity Diagram with Swimlanes)

```mermaid
flowchart TD
    subgraph TUTOR ["👨‍🏫 GIA SƯ (TUTOR)"]
        D1([● Bắt đầu]) --> D2[Xem thông tin lớp: Mức học phí & Số tiền cọc cam kết]
        D2 --> D3[Bấm 'Nộp Cọc Nhận Lớp']
        D3 --> SD1
        SD3 --> D4[Hệ thống hiển thị Mã VietQR động kèm cú pháp chuyển khoản]
        D4 --> D5[Mở App Ngân hàng bất kỳ & Quét mã VietQR thanh toán]
        D5 --> BANK1
        SD8 --> D6[Màn hình tự động cập nhật: ĐÃ ĐẶT CỌC THÀNH CÔNG]
        D6 --> D7[Mở khóa Thông tin mật: Họ tên, SĐT Phụ huynh & Địa chỉ chính xác]
        D7 --> D8([◉ Chuẩn bị liên hệ Phụ huynh hẹn lịch Dạy thử - ACT-05])
    end

    subgraph SYSTEM ["⚙️ HỆ THỐNG QUẢN LÝ KÝ QUỸ (ESCROW ENGINE)"]
        SD1[Kiểm tra điều kiện: Gia sư đã KYC & Lớp chưa ai giữ cọc] --> SD2[Tạo bản ghi Giao dịch Cọc: Transaction Type = DEPOSIT, Status = PENDING]
        SD2 --> SD3[Sinh VietQR động tích hợp Số tài khoản, Số tiền & Nội dung chuẩn]
        BANK2 --> SD4[Webhook Ngân hàng thông báo Tiền cọc đã vào tài khoản Trung tâm]
        SD4 --> SD5[Khớp mã tham chiếu giao dịch với Transaction ID]
        SD5 --> SD6[Cập nhật trạng thái giao dịch: SUCCESS]
        SD6 --> SD7[Cập nhật trạng thái lớp: ASSIGNED / TRIAL_READY]
        SD7 --> SD8[Gửi thông báo Realtime Socket cho màn hình Gia sư]
        SD8 --> SD9[Gửi thông báo cho Phụ huynh: Đã điều phối xong gia sư cam kết]
    end

    subgraph BANK ["🏦 CỔNG NGÂN HÀNG / VIETQR NAPAS247"]
        BANK1[Gia sư xác nhận chuyển khoản trên App Banking] --> BANK2[Hệ thống ngân hàng hạch toán thành công tiền vào tài khoản Escrow]
    end
```

---

### ACT-05: Quy trình Dạy thử (Trial Class) & Đánh giá Nghiệm thu Dạy thử

#### 1. Mục tiêu và Phạm vi
Mô tả toàn bộ tiến trình 1-2 buổi dạy thử đánh giá năng lực thực tế của gia sư và mức độ tiếp thu của học sinh. Sau buổi dạy thử, phụ huynh tiến hành nghiệm thu, đưa ra quyết định đồng ý học chính thức hoặc từ chối đổi gia sư.

#### 2. Sơ đồ Hoạt động (Activity Diagram with Swimlanes)

```mermaid
flowchart TD
    subgraph TUTOR ["👨‍🏫 GIA SƯ (TUTOR)"]
        E1([● Bắt đầu]) --> E2[Liên hệ Phụ huynh qua điện thoại chốt giờ Dạy thử]
        E2 --> E3[Đến nhà học sinh hoặc Online tiến hành Buổi Dạy Thử]
        E3 --> E4[Gia sư mở App: Ghi nhận Nhật ký Dạy thử & Đánh giá trình độ học sinh]
        E4 --> SE1
        SE6 --> E5[Xem thông báo kết quả nghiệm thu từ Phụ huynh]
        E5 --> E6{Phụ huynh quyết định?}
        E6 -- ĐỒNG Ý HỌC TIẾP --> E7([◉ Kích hoạt Lớp Học Chính Thức - ACT-06])
        E6 -- TỪ CHỐI --> E8([◉ Chuyển sang Quy trình Hoàn Cọc - ACT-07])
    end

    subgraph SYSTEM ["⚙️ HỆ THỐNG CRM"]
        SE1[Lưu nhật ký buổi dạy thử vào Sổ Lớp Học] --> SE2[Chuyển trạng thái lớp: TRIAL_COMPLETED]
        SE2 --> SE3[Tự động kích hoạt Form Đánh giá Nghiệm thu trên Cổng Phụ huynh]
        SE3 --> P1
        P3 --> SE4[Tiếp nhận Đánh giá nghiệm thu của Phụ huynh]
        SE4 --> SE5{Kết quả Phụ huynh chọn?}
        SE5 -- Đồng ý học chính thức --> SE6A[Chuyển trạng thái lớp: ACTIVE]
        SE6A --> SE6B[Cố định Lịch học tuần & Lập sổ điểm danh chính thức]
        SE6B --> SE6
        SE5 -- Không hài lòng / Đổi gia sư --> SE7A[Chuyển trạng thái lớp: CANCELLED / RE-MATCHING]
        SE7A --> SE7B[Tự động tạo Phiếu đề xuất Hoàn cọc 100% cho Gia sư]
        SE7B --> SE6
    end

    subgraph PARENT ["👤 PHỤ HUYNH (PARENT)"]
        P1[Nhận thông báo: Buổi dạy thử đã hoàn thành, mời đánh giá] --> P2[Mở Cổng Phụ huynh vào mục 'Đánh Giá Dạy Thử']
        P2 --> P3[Chấm điểm sao, viết nhận xét & Chọn: ĐỒNG Ý CHÍNH THỨC hoặc KHÔNG HỢP]
    end
```

---

### ACT-06: Quy trình Kích hoạt Lớp chính thức, Điểm danh & Báo dời lịch / Học bù

#### 1. Mục tiêu và Phạm vi
Mô tả vòng đời vận hành của lớp học chính thức: Gia sư thực hiện giảng dạy theo lịch cố định, ghi nhận điểm danh và nhật ký từng buổi. Quy trình xử lý ngoại lệ khi một trong hai bên bận đột xuất cần gửi đơn báo nghỉ có phép và xếp lịch học bù.

#### 2. Sơ đồ Hoạt động (Activity Diagram with Swimlanes)

```mermaid
flowchart TD
    subgraph TUTOR ["👨‍🏫 GIA SƯ (TUTOR)"]
        F1([● Bắt đầu chu kỳ học]) --> F2{Đến lịch học cố định?}
        F2 -- Tiến hành dạy bình thường --> F3[Thực hiện buổi dạy kèm theo thời khóa biểu]
        F3 --> F4[Mở Sổ Nhật Ký Buổi Học: Bấm 'Điểm Danh' & Ghi nội dung bài học]
        F4 --> SF1
        F2 -- Bận đột xuất có lý do --> F5[Bấm 'Xin Dời Lịch Dạy']
        F5 --> F6[Chọn buổi cần dời, nhập lý do & đề xuất ngày/giờ học bù]
        F6 --> SF4
        SF6 --> F7[Nhận thông báo: Phụ huynh đã duyệt đơn dời lịch]
        F7 --> F8[Dạy vào ca học bù đã hẹn]
        F8 --> F4
    end

    subgraph SYSTEM ["⚙️ HỆ THỐNG CRM"]
        SF1[Ghi nhận buổi học: Status = ATTENDED] --> SF2[Bắn thông báo đến App Phụ huynh để xác nhận]
        SF2 --> P_ATT1
        P_ATT2 --> SF3[Cập nhật trạng thái buổi: CONFIRMED]
        SF3 --> SF3A[Cộng dồn thù lao buổi dạy vào Báo cáo đối soát]
        SF3A --> F9([◉ Hoàn thành buổi học])
        SF4[Tiếp nhận đơn dời lịch: Status = PENDING] --> SF5[Gửi thông báo duyệt đơn tới Phụ huynh]
        SF5 --> P_RES1
        P_RES3 --> SF6[Cập nhật thời khóa biểu buổi học sang Ngày học bù mới]
    end

    subgraph PARENT ["👤 PHỤ HUYNH (PARENT)"]
        P_ATT1[Xem thông báo xác nhận buổi học & Nhật ký bài học] --> P_ATT2[Bấm 'Xác Nhận Buổi Học' & Đánh giá mức độ hiểu bài]
        P_RES1[Xem đơn xin dời lịch kèm ngày học bù đề xuất] --> P_RES2{Phụ huynh đồng ý ca bù?}
        P_RES2 -- Đồng ý --> P_RES3[Bấm 'Duyệt Dời Lịch & Học Bù']
        P_RES2 -- Không đồng ý ngày đó --> P_RES4[Nhắn tin/Gọi điện thỏa thuận lại khung giờ phù hợp]
    end
```

---

### ACT-07: Quy trình Quyết toán Hoàn cọc & Xử lý Khiếu nại Cọc

#### 1. Mục tiêu và Phạm vi
Mô tả quy trình bảo vệ quyền lợi tài chính minh bạch cho gia sư: Tự động phát hành phiếu hoàn cọc khi lớp học thử không thành công hoặc khi phụ huynh giảm số buổi dạy; kế toán chuyển khoản hoàn tiền và quy trình giải quyết khiếu nại (dispute) nếu có sai lệch.

#### 2. Sơ đồ Hoạt động (Activity Diagram with Swimlanes)

```mermaid
flowchart TD
    subgraph SYSTEM ["⚙️ HỆ THỐNG CRM"]
        G1([● Sự kiện phát sinh]) --> G2{Lý do hoàn cọc?}
        G2 -- Dạy thử không hợp / Phụ huynh hủy lớp --> G3[Tự động tạo Phiếu Hoàn Cọc 100%]
        G2 -- Phụ huynh giảm số buổi học/tuần --> G4[Tự động tính chênh lệch & Tạo Phiếu Hoàn Phần Bù]
        G3 --> G5[Gán trạng thái Phiếu: PENDING_TRANSFER]
        G4 --> G5
        G5 --> G6[Gửi cảnh báo Phiếu hoàn cọc cần chuyển khoản tới Kế toán Admin]
        G6 --> AD_ACC1
        AD_ACC3 --> G7[Cập nhật phiếu: TRANSFERRED & Lưu Mã tham chiếu ngân hàng]
        G7 --> G8[Gửi thông báo & Bill chuyển tiền cho Gia sư kiểm tra]
        G8 --> T_REF1
        T_DISP --> G9[Chuyển trạng thái phiếu: DISPUTED kèm biên bản khiếu nại]
        G9 --> AD_DISP1
        AD_DISP3 --> G10[Cập nhật trạng thái phiếu: RESOLVED_SUCCESS]
        G10 --> G11([◉ Hoàn tất quyết toán cọc])
    end

    subgraph ADMIN ["💵 KẾ TOÁN / ADMIN TRUNG TÂM"]
        AD_ACC1[Mở mục 'Phiếu Hoàn Cọc' trong Điều phối ghép lớp] --> AD_ACC2[Kiểm tra STK, Ngân hàng thụ hưởng & Số tiền hoàn của gia sư]
        AD_ACC2 --> AD_ACC2A[Thực hiện lệnh chuyển khoản qua Internet Banking]
        AD_ACC2A --> AD_ACC3[Nhập Mã giao dịch ngân hàng & Bấm 'Xác Nhận Đã Chuyển']
        AD_DISP1[Xem khiếu nại của gia sư: Chưa nhận được tiền / Sai số tiền] --> AD_DISP2[Đối soát sao kê ngân hàng & Tra cứu điện chuyển tiền]
        AD_DISP2 --> AD_DISP3[Xử lý chuyển bổ sung hoặc gửi tra soát ngân hàng chính thức]
    end

    subgraph TUTOR ["👨‍🏫 GIA SƯ (TUTOR)"]
        T_REF1[Nhận thông báo: Trung tâm đã chuyển tiền hoàn cọc] --> T_REF2[Kiểm tra tài khoản ngân hàng cá nhân]
        T_REF2 --> T_REF3{Đã nhận đủ tiền?}
        T_REF3 -- Đã nhận đủ tiền --> T_REF4[Bấm 'Đã Nhận Tiền Thành Công' / Đánh giá hài lòng]
        T_REF4 --> G11
        T_REF3 -- Chưa nhận được tiền / Lỗi STK --> T_DISP[Bấm 'Khiếu Nại Hoàn Cọc' & Nhập phản ánh]
    end
```

---

### ACT-08: Quy trình Đổi gia sư Miễn phí & Bảo hành Lớp học 30 ngày

#### 1. Mục tiêu và Phạm vi
Mô tả chính sách bảo hành cao cấp nhất dành cho Phụ huynh: Trong vòng 30 ngày kể từ khi lớp học chính thức bắt đầu, nếu gia sư có việc bận không dạy tiếp được hoặc học sinh không tiến bộ, phụ huynh có quyền yêu cầu đổi gia sư mới hoàn toàn miễn phí mà không mất thêm bất kỳ chi phí phát sinh nào.

#### 2. Sơ đồ Hoạt động (Activity Diagram with Swimlanes)

```mermaid
flowchart TD
    subgraph PARENT ["👤 PHỤ HUYNH (PARENT)"]
        H1([● Bắt đầu]) --> H2[Lớp học đang diễn ra trong thời hạn bảo hành 30 ngày]
        H2 --> H3[Học sinh tiếp thu chậm hoặc Gia sư xin nghỉ đột ngột]
        H3 --> H4[Phụ huynh mở Cổng Phụ huynh: Bấm 'Yêu Cầu Đổi Gia Sư Miễn Phí']
        H4 --> H5[Chọn lý do đổi gia sư & Cập nhật lại yêu cầu bổ sung nếu có]
        H5 --> SH1
        SH6 --> H6[Xem danh sách Gia sư mới do Trung tâm tuyển chọn đề xuất]
        H6 --> H7[Duyệt gia sư mới & Hẹn lịch dạy thử miễn phí lại từ đầu]
        H7 --> H8([◉ Tiếp tục chu trình học tập bình thường])
    end

    subgraph SYSTEM ["⚙️ HỆ THỐNG CRM"]
        SH1[Kiểm tra ngày kích hoạt lớp: Thời gian <= 30 ngày] --> SH2[Xác thực điều kiện: Bảo hành hợp lệ 100%]
        SH2 --> SH3[Đóng lớp học với gia sư cũ: Status = WARRANTY_REPLACED]
        SH3 --> SH4[Tự động tạo Yêu cầu ghép lớp mới với độ ưu tiên cao: PRIORITY = HIGH]
        SH4 --> SH5[Kích hoạt bộ lọc Smart Matching tìm ứng viên thay thế ngay lập tức]
        SH5 --> SH6
    end

    subgraph ADMIN ["🛡️ BỘ PHẬN HỌC VỤ & CSKH (ADMIN)"]
        SH4 --> AD_WAR1[Nhận thông báo Yêu cầu đổi gia sư bảo hành ưu tiên]
        AD_WAR1 --> AD_WAR2[Gọi điện phụ huynh lắng nghe tâm tư và kỳ vọng chi tiết]
        AD_WAR2 --> AD_WAR3[Ưu tiên tuyển chọn Gia sư xuất sắc Top Karma khớp lớp ngay trong 24h]
    end
```

---

# PHẦN 4: TỔNG KẾT VÀ TÍNH TOÀN VẸN KIẾN TRÚC

Tập hợp **11 Biểu đồ Hoạt động (Activity Diagrams)** trên đây đã bao quát toàn diện mọi luồng nghiệp vụ, luồng xác thực đa phân hệ, điều kiện rẽ nhánh và sự phối hợp giữa các bên trong Hệ thống CRM Quản lý & Điều phối Gia sư:

1. **Minh bạch hóa phân hệ Đăng ký & Đăng nhập:**
   - Người dùng công chúng (Phụ huynh, Gia sư) tiếp cận dịch vụ từ Landing Page, đăng ký theo nhu cầu thực tế và đăng nhập chung một cổng với cơ chế tự động phân quyền điều hướng thông minh.
   - Nhân sự quản trị nội bộ được phân tách hoàn toàn tại cổng bảo mật riêng biệt `/admin`, bảo vệ toàn diện dữ liệu khách hàng và quy trình tài chính.
2. **Khép kín vòng đời dữ liệu dịch vụ:**
   - Kết nối liền mạch: Đăng ký/Đăng nhập ➔ Thẩm định KYC ➔ Tạo yêu cầu ➔ Ghép lớp thông minh ➔ Ký quỹ VietQR ➔ Dạy thử nghiệm thu ➔ Lớp chính thức & Điểm danh ➔ Quyết toán hoàn cọc ➔ Bảo hành 30 ngày đổi gia sư.
3. **Đồng bộ chuẩn mực Đồ án tốt nghiệp 2026:**
   - Kết hợp chặt chẽ với Báo cáo Đặc tả Use Case 10 thành phần, Báo cáo Biểu đồ Tuần tự 4 lớp và Báo cáo Biểu đồ Lớp BCE, tạo thành bộ hồ sơ thiết kế công nghệ phần mềm hoàn chỉnh, logic và chuyên nghiệp nhất.
