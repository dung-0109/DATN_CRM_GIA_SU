# BỘ HỒ SƠ SƠ ĐỒ USE CASE 3 CẤP ĐỘ & ĐẶC TẢ CHI TIẾT TOÀN DIỆN HỆ THỐNG CRM GIA SƯ
## TỔ CHỨC THEO MÔ HÌNH: SƠ ĐỒ CẤP 0 → SƠ ĐỒ CẤP 1 → SƠ ĐỒ CẤP 2 → ĐẶC TẢ NGHIỆP VỤ CHI TIẾT NGAY DƯỚI SƠ ĐỒ CẤP 2

> **Dự án ĐATN:** Hệ Thống CRM Quản Lý và Điều Phối Gia Sư (`crm-gia-su` — NestJS / Prisma PostgreSQL & React Vite)  
> **Nguồn sự thật duy nhất:** Phân tích ngược 100% từ mã nguồn thực tế, hoàn toàn bằng ngôn ngữ nghiệp vụ, tuyệt đối không thêm tính năng ngoài mã nguồn.  
> **File tổng hợp draw.io (35 trang đen trắng học thuật):** [CRM_Use_Case_Tong_Hop_35_Trang.drawio](drawio/use_case/CRM_Use_Case_Tong_Hop_35_Trang.drawio)  
> **Quy chuẩn bố cục tài liệu:**  
> 1. **Cấp 0 (Tổng quát hệ thống):** 1 sơ đồ tổng quát (4 Tác nhân → 7 phân hệ nghiệp vụ dùng chung, không `«include»`/`«extend»`).  
> 2. **Cấp 1 (Phân hệ nghiệp vụ):** 7 sơ đồ phân rã từng phân hệ lớn (Tác nhân → các cụm chức năng/màn hình con; nghiêm cấm vẽ CRUD và `«include»`/`«extend»` vụn).  
> 3. **Cấp 2 (Chi tiết chức năng):** 27 sơ đồ chi tiết cho từng cụm chức năng (Tác nhân → từng thao tác lá: Xem, Tìm kiếm/Lọc, Thêm, Sửa, Xóa, Khóa, Duyệt, Từ chối... kèm đầy đủ `«include»` và `«extend»`).  
> 4. **Đặc tả nghiệp vụ chi tiết:** Được đặt **ngay dưới Sơ đồ Cấp 2 tương ứng** theo mẫu bảng thống nhất, tổng cộng **122 Use Case lá**.

---

# PHẦN 1: MÔ HÌNH 4 TÁC NHÂN CHÍNH (PRIMARY ACTORS)

| STT | Tác nhân (Actor) | Quan hệ kế thừa | Phạm vi truy cập | Vai trò & Trách nhiệm nghiệp vụ |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **Khách vãng lai** *(Guest)* | Tác nhân cơ sở | Trang công khai (`/`, `/login`, `/register`, `/forgot-password`) | Xem trang giới thiệu công khai (thống kê, gia sư nổi bật, đánh giá được ghim), tự đăng ký tài khoản Phụ huynh hoặc Gia sư kèm xác thực OTP email 6 chữ số (5 phút, chờ gửi lại 60 giây), đăng nhập cổng Người dùng và khôi phục mật khẩu qua OTP email. |
| **2** | **Phụ huynh** *(Parent)* | Kế thừa `Khách vãng lai` (`──▷`) | Cổng Phụ huynh (`/client/*`) | Quản lý hồ sơ gia đình và nhiều hồ sơ con (4–25 tuổi, xóa mềm có ràng buộc), tạo/lưu nháp/gửi yêu cầu tìm gia sư (chống trùng môn & lịch), duyệt hoặc từ chối gia sư đề xuất, thỏa thuận và đánh giá dạy thử, đề xuất lịch cố định 2 chiều, quản lý lớp học, sinh lịch tháng, xác nhận/chấm sao hoặc khiếu nại buổi học (SLA 48 giờ), báo nghỉ/duyệt nghỉ bù, đánh giá gia sư, gửi/rút yêu cầu đổi gia sư hoặc hủy lớp và xem bảng đối soát học phí tháng. |
| **3** | **Gia sư** *(Tutor)* | Kế thừa `Khách vãng lai` (`──▷`) | Cổng Gia sư (`/tutor/*`) | Quản lý hồ sơ năng lực, môn dạy, lịch rảnh, ảnh KYC và tối đa 3 tài khoản ngân hàng (áp dụng Maker-Checker sau khi đã duyệt KYC), theo dõi điểm và lịch sử tín nhiệm Karma [0–150], duyệt bảng tin và ứng tuyển lớp, quét VietQR nộp cọc 40% và tải biên lai, phản hồi lịch và nhận xét dạy thử, xác nhận mở lớp 2 chiều, điểm danh buổi dạy (30–360 phút, bổ sung tối đa 48 giờ), báo nghỉ/duyệt nghỉ học sinh, phản hồi đối chứng yêu cầu đổi/hủy lớp, xác nhận hoặc khiếu nại phiếu hoàn cọc (SLA 72 giờ) và xem đối soát thu nhập tháng. |
| **4** | **Quản trị viên** *(Admin)* | Độc lập *(không kế thừa Khách vãng lai)* | Cổng Quản trị CRM (`/admin/*`) | Đăng nhập cổng quản trị riêng biệt; quản lý tài khoản (tạo, sửa, khóa/mở khóa đồng bộ gia sư); thẩm định KYC 3 phân mục và đối chiếu Maker-Checker; kiểm duyệt & đăng/gỡ/từ chối yêu cầu tìm gia sư; chạy gợi ý Smart Matching 5 tiêu chí thang 100, đề xuất ghép và Rematch; đối soát biên lai cọc mở khóa liên hệ và phân xử dạy thử; quản lý hồ sơ lớp 360 độ, thiết lập TKB cố định, xử lý bảo hành đổi gia sư/đóng lớp/hòa giải; kiểm duyệt đánh giá và giải quyết khiếu nại ca dạy; quản lý báo cáo ký quỹ CSV, cấu hình tài khoản VietQR nhận cọc, xử lý & giải quyết khiếu nại phiếu hoàn cọc; giám sát KPI, phễu ghép lớp, sức khỏe lớp (Xanh/Vàng/Đỏ) và tra cứu Nhật ký kiểm toán (Audit Log). |

---

# PHẦN 2: SƠ ĐỒ USE CASE CẤP 0 — TỔNG QUÁT TOÀN HỆ THỐNG (SYSTEM LEVEL)

- **File draw.io Cấp 0:** [UC_Cap0_Tong_Quat_He_Thong.drawio](drawio/use_case/Cap_0_Tong_Quat/UC_Cap0_Tong_Quat_He_Thong.drawio)

```mermaid
flowchart LR
    act_guest["Khách vãng lai"]
    act_parent["Phụ huynh"]
    act_tutor["Gia sư"]
    act_admin["Quản trị viên"]
    subgraph SYS["HỆ THỐNG CRM QUẢN LÝ GIA SƯ"]
        uc_01(["Quản lý xác thực và tài khoản"])
        uc_02(["Quản lý hồ sơ người dùng và KYC"])
        uc_03(["Quản lý tuyển chọn, ghép lớp và dạy thử"])
        uc_04(["Quản lý lớp học, điểm danh và nghỉ bù"])
        uc_05(["Quản lý bảo hành lớp, đánh giá và khiếu nại"])
        uc_06(["Quản lý tài chính, ký quỹ và hoàn cọc"])
        uc_07(["Quản lý điều hành và nhật ký hệ thống"])
    end
    act_parent -.->|Kế thừa| act_guest
    act_tutor -.->|Kế thừa| act_guest
    act_guest --- uc_01
    act_parent --- uc_02
    act_tutor --- uc_02
    act_parent --- uc_03
    act_tutor --- uc_03
    act_parent --- uc_04
    act_tutor --- uc_04
    act_parent --- uc_05
    act_tutor --- uc_05
    act_parent --- uc_06
    act_tutor --- uc_06
    act_admin --- uc_01
    act_admin --- uc_02
    act_admin --- uc_03
    act_admin --- uc_04
    act_admin --- uc_05
    act_admin --- uc_06
    act_admin --- uc_07
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_guest,act_parent,act_tutor,act_admin actor;
    class uc_01,uc_02,uc_03,uc_04,uc_05,uc_06,uc_07 uc;
```

### Bảng tổng hợp 7 Phân hệ Nghiệp vụ trên Sơ đồ Tổng quát

| Mã | Phân hệ Nghiệp vụ | Tác nhân tham gia | Sơ đồ Cấp 1 (draw.io) | Số sơ đồ Cấp 2 | Số UC lá |
| :-: | :--- | :--- | :--- | :-: | :-: |
| **01** | Quản lý xác thực và tài khoản | Khách vãng lai (Phụ huynh, Gia sư kế thừa), Quản trị viên | [01_UC_Cap1_Xac_Thuc_Va_Tai_Khoan.drawio](drawio/use_case/Cap_1_Phan_He/01_UC_Cap1_Xac_Thuc_Va_Tai_Khoan.drawio) | 2 | 7 |
| **02** | Quản lý hồ sơ người dùng và KYC | Phụ huynh, Gia sư, Quản trị viên | [02_UC_Cap1_Ho_So_Nguoi_Dung_Va_KYC.drawio](drawio/use_case/Cap_1_Phan_He/02_UC_Cap1_Ho_So_Nguoi_Dung_Va_KYC.drawio) | 5 | 29 |
| **03** | Quản lý tuyển chọn, ghép lớp và dạy thử | Phụ huynh, Gia sư, Quản trị viên | [03_UC_Cap1_Tuyen_Chon_Ghep_Lop_Va_Day_Thu.drawio](drawio/use_case/Cap_1_Phan_He/03_UC_Cap1_Tuyen_Chon_Ghep_Lop_Va_Day_Thu.drawio) | 5 | 28 |
| **04** | Quản lý lớp học, điểm danh và nghỉ bù | Phụ huynh, Gia sư, Quản trị viên | [04_UC_Cap1_Lop_Hoc_Diem_Danh_Va_Nghi_Bu.drawio](drawio/use_case/Cap_1_Phan_He/04_UC_Cap1_Lop_Hoc_Diem_Danh_Va_Nghi_Bu.drawio) | 5 | 19 |
| **05** | Quản lý bảo hành lớp, đánh giá và khiếu nại | Phụ huynh, Gia sư, Quản trị viên | [05_UC_Cap1_Bao_Hanh_Danh_Gia_Va_Khieu_Nai.drawio](drawio/use_case/Cap_1_Phan_He/05_UC_Cap1_Bao_Hanh_Danh_Gia_Va_Khieu_Nai.drawio) | 5 | 21 |
| **06** | Quản lý tài chính, ký quỹ và hoàn cọc | Phụ huynh, Gia sư, Quản trị viên | [06_UC_Cap1_Tai_Chinh_Ky_Quy_Va_Hoan_Coc.drawio](drawio/use_case/Cap_1_Phan_He/06_UC_Cap1_Tai_Chinh_Ky_Quy_Va_Hoan_Coc.drawio) | 3 | 13 |
| **07** | Quản lý điều hành và nhật ký hệ thống | Quản trị viên | [07_UC_Cap1_Dieu_Hanh_Va_Nhat_Ky.drawio](drawio/use_case/Cap_1_Phan_He/07_UC_Cap1_Dieu_Hanh_Va_Nhat_Ky.drawio) | 2 | 5 |
| **Tổng** | **7 Phân hệ nghiệp vụ** | **4 Tác nhân** | **7 sơ đồ Cấp 1** | **27 sơ đồ Cấp 2** | **122 UC lá** |

---

# PHẦN 3: SƠ ĐỒ CẤP 1, SƠ ĐỒ CẤP 2 & ĐẶC TẢ CHI TIẾT TỪNG PHÂN HỆ

---

## 3.1. PHÂN HỆ 01: QUẢN LÝ XÁC THỰC VÀ TÀI KHOẢN

### 3.1.0. Sơ đồ Use Case Cấp 1: Phân hệ Quản lý xác thực và tài khoản

- **File draw.io Cấp 1:** [01_UC_Cap1_Xac_Thuc_Va_Tai_Khoan.drawio](drawio/use_case/Cap_1_Phan_He/01_UC_Cap1_Xac_Thuc_Va_Tai_Khoan.drawio) *(chỉ gồm các cụm chức năng con, không CRUD/`«include»`/`«extend»`)*

```mermaid
flowchart LR
    act_guest["Khách vãng lai"]
    act_parent["Phụ huynh"]
    act_tutor["Gia sư"]
    act_admin["Quản trị viên"]
    subgraph SYS["PHÂN HỆ 01: QUẢN LÝ XÁC THỰC VÀ TÀI KHOẢN"]
        uc1_1(["Xem trang giới thiệu công khai"])
        uc1_2(["Đăng ký, đăng nhập và khôi phục mật khẩu"])
        uc1_3(["Quản lý mật khẩu cá nhân và thông báo"])
    end
    act_parent -.->|Kế thừa| act_guest
    act_tutor -.->|Kế thừa| act_guest
    act_guest --- uc1_1
    act_guest --- uc1_2
    act_parent --- uc1_3
    act_tutor --- uc1_3
    act_admin --- uc1_2
    act_admin --- uc1_3
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_guest,act_parent,act_tutor,act_admin actor;
    class uc1_1,uc1_2,uc1_3 uc;
```

---

### 3.1.1. Chức năng Xem trang giới thiệu công khai (UC đơn mức Cấp 1) (`01.0`)

#### A. Vị trí trên sơ đồ

- Đây là Use Case đọc đơn nguyên tử, thể hiện trực tiếp trên Sơ đồ Cấp 1 [01_UC_Cap1_Xac_Thuc_Va_Tai_Khoan.drawio](drawio/use_case/Cap_1_Phan_He/01_UC_Cap1_Xac_Thuc_Va_Tai_Khoan.drawio) (không cần tách sơ đồ Cấp 2).

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-01.0.1: Xem trang giới thiệu công khai

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-01.0.1` |
| **Tên Use Case** | Xem trang giới thiệu công khai |
| **Mục tiêu** | Người dùng chưa đăng nhập truy cập trang chủ để xem giới thiệu dịch vụ, thống kê hoạt động công khai, các đánh giá tiêu biểu được ghim và danh sách gia sư nổi bật. |
| **Tác nhân chính** | Khách vãng lai (Phụ huynh, Gia sư kế thừa) |
| **Tiền điều kiện** | Thiết bị có kết nối mạng; không yêu cầu đăng nhập. |
| **Kích hoạt (Trigger)** | Khách vãng lai truy cập địa chỉ trang chủ hệ thống. |
| **Luồng chính (Basic Flow)** | 1. Khách vãng lai truy cập trang chủ của hệ thống.<br>2. Hệ thống hiển thị giao diện giới thiệu trung tâm và các khối thông tin tổng quan.<br>3. Khách vãng lai cuộn xem mục thống kê, gia sư tiêu biểu và đánh giá phụ huynh.<br>4. Hệ thống tải và hiển thị số liệu thống kê tổng quan, danh sách gia sư nổi bật và các đánh giá đã được Quản trị viên ghim công khai.<br>5. Khách vãng lai chọn nút Đăng ký hoặc Đăng nhập khi có nhu cầu sử dụng dịch vụ.<br>6. Hệ thống chuyển hướng sang màn hình Đăng ký hoặc Đăng nhập tương ứng. |
| **Luồng thay thế** | **2.1** *(Tại bước 2)*: Khách vãng lai đã có phiên đăng nhập trước đó → Hệ thống hiển thị nút đi nhanh vào cổng làm việc tương ứng với vai trò của tài khoản. |
| **Luồng ngoại lệ** | **4.1** *(Tại bước 4)*: Không tải được danh sách đánh giá hoặc gia sư nổi bật do sự cố kết nối → Hiển thị trạng thái trống an toàn và vẫn cho phép đăng nhập/đăng ký bình thường. |
| **Quy tắc áp dụng** | - Chỉ hiển thị các đánh giá ở trạng thái công khai và được ghim nổi bật.<br>- Tuyệt đối ẩn thông tin nhạy cảm (số điện thoại, địa chỉ chi tiết, tài khoản ngân hàng) ở chế độ công khai. |
| **Hậu điều kiện** | Hệ thống hiển thị đầy đủ thông tin công khai cùng các nút điều hướng tới Đăng ký và Đăng nhập. |

---

### 3.1.2. Chức năng Đăng ký, đăng nhập và khôi phục mật khẩu (`01.1`)

#### A. Sơ đồ Use Case Cấp 2: Đăng ký, đăng nhập và khôi phục mật khẩu

- **File draw.io Cấp 2:** [UC_Cap2_01_01_Dang_Ky_Dang_Nhap_Va_Khoi_Phuc.drawio](drawio/use_case/Cap_2_Chi_Tiet/01_Xac_Thuc_Va_Tai_Khoan/UC_Cap2_01_01_Dang_Ky_Dang_Nhap_Va_Khoi_Phuc.drawio)

```mermaid
flowchart LR
    act_guest["Khách vãng lai"]
    act_admin["Quản trị viên"]
    subgraph SYS["CẤP 2 (01.1): ĐĂNG KÝ, ĐĂNG NHẬP VÀ KHÔI PHỤC MẬT KHẨU"]
        uc_1(["UC-01.1.1: Đăng ký tài khoản Phụ huynh hoặc Gia sư"])
        uc_2(["UC-01.1.2: Đăng nhập cổng Người dùng"])
        uc_3(["UC-01.1.3: Khôi phục mật khẩu"])
        uc_4(["UC-01.1.4: Đăng nhập cổng Quản trị viên"])
        uc_5(["Gửi và xác thực OTP qua Email"])
    end
    uc_1 -.->|«include»| uc_5
    uc_3 -.->|«include»| uc_5
    act_guest --- uc_1
    act_guest --- uc_2
    act_guest --- uc_3
    act_admin --- uc_3
    act_admin --- uc_4
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_guest,act_admin actor;
    class uc_1,uc_2,uc_3,uc_4,uc_5 uc;
```

**Quan hệ phụ thuộc trên sơ đồ Cấp 2:**
- «include»: Đăng ký tài khoản Phụ huynh hoặc Gia sư → Gửi và xác thực OTP qua Email
- «include»: Khôi phục mật khẩu → Gửi và xác thực OTP qua Email

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-01.1.1: Đăng ký tài khoản Phụ huynh hoặc Gia sư

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-01.1.1` |
| **Tên Use Case** | Đăng ký tài khoản Phụ huynh hoặc Gia sư |
| **Mục tiêu** | Cho phép người dùng mới tự đăng ký tài khoản với vai trò Phụ huynh hoặc Gia sư kèm xác thực mã OTP gửi về email. |
| **Tác nhân chính** | Khách vãng lai |
| **Tiền điều kiện** | Người dùng chưa có tài khoản với email định đăng ký và đang có quyền truy cập hộp thư email đó. |
| **Kích hoạt (Trigger)** | Khách vãng lai chọn chức năng Đăng ký trên giao diện công khai. |
| **Luồng chính (Basic Flow)** | 1. Khách vãng lai chọn vai trò muốn đăng ký (Phụ huynh hoặc Gia sư) và nhập Họ tên, Email, Số điện thoại, Mật khẩu.<br>2. Hệ thống kiểm tra định dạng hợp lệ và xác nhận email chưa tồn tại trên hệ thống.<br>3. Khách vãng lai bấm nút gửi mã xác thực [«include» Gửi và xác thực OTP qua Email].<br>4. Hệ thống sinh mã OTP 6 chữ số có hiệu lực 5 phút và gửi tới hộp thư email người dùng.<br>5. Khách vãng lai nhập mã OTP nhận được từ email và bấm xác nhận đăng ký.<br>6. Hệ thống đối chiếu mã OTP; nếu hợp lệ thì tạo tài khoản mới và khởi tạo hồ sơ tương ứng theo vai trò đã chọn.<br>7. Khách vãng lai xem thông báo đăng ký thành công.<br>8. Hệ thống chuyển người dùng tới màn hình đăng nhập hoặc tự động mở phiên làm việc vào cổng tương ứng. |
| **Luồng thay thế** | **4.1** *(Tại bước 4)*: Người dùng không nhận được email OTP → Sau thời gian chờ tối thiểu 60 giây, người dùng bấm 'Gửi lại mã OTP' để nhận mã mới (mã cũ mất hiệu lực). |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Email đã được đăng ký trước đó → Thông báo email đã tồn tại và từ chối tạo trùng.<br>**2.2** *(Tại bước 2)*: Nhập thiếu trường bắt buộc hoặc mật khẩu không đạt độ dài tối thiểu → Hiển thị cảnh báo ngay tại trường lỗi.<br>**6.1** *(Tại bước 6)*: Mã OTP quá hạn 5 phút hoặc nhập sai quá 5 lần → Hủy mã OTP hiện tại và yêu cầu gửi lại mã mới. |
| **Quy tắc áp dụng** | - Chỉ cho phép tự đăng ký vai trò Phụ huynh hoặc Gia sư; tuyệt đối chặn tự đăng ký vai trò Quản trị viên.<br>- Mỗi mã OTP gồm 6 chữ số, hiệu lực 5 phút, thời gian chờ giữa 2 lần gửi lại là 60 giây, giới hạn nhập sai tối đa 5 lần.<br>- Gia sư mới đăng ký mặc định có điểm tín nhiệm Karma khởi điểm là 100 điểm và trạng thái hồ sơ chờ hoàn thiện KYC. |
| **Hậu điều kiện** | Tài khoản mới cùng hồ sơ Phụ huynh hoặc hồ sơ Gia sư tương ứng được khởi tạo; người dùng có thể đăng nhập vào hệ thống. |

##### UC-01.1.2: Đăng nhập cổng Người dùng

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-01.1.2` |
| **Tên Use Case** | Đăng nhập cổng Người dùng |
| **Mục tiêu** | Xác thực tài khoản Phụ huynh hoặc Gia sư để truy cập vào Cổng Phụ huynh hoặc Cổng Gia sư. |
| **Tác nhân chính** | Khách vãng lai (Phụ huynh, Gia sư kế thừa) |
| **Tiền điều kiện** | Tài khoản Phụ huynh hoặc Gia sư đã được tạo và đang ở trạng thái hoạt động. |
| **Kích hoạt (Trigger)** | Người dùng mở màn hình Đăng nhập cổng Người dùng. |
| **Luồng chính (Basic Flow)** | 1. Người dùng nhập Email và Mật khẩu vào biểu mẫu đăng nhập.<br>2. Hệ thống kiểm tra thông tin đầu vào không bị bỏ trống.<br>3. Người dùng bấm nút Đăng nhập.<br>4. Hệ thống đối chiếu thông tin đăng nhập, kiểm tra trạng thái hoạt động và vai trò của tài khoản.<br>5. Người dùng truy cập không gian làm việc.<br>6. Hệ thống cấp phiên đăng nhập hợp lệ và chuyển tới Cổng Phụ huynh (nếu là Phụ huynh) hoặc Cổng Gia sư (nếu là Gia sư). |
| **Luồng thay thế** | **1.1** *(Tại bước 1)*: Người dùng quên mật khẩu → Chọn liên kết 'Quên mật khẩu' để chuyển sang UC-01.1.3. |
| **Luồng ngoại lệ** | **4.1** *(Tại bước 4)*: Sai email hoặc mật khẩu → Hiển thị thông báo thông tin đăng nhập không chính xác.<br>**4.2** *(Tại bước 4)*: Tài khoản đang bị Quản trị viên khóa → Từ chối đăng nhập và thông báo tài khoản đã bị vô hiệu hóa kèm hướng dẫn liên hệ trung tâm.<br>**4.3** *(Tại bước 4)*: Dùng tài khoản Quản trị viên đăng nhập ở cổng Người dùng → Từ chối và hướng dẫn sang cổng đăng nhập Quản trị viên. |
| **Quy tắc áp dụng** | - Mật khẩu được kiểm tra bằng hàm băm an toàn, không lưu dạng văn bản thuần.<br>- Phiên làm việc phân tách chặt chẽ quyền truy cập theo vai trò tài khoản. |
| **Hậu điều kiện** | Phiên đăng nhập hợp lệ được thiết lập và hệ thống điều hướng đúng cổng theo vai trò tài khoản. |

##### UC-01.1.3: Khôi phục mật khẩu

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-01.1.3` |
| **Tên Use Case** | Khôi phục mật khẩu |
| **Mục tiêu** | Cho phép người dùng đặt lại mật khẩu mới thông qua xác thực mã OTP gửi về email đã đăng ký khi quên mật khẩu. |
| **Tác nhân chính** | Khách vãng lai, Quản trị viên |
| **Tiền điều kiện** | Email người dùng đã được đăng ký hợp lệ trên hệ thống. |
| **Kích hoạt (Trigger)** | Người dùng chọn liên kết 'Quên mật khẩu' tại màn hình đăng nhập. |
| **Luồng chính (Basic Flow)** | 1. Người dùng nhập địa chỉ email của tài khoản cần khôi phục và bấm gửi mã [«include» Gửi và xác thực OTP qua Email].<br>2. Hệ thống kiểm tra sự tồn tại của email, sinh mã OTP 6 chữ số có hiệu lực 5 phút và gửi tới hộp thư email.<br>3. Người dùng nhập mã OTP nhận được, mật khẩu mới và xác nhận mật khẩu mới.<br>4. Hệ thống xác thực mã OTP còn hiệu lực và đối chiếu 2 ô mật khẩu trùng khớp.<br>5. Người dùng bấm xác nhận đặt lại mật khẩu.<br>6. Hệ thống cập nhật mật khẩu mới cho tài khoản, hủy mã OTP đã sử dụng và thông báo thành công. |
| **Luồng thay thế** | **2.1** *(Tại bước 2)*: Người dùng yêu cầu gửi lại mã OTP → Hệ thống cho phép gửi lại sau 60 giây chờ. |
| **Luồng ngoại lệ** | **2.2** *(Tại bước 2)*: Email chưa đăng ký trên hệ thống → Thông báo không tìm thấy tài khoản tương ứng.<br>**4.1** *(Tại bước 4)*: Mã OTP sai, hết hạn 5 phút hoặc vượt quá 5 lần thử → Từ chối đặt lại mật khẩu và yêu cầu cấp mã OTP mới.<br>**4.2** *(Tại bước 4)*: Mật khẩu mới và mật khẩu xác nhận không khớp → Yêu cầu nhập lại. |
| **Quy tắc áp dụng** | - Mã OTP chỉ sử dụng được một lần duy nhất và bị hủy ngay sau khi đặt lại mật khẩu thành công.<br>- Áp dụng cùng quy tắc OTP: hiệu lực 5 phút, chờ gửi lại 60 giây, tối đa 5 lần nhập sai. |
| **Hậu điều kiện** | Mật khẩu mới được cập nhật thay thế mật khẩu cũ; người dùng có thể đăng nhập bằng mật khẩu mới. |

##### UC-01.1.4: Đăng nhập cổng Quản trị viên

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-01.1.4` |
| **Tên Use Case** | Đăng nhập cổng Quản trị viên |
| **Mục tiêu** | Xác thực riêng biệt cho tài khoản Quản trị viên để truy cập trang quản trị CRM nội bộ. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Tài khoản có vai trò Quản trị viên đã được cấp sẵn và đang ở trạng thái hoạt động. |
| **Kích hoạt (Trigger)** | Quản trị viên truy cập đường dẫn đăng nhập cổng quản trị. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên nhập Email quản trị và Mật khẩu tại cổng đăng nhập Quản trị viên.<br>2. Hệ thống kiểm tra dữ liệu nhập không để trống.<br>3. Quản trị viên bấm nút Đăng nhập quản trị.<br>4. Hệ thống xác thực thông tin, kiểm tra đúng vai trò Quản trị viên và trạng thái kích hoạt.<br>5. Quản trị viên vào giao diện CRM quản trị.<br>6. Hệ thống mở phiên làm việc quản trị và chuyển hướng tới màn hình Tổng quan điều hành. |
| **Luồng thay thế** | **1.1** *(Tại bước 1)*: Quản trị viên quên mật khẩu → Chọn chức năng Khôi phục mật khẩu (UC-01.1.3). |
| **Luồng ngoại lệ** | **4.1** *(Tại bước 4)*: Sai thông tin đăng nhập → Hiển thị thông báo lỗi và giữ tại màn hình đăng nhập.<br>**4.2** *(Tại bước 4)*: Tài khoản Phụ huynh hoặc Gia sư cố truy cập cổng Quản trị → Chặn truy cập và thông báo không đủ quyền hạn.<br>**4.3** *(Tại bước 4)*: Tài khoản Quản trị viên bị khóa → Từ chối đăng nhập. |
| **Quy tắc áp dụng** | - Cổng Quản trị tách biệt hoàn toàn đường dẫn đăng nhập với cổng Người dùng.<br>- Mọi thao tác quản trị sau đăng nhập đều được kiểm tra quyền Quản trị viên nghiêm ngặt. |
| **Hậu điều kiện** | Phiên đăng nhập quản trị được thiết lập và chuyển tới màn hình Tổng quan điều hành. |

---

### 3.1.3. Chức năng Quản lý mật khẩu cá nhân và thông báo (`01.2`)

#### A. Sơ đồ Use Case Cấp 2: Quản lý mật khẩu cá nhân và thông báo

- **File draw.io Cấp 2:** [UC_Cap2_01_02_Mat_Khau_Ca_Nhan_Va_Thong_Bao.drawio](drawio/use_case/Cap_2_Chi_Tiet/01_Xac_Thuc_Va_Tai_Khoan/UC_Cap2_01_02_Mat_Khau_Ca_Nhan_Va_Thong_Bao.drawio)

```mermaid
flowchart LR
    act_parent["Phụ huynh"]
    act_tutor["Gia sư"]
    act_admin["Quản trị viên"]
    subgraph SYS["CẤP 2 (01.2): QUẢN LÝ MẬT KHẨU CÁ NHÂN VÀ THÔNG BÁO"]
        uc_1(["UC-01.2.1: Đổi mật khẩu cá nhân"])
        uc_2(["UC-01.2.2: Xem danh sách thông báo"])
        uc_3(["Đánh dấu đã đọc thông báo"])
    end
    uc_3 -.->|«extend»| uc_2
    act_parent --- uc_1
    act_parent --- uc_2
    act_tutor --- uc_1
    act_tutor --- uc_2
    act_admin --- uc_1
    act_admin --- uc_2
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_parent,act_tutor,act_admin actor;
    class uc_1,uc_2,uc_3 uc;
```

**Quan hệ phụ thuộc trên sơ đồ Cấp 2:**
- «extend»: Đánh dấu đã đọc thông báo → Xem danh sách thông báo

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-01.2.1: Đổi mật khẩu cá nhân

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-01.2.1` |
| **Tên Use Case** | Đổi mật khẩu cá nhân |
| **Mục tiêu** | Cho phép người dùng đã đăng nhập chủ động thay đổi mật khẩu hiện tại sang mật khẩu mới để tăng cường bảo mật. |
| **Tác nhân chính** | Phụ huynh, Gia sư, Quản trị viên |
| **Tiền điều kiện** | Người dùng đã đăng nhập hợp lệ vào hệ thống. |
| **Kích hoạt (Trigger)** | Người dùng chọn chức năng Đổi mật khẩu trong phần cài đặt tài khoản. |
| **Luồng chính (Basic Flow)** | 1. Người dùng mở biểu mẫu Đổi mật khẩu.<br>2. Hệ thống hiển thị các trường: Mật khẩu hiện tại, Mật khẩu mới, Xác nhận mật khẩu mới.<br>3. Người dùng nhập đầy đủ thông tin và bấm Lưu thay đổi.<br>4. Hệ thống kiểm tra mật khẩu hiện tại có khớp với tài khoản và xác nhận mật khẩu mới hợp lệ.<br>5. Hệ thống lưu mật khẩu mới đã mã hóa và thông báo đổi mật khẩu thành công. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Người dùng hủy thao tác trước khi bấm lưu → Đóng biểu mẫu và giữ nguyên mật khẩu cũ. |
| **Luồng ngoại lệ** | **4.1** *(Tại bước 4)*: Mật khẩu hiện tại nhập sai → Từ chối cập nhật và báo lỗi mật khẩu cũ không đúng.<br>**4.2** *(Tại bước 4)*: Mật khẩu mới trùng mật khẩu cũ hoặc không khớp ô xác nhận → Thông báo yêu cầu nhập lại. |
| **Quy tắc áp dụng** | - Yêu cầu bắt buộc xác nhận đúng mật khẩu hiện tại mới được phép đổi mật khẩu. |
| **Hậu điều kiện** | Mật khẩu mới được lưu thành công và áp dụng cho các lần đăng nhập tiếp theo. |

##### UC-01.2.2: Xem danh sách thông báo

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-01.2.2` |
| **Tên Use Case** | Xem danh sách thông báo |
| **Mục tiêu** | Cho phép người dùng theo dõi các thông báo nghiệp vụ phát sinh (duyệt KYC, ghép lớp, nộp cọc, điểm danh, báo nghỉ, khiếu nại, hoàn cọc) và đánh dấu trạng thái đã đọc. |
| **Tác nhân chính** | Phụ huynh, Gia sư, Quản trị viên |
| **Tiền điều kiện** | Người dùng đã đăng nhập vào hệ thống. |
| **Kích hoạt (Trigger)** | Người dùng bấm biểu tượng chuông thông báo trên thanh tiêu đề. |
| **Luồng chính (Basic Flow)** | 1. Người dùng bấm biểu tượng chuông thông báo.<br>2. Hệ thống tải danh sách thông báo của riêng tài khoản đang đăng nhập kèm tổng số thông báo chưa đọc.<br>3. Người dùng xem tiêu đề, nội dung tóm tắt và thời gian của từng thông báo.<br>4. Hệ thống sắp xếp thông báo mới nhất lên đầu và làm nổi bật các thông báo chưa đọc.<br>5. Người dùng bấm vào một thông báo cụ thể.<br>6. Hệ thống đánh dấu thông báo đó là đã đọc và điều hướng tới màn hình nghiệp vụ liên quan (nếu có liên kết). |
| **Luồng thay thế** | **5.1** *(Tại bước 5)*: [«extend» Đánh dấu đã đọc thông báo] Người dùng bấm chọn đánh dấu đã đọc từng thông báo hoặc 'Đánh dấu tất cả đã đọc' → Hệ thống cập nhật trạng thái đã đọc và giảm bộ đếm chưa đọc về 0. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Tài khoản chưa có thông báo nào → Hiển thị trạng thái trống 'Chưa có thông báo mới'. |
| **Quy tắc áp dụng** | - Mỗi người dùng chỉ nhìn thấy và thao tác trên danh sách thông báo của chính tài khoản mình. |
| **Hậu điều kiện** | Hiển thị danh sách thông báo mới nhất kèm số lượng chưa đọc; trạng thái đã đọc được cập nhật nếu người dùng thao tác. |

---

## 3.2. PHÂN HỆ 02: QUẢN LÝ HỒ SƠ NGƯỜI DÙNG VÀ KYC

### 3.2.0. Sơ đồ Use Case Cấp 1: Phân hệ Quản lý hồ sơ người dùng và KYC

- **File draw.io Cấp 1:** [02_UC_Cap1_Ho_So_Nguoi_Dung_Va_KYC.drawio](drawio/use_case/Cap_1_Phan_He/02_UC_Cap1_Ho_So_Nguoi_Dung_Va_KYC.drawio) *(chỉ gồm các cụm chức năng con, không CRUD/`«include»`/`«extend»`)*

```mermaid
flowchart LR
    act_parent["Phụ huynh"]
    act_tutor["Gia sư"]
    act_admin["Quản trị viên"]
    subgraph SYS["PHÂN HỆ 02: QUẢN LÝ HỒ SƠ NGƯỜI DÙNG VÀ KYC"]
        uc_1(["Quản lý hồ sơ gia đình và học sinh"])
        uc_2(["Quản lý hồ sơ năng lực, KYC và ngân hàng"])
        uc_3(["Quản lý tài khoản người dùng"])
        uc_4(["Thẩm định hồ sơ KYC lần đầu"])
        uc_5(["Thẩm định yêu cầu chỉnh sửa hồ sơ (Maker-Checker)"])
    end
    act_parent --- uc_1
    act_tutor --- uc_2
    act_admin --- uc_3
    act_admin --- uc_4
    act_admin --- uc_5
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_parent,act_tutor,act_admin actor;
    class uc_1,uc_2,uc_3,uc_4,uc_5 uc;
```

---

### 3.2.1. Chức năng Quản lý hồ sơ gia đình và học sinh (`02.1`)

#### A. Sơ đồ Use Case Cấp 2: Quản lý hồ sơ gia đình và học sinh

- **File draw.io Cấp 2:** [UC_Cap2_02_01_Ho_So_Gia_Dinh_Va_Hoc_Sinh.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_01_Ho_So_Gia_Dinh_Va_Hoc_Sinh.drawio)

```mermaid
flowchart LR
    act_main["Phụ huynh"]
    subgraph SYS["CẤP 2 (02.1): QUẢN LÝ HỒ SƠ GIA ĐÌNH VÀ HỌC SINH"]
        u1(["UC-02.1.1: Xem tổng quan học tập gia đình"])
        u2(["UC-02.1.2: Cập nhật hồ sơ gia đình"])
        u3(["UC-02.1.3: Xem danh sách hồ sơ con"])
        u4(["UC-02.1.4: Thêm mới hồ sơ con"])
        u5(["UC-02.1.5: Cập nhật thông tin hồ sơ con"])
        u6(["UC-02.1.6: Xóa mềm hồ sơ con"])
        u7(["Kiểm tra không còn lớp và yêu cầu hoạt động"])
    end
    act_main --- u1
    act_main --- u2
    act_main --- u3
    act_main --- u4
    act_main --- u5
    act_main --- u6
    u6 -.->|«include»| u7
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_main actor;
    class u1,u2,u3,u4,u5,u6,u7 uc;
```

**Quan hệ phụ thuộc trên sơ đồ Cấp 2:**
- «include»: Xóa mềm hồ sơ con → Kiểm tra không còn lớp và yêu cầu hoạt động

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-02.1.1: Xem tổng quan học tập gia đình

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.1.1` |
| **Tên Use Case** | Xem tổng quan học tập gia đình |
| **Mục tiêu** | Phụ huynh xem bảng điều khiển tổng hợp tình hình học tập của các con, số lớp đang học, yêu cầu đang tìm gia sư và lịch học sắp tới. |
| **Tác nhân chính** | Phụ huynh |
| **Tiền điều kiện** | Phụ huynh đã đăng nhập hợp lệ vào Cổng Phụ huynh. |
| **Kích hoạt (Trigger)** | Phụ huynh đăng nhập thành công hoặc chọn mục 'Tổng quan học tập' trên thanh điều hướng. |
| **Luồng chính (Basic Flow)** | 1. Phụ huynh chọn mục 'Tổng quan học tập'.<br>2. Hệ thống tải thông tin hồ sơ gia đình, danh sách hồ sơ con, lớp học đang diễn ra và yêu cầu tìm gia sư hiện tại.<br>3. Phụ huynh theo dõi các chỉ số tổng hợp và lịch học sắp tới.<br>4. Hệ thống hiển thị trực quan số lượng con, lớp đang học, buổi học chờ xác nhận và lối tắt thao tác nhanh. |
| **Luồng thay thế** | **2.1** *(Tại bước 2)*: Gia đình chưa thêm hồ sơ con nào → Hiển thị gợi ý tạo hồ sơ con đầu tiên trước khi đăng tìm gia sư. |
| **Luồng ngoại lệ** | **2.2** *(Tại bước 2)*: Lỗi tải dữ liệu tạm thời → Hiển thị thông báo và nút tải lại trang. |
| **Quy tắc áp dụng** | - Dữ liệu tổng quan chỉ tổng hợp các bản ghi thuộc phạm vi tài khoản Phụ huynh đang đăng nhập. |
| **Hậu điều kiện** | Hiển thị chính xác các thẻ thống kê và thông tin tổng quan của gia đình. |

##### UC-02.1.2: Cập nhật hồ sơ gia đình

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.1.2` |
| **Tên Use Case** | Cập nhật hồ sơ gia đình |
| **Mục tiêu** | Phụ huynh chỉnh sửa thông tin liên hệ và địa chỉ của gia đình để trung tâm và gia sư liên lạc chính xác khi mở lớp. |
| **Tác nhân chính** | Phụ huynh |
| **Tiền điều kiện** | Phụ huynh đã đăng nhập vào Cổng Phụ huynh. |
| **Kích hoạt (Trigger)** | Phụ huynh chọn chỉnh sửa thông tin cá nhân/hồ sơ gia đình. |
| **Luồng chính (Basic Flow)** | 1. Phụ huynh mở phần thông tin hồ sơ gia đình.<br>2. Hệ thống hiển thị họ tên, số điện thoại, địa chỉ, khu vực hiện tại của phụ huynh.<br>3. Phụ huynh chỉnh sửa các thông tin cần cập nhật và bấm Lưu.<br>4. Hệ thống kiểm tra tính hợp lệ của họ tên, định dạng số điện thoại và địa chỉ.<br>5. Hệ thống cập nhật hồ sơ gia đình và hiển thị thông báo thành công. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Phụ huynh hủy chỉnh sửa → Khôi phục lại dữ liệu trước đó mà không lưu thay đổi. |
| **Luồng ngoại lệ** | **4.1** *(Tại bước 4)*: Số điện thoại không đúng định dạng hoặc bỏ trống họ tên → Báo lỗi và không cho lưu. |
| **Quy tắc áp dụng** | - Địa chỉ và số điện thoại phụ huynh luôn được bảo mật, chỉ mở khóa cho gia sư sau khi gia sư hoàn tất nộp cọc và được Admin xác nhận. |
| **Hậu điều kiện** | Thông tin hồ sơ gia đình mới được cập nhật và lưu trữ thành công. |

##### UC-02.1.3: Xem danh sách hồ sơ con

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.1.3` |
| **Tên Use Case** | Xem danh sách hồ sơ con |
| **Mục tiêu** | Phụ huynh xem danh sách toàn bộ hồ sơ các con đã tạo để quản lý thông tin học lực và chọn khi đăng tìm gia sư. |
| **Tác nhân chính** | Phụ huynh |
| **Tiền điều kiện** | Phụ huynh đã đăng nhập vào Cổng Phụ huynh. |
| **Kích hoạt (Trigger)** | Phụ huynh chọn mục 'Quản lý hồ sơ con' trên thanh điều hướng. |
| **Luồng chính (Basic Flow)** | 1. Phụ huynh chọn mục 'Quản lý hồ sơ con'.<br>2. Hệ thống tải danh sách các hồ sơ con chưa bị xóa thuộc phụ huynh hiện tại.<br>3. Phụ huynh xem thông tin từng học sinh.<br>4. Hệ thống hiển thị họ tên, ngày sinh, khối lớp, trường học, học lực/mục tiêu học tập và số lớp liên quan. |
| **Luồng thay thế** | **2.1** *(Tại bước 2)*: Phụ huynh chưa có hồ sơ con nào → Hiển thị danh sách trống cùng nút 'Thêm mới hồ sơ con'. |
| **Luồng ngoại lệ** | **2.2** *(Tại bước 2)*: Lỗi kết nối khi tải danh sách → Thông báo lỗi và cho phép thử lại. |
| **Quy tắc áp dụng** | - Các hồ sơ con đã xóa mềm không hiển thị trong danh sách sử dụng thường ngày. |
| **Hậu điều kiện** | Danh sách hồ sơ con còn hiệu lực được hiển thị đầy đủ. |

##### UC-02.1.4: Thêm mới hồ sơ con

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.1.4` |
| **Tên Use Case** | Thêm mới hồ sơ con |
| **Mục tiêu** | Phụ huynh tạo hồ sơ học sinh mới cho con làm cơ sở để gửi yêu cầu tìm gia sư và quản lý lịch học riêng cho từng bé. |
| **Tác nhân chính** | Phụ huynh |
| **Tiền điều kiện** | Phụ huynh đã đăng nhập vào Cổng Phụ huynh. |
| **Kích hoạt (Trigger)** | Phụ huynh bấm nút 'Thêm hồ sơ con' tại màn hình Quản lý hồ sơ con. |
| **Luồng chính (Basic Flow)** | 1. Phụ huynh bấm nút 'Thêm hồ sơ con'.<br>2. Hệ thống mở biểu mẫu nhập thông tin học sinh mới.<br>3. Phụ huynh nhập Họ tên học sinh, Ngày sinh, Khối lớp, Trường học, Học lực và ghi chú tính cách/mục tiêu.<br>4. Hệ thống kiểm tra ràng buộc dữ liệu đầu vào (họ tên, độ tuổi hợp lệ, khối lớp).<br>5. Phụ huynh bấm Lưu hồ sơ.<br>6. Hệ thống tạo mới hồ sơ học sinh gắn với phụ huynh hiện tại và thông báo thêm thành công. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Phụ huynh bỏ qua các trường tùy chọn (trường học, ghi chú) → Hệ thống vẫn cho phép lưu khi đủ các trường bắt buộc. |
| **Luồng ngoại lệ** | **4.1** *(Tại bước 4)*: Họ tên để trống hoặc vượt quá 100 ký tự → Báo lỗi và yêu cầu nhập lại.<br>**4.2** *(Tại bước 4)*: Ngày sinh ở tương lai hoặc độ tuổi nằm ngoài khoảng 4 đến 25 tuổi → Từ chối lưu và hiển thị thông báo cụ thể. |
| **Quy tắc áp dụng** | - Họ tên học sinh tối đa 100 ký tự; độ tuổi hợp lệ của học sinh từ 4 đến 25 tuổi.<br>- Một phụ huynh có thể tạo và quản lý nhiều hồ sơ con khác nhau. |
| **Hậu điều kiện** | Hồ sơ học sinh mới được lưu và xuất hiện ngay trong danh sách hồ sơ con. |

##### UC-02.1.5: Cập nhật thông tin hồ sơ con

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.1.5` |
| **Tên Use Case** | Cập nhật thông tin hồ sơ con |
| **Mục tiêu** | Phụ huynh chỉnh sửa thông tin học sinh (lên khối lớp mới, cập nhật học lực, mục tiêu học tập, ngày sinh). |
| **Tác nhân chính** | Phụ huynh |
| **Tiền điều kiện** | Phụ huynh đã đăng nhập và hồ sơ con thuộc quyền quản lý của phụ huynh đó. |
| **Kích hoạt (Trigger)** | Phụ huynh bấm nút 'Chỉnh sửa' tại một hồ sơ con cụ thể. |
| **Luồng chính (Basic Flow)** | 1. Phụ huynh chọn nút 'Chỉnh sửa' trên thẻ hồ sơ con cần cập nhật.<br>2. Hệ thống mở biểu mẫu điền sẵn thông tin hiện tại của học sinh.<br>3. Phụ huynh thay đổi các thông tin cần thiết và bấm Lưu.<br>4. Hệ thống kiểm tra hợp lệ họ tên (tối đa 100 ký tự) và độ tuổi (4–25 tuổi).<br>5. Phụ huynh xem kết quả cập nhật.<br>6. Hệ thống lưu thay đổi và hiển thị lại thẻ hồ sơ con với dữ liệu mới. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Phụ huynh đóng biểu mẫu mà không bấm Lưu → Giữ nguyên thông tin cũ. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Hồ sơ con không tồn tại hoặc không thuộc quyền sở hữu → Từ chối thao tác.<br>**4.1** *(Tại bước 4)*: Dữ liệu chỉnh sửa vi phạm quy tắc tên hoặc độ tuổi → Báo lỗi ngay tại trường không hợp lệ. |
| **Quy tắc áp dụng** | - Áp dụng cùng quy tắc kiểm tra hợp lệ như khi thêm mới hồ sơ con. |
| **Hậu điều kiện** | Thông tin mới của hồ sơ con được cập nhật thành công. |

##### UC-02.1.6: Xóa mềm hồ sơ con

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.1.6` |
| **Tên Use Case** | Xóa mềm hồ sơ con |
| **Mục tiêu** | Phụ huynh gỡ bỏ hồ sơ con không còn nhu cầu sử dụng mà vẫn bảo toàn dữ liệu lịch sử học tập đã lưu trước đó. |
| **Tác nhân chính** | Phụ huynh |
| **Tiền điều kiện** | Phụ huynh đã đăng nhập và sở hữu hồ sơ con tương ứng. |
| **Kích hoạt (Trigger)** | Phụ huynh bấm nút 'Xóa' trên hồ sơ con cần gỡ. |
| **Luồng chính (Basic Flow)** | 1. Phụ huynh bấm nút 'Xóa' tại hồ sơ con và xác nhận trên hộp thoại cảnh báo.<br>2. Hệ thống thực hiện bước [«include» Kiểm tra không còn lớp và yêu cầu hoạt động].<br>3. Hệ thống xác nhận học sinh không còn lớp học đang hoạt động/chờ học và không còn yêu cầu tìm gia sư đang xử lý.<br>4. Hệ thống đánh dấu xóa mềm hồ sơ con và cập nhật lại danh sách hiển thị. |
| **Luồng thay thế** | **1.1** *(Tại bước 1)*: Phụ huynh chọn 'Hủy' ở hộp thoại xác nhận → Đóng hộp thoại và giữ nguyên hồ sơ con. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Học sinh vẫn còn lớp học đang diễn ra hoặc yêu cầu tìm gia sư chưa kết thúc → Chặn xóa và thông báo phải đóng lớp/hủy yêu cầu trước. |
| **Quy tắc áp dụng** | - Hệ thống áp dụng xóa mềm để không làm mất lịch sử buổi học, đánh giá và đối soát cũ.<br>- Bắt buộc thỏa mãn điều kiện không còn lớp học hoặc yêu cầu tìm gia sư hoạt động. |
| **Hậu điều kiện** | Hồ sơ con được đánh dấu xóa mềm và ẩn khỏi danh sách quản lý. |

---

### 3.2.2. Chức năng Quản lý hồ sơ năng lực, KYC và ngân hàng (`02.2`)

#### A. Sơ đồ Use Case Cấp 2: Quản lý hồ sơ năng lực, KYC và ngân hàng

- **File draw.io Cấp 2:** [UC_Cap2_02_02_Ho_So_Nang_Luc_KYC_Va_Ngan_Hang.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_02_Ho_So_Nang_Luc_KYC_Va_Ngan_Hang.drawio)

```mermaid
flowchart LR
    act_main["Gia sư"]
    subgraph SYS["CẤP 2 (02.2): QUẢN LÝ HỒ SƠ NĂNG LỰC, KYC VÀ NGÂN HÀNG"]
        u1(["UC-02.2.1: Xem tổng quan giảng dạy"])
        u2(["UC-02.2.2: Liên kết hoặc xóa tài khoản ngân hàng"])
        u3(["UC-02.2.3: Cập nhật thông tin cá nhân và chuyên môn"])
        u4(["UC-02.2.4: Thêm hoặc xóa môn dạy"])
        u5(["UC-02.2.5: Cấu hình lịch rảnh theo khung giờ"])
        u6(["UC-02.2.6: Tải ảnh minh chứng KYC"])
        u7(["UC-02.2.7: Gửi yêu cầu duyệt hồ sơ KYC hoặc bản cập nhật"])
        u8(["UC-02.2.8: Tra cứu điểm và lịch sử tín nhiệm Karma"])
        u9(["Hủy bản nháp thay đổi hồ sơ"])
        u10(["Kiểm tra đủ 3 mục hồ sơ KYC"])
        u11(["Rút lại yêu cầu chờ duyệt"])
    end
    act_main --- u1
    act_main --- u2
    act_main --- u3
    act_main --- u4
    act_main --- u5
    act_main --- u6
    act_main --- u7
    act_main --- u8
    u9 -.->|«extend»| u3
    u7 -.->|«include»| u10
    u11 -.->|«extend»| u7
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_main actor;
    class u1,u2,u3,u4,u5,u6,u7,u8,u9,u10,u11 uc;
```

**Quan hệ phụ thuộc trên sơ đồ Cấp 2:**
- «extend»: Hủy bản nháp thay đổi hồ sơ → Cập nhật thông tin cá nhân và chuyên môn
- «include»: Gửi yêu cầu duyệt hồ sơ KYC hoặc bản cập nhật → Kiểm tra đủ 3 mục hồ sơ KYC
- «extend»: Rút lại yêu cầu chờ duyệt → Gửi yêu cầu duyệt hồ sơ KYC hoặc bản cập nhật

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-02.2.1: Xem tổng quan giảng dạy

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.2.1` |
| **Tên Use Case** | Xem tổng quan giảng dạy |
| **Mục tiêu** | Gia sư xem bảng điều khiển tổng hợp trạng thái duyệt KYC, điểm Karma hiện tại, số lớp đang dạy, lời mời nhận lớp và lịch dạy sắp tới. |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Gia sư đã đăng nhập vào Cổng Gia sư. |
| **Kích hoạt (Trigger)** | Gia sư đăng nhập thành công hoặc bấm mục 'Tổng quan giảng dạy'. |
| **Luồng chính (Basic Flow)** | 1. Gia sư mở màn hình 'Tổng quan giảng dạy'.<br>2. Hệ thống tổng hợp trạng thái KYC, điểm Karma, số lớp đang dạy, đơn ứng tuyển và danh sách tài khoản ngân hàng đã liên kết.<br>3. Gia sư theo dõi các thẻ thông tin và lối tắt nghiệp vụ.<br>4. Hệ thống hiển thị trực quan tiến độ hoàn thiện KYC (nếu chưa duyệt) hoặc các lớp cần nộp cọc/điểm danh. |
| **Luồng thay thế** | **2.1** *(Tại bước 2)*: Gia sư chưa hoàn tất KYC → Hiển thị banner nhắc hoàn thiện 3 mục hồ sơ và gửi duyệt KYC. |
| **Luồng ngoại lệ** | **2.2** *(Tại bước 2)*: Lỗi tải dữ liệu → Thông báo lỗi và cho phép thử lại. |
| **Quy tắc áp dụng** | - Chỉ gia sư đã duyệt KYC và có điểm Karma từ 40 trở lên mới được ứng tuyển và nhận lớp mới. |
| **Hậu điều kiện** | Hiển thị đầy đủ chỉ số cá nhân và cảnh báo các đầu việc cần xử lý ngay. |

##### UC-02.2.2: Liên kết hoặc xóa tài khoản ngân hàng

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.2.2` |
| **Tên Use Case** | Liên kết hoặc xóa tài khoản ngân hàng |
| **Mục tiêu** | Gia sư thêm, xem, đặt mặc định hoặc xóa tài khoản ngân hàng cá nhân nhằm phục vụ việc nhận tiền hoàn cọc qua VietQR khi phát sinh. |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Gia sư đã đăng nhập hợp lệ. |
| **Kích hoạt (Trigger)** | Gia sư mở khu vực 'Tài khoản ngân hàng' trên Cổng Gia sư. |
| **Luồng chính (Basic Flow)** | 1. Gia sư xem danh sách tài khoản ngân hàng hiện có.<br>2. Hệ thống hiển thị tên ngân hàng, số tài khoản (được che/bảo mật phù hợp), tên chủ tài khoản và trạng thái mặc định.<br>3. Gia sư bấm 'Thêm tài khoản ngân hàng', nhập tên ngân hàng, số tài khoản, tên chủ tài khoản và bấm Lưu.<br>4. Hệ thống kiểm tra số lượng tài khoản hiện có chưa vượt giới hạn tối đa 3 tài khoản và xác thực định dạng thông tin.<br>5. Hệ thống mã hóa số tài khoản, lưu vào hệ thống và hiển thị tài khoản mới trong danh sách. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Gia sư xóa một tài khoản ngân hàng đã liên kết → Hệ thống xác nhận và gỡ tài khoản đó khỏi danh sách (nếu xóa tài khoản mặc định thì tự chuyển hoặc nhắc đặt tài khoản mặc định khác). |
| **Luồng ngoại lệ** | **4.1** *(Tại bước 4)*: Gia sư đã đủ tối đa 3 tài khoản ngân hàng → Chặn thêm mới và yêu cầu xóa bớt tài khoản cũ trước.<br>**4.2** *(Tại bước 4)*: Thiếu tên ngân hàng, số tài khoản hoặc chủ tài khoản → Báo lỗi yêu cầu nhập đủ. |
| **Quy tắc áp dụng** | - Mỗi gia sư được liên kết tối đa 3 tài khoản ngân hàng.<br>- Thông tin số tài khoản được mã hóa khi lưu trữ để bảo vệ dữ liệu tài chính; khi Admin lập VietQR hoàn cọc, hệ thống tự sử dụng tài khoản mặc định của gia sư. |
| **Hậu điều kiện** | Danh sách tài khoản ngân hàng của gia sư được cập nhật chính xác và mã hóa bảo mật. |

##### UC-02.2.3: Cập nhật thông tin cá nhân và chuyên môn

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.2.3` |
| **Tên Use Case** | Cập nhật thông tin cá nhân và chuyên môn |
| **Mục tiêu** | Gia sư khai báo hoặc chỉnh sửa thông tin cá nhân, trình độ học vấn, trường đại học, kinh nghiệm, khu vực giảng dạy và mức học phí mong muốn. |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Gia sư đã đăng nhập vào Cổng Gia sư. |
| **Kích hoạt (Trigger)** | Gia sư chọn chỉnh sửa tại màn hình 'Hồ sơ năng lực & KYC'. |
| **Luồng chính (Basic Flow)** | 1. Gia sư mở tab Thông tin cá nhân & Chuyên môn.<br>2. Hệ thống hiển thị dữ liệu hồ sơ hiện tại cùng trạng thái KYC.<br>3. Gia sư nhập/chỉnh sửa họ tên, giới tính, năm sinh, trình độ, trường học, khu vực dạy, hình thức dạy và giới thiệu bản thân.<br>4. Hệ thống kiểm tra định dạng các trường thông tin.<br>5. Gia sư bấm Lưu thông tin.<br>6. Hệ thống lưu trực tiếp vào hồ sơ (nếu chưa duyệt KYC) hoặc tạo/cập nhật Bản nháp thay đổi Maker-Checker mà không làm gián đoạn hồ sơ đang hoạt động (nếu đã duyệt KYC). |
| **Luồng thay thế** | **5.1** *(Tại bước 5)*: [«extend» Hủy bản nháp thay đổi hồ sơ] Với gia sư đã duyệt KYC đang có bản nháp chưa gửi duyệt, gia sư bấm 'Hủy bản nháp' → Hệ thống xóa bản nháp và giữ nguyên hồ sơ đã duyệt hiện hành. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Đang có một yêu cầu chỉnh sửa hồ sơ ở trạng thái Chờ duyệt → Chặn sửa thêm cho đến khi Admin duyệt xong hoặc gia sư rút lại yêu cầu.<br>**4.1** *(Tại bước 4)*: Nhập thiếu trường bắt buộc → Báo lỗi cụ thể tại trường thiếu. |
| **Quy tắc áp dụng** | - Áp dụng cơ chế Maker-Checker: sau khi gia sư đã được duyệt KYC, mọi thay đổi trên hồ sơ, môn dạy, lịch rảnh hoặc ảnh giấy tờ đều đi qua bản nháp chờ Quản trị viên đối chiếu duyệt mới có hiệu lực chính thức. |
| **Hậu điều kiện** | Thông tin hồ sơ được lưu trực tiếp (nếu chưa duyệt KYC lần đầu) hoặc lưu vào bản nháp Maker-Checker (nếu hồ sơ đã duyệt). |

##### UC-02.2.4: Thêm hoặc xóa môn dạy

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.2.4` |
| **Tên Use Case** | Thêm hoặc xóa môn dạy |
| **Mục tiêu** | Gia sư khai báo danh sách các môn học và khối lớp có năng lực giảng dạy để hệ thống đối chiếu ghép lớp Smart Matching. |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Gia sư đã đăng nhập và không có yêu cầu chỉnh sửa đang khóa chờ duyệt. |
| **Kích hoạt (Trigger)** | Gia sư mở mục 'Môn dạy & Khối lớp' trong màn hình Hồ sơ năng lực. |
| **Luồng chính (Basic Flow)** | 1. Gia sư chọn Môn học và Khối lớp phù hợp, sau đó bấm 'Thêm môn dạy'.<br>2. Hệ thống kiểm tra cặp Môn học – Khối lớp chưa bị trùng trong danh sách hiện tại.<br>3. Gia sư xác nhận cập nhật danh sách môn dạy.<br>4. Hệ thống thêm môn dạy vào hồ sơ chính (nếu chưa KYC) hoặc ghi nhận vào bản nháp thay đổi Maker-Checker (nếu đã KYC). |
| **Luồng thay thế** | **1.1** *(Tại bước 1)*: Gia sư bấm xóa một môn dạy không còn nhận dạy → Hệ thống gỡ môn đó khỏi danh sách môn dạy hiện tại hoặc bản nháp. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Thêm trùng cặp Môn học và Khối lớp đã tồn tại → Cảnh báo trùng lặp và không thêm bản ghi dư. |
| **Quy tắc áp dụng** | - Gia sư cần khai báo ít nhất 1 môn dạy để hoàn thiện mục chuyên môn trước khi gửi duyệt KYC. |
| **Hậu điều kiện** | Danh sách môn dạy được cập nhật vào hồ sơ (hoặc bản nháp Maker-Checker nếu đã duyệt KYC). |

##### UC-02.2.5: Cấu hình lịch rảnh theo khung giờ

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.2.5` |
| **Tên Use Case** | Cấu hình lịch rảnh theo khung giờ |
| **Mục tiêu** | Gia sư thiết lập các khung giờ rảnh trong tuần (Thứ 2 đến Chủ nhật) để hệ thống gợi ý lớp phù hợp và tránh xung đột lịch. |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Gia sư đã đăng nhập và không có bản cập nhật đang khóa chờ duyệt. |
| **Kích hoạt (Trigger)** | Gia sư mở mục 'Lịch rảnh giảng dạy' trong màn hình Hồ sơ năng lực. |
| **Luồng chính (Basic Flow)** | 1. Gia sư chọn ngày trong tuần và khung giờ bắt đầu – kết thúc có thể nhận dạy.<br>2. Hệ thống kiểm tra giờ kết thúc phải sau giờ bắt đầu và không chồng lấn khung giờ đã khai báo cùng ngày.<br>3. Gia sư bấm Lưu lịch rảnh.<br>4. Hệ thống lưu danh sách khung giờ rảnh vào hồ sơ chính (chưa KYC) hoặc vào bản nháp Maker-Checker (đã KYC) và thông báo thành công. |
| **Luồng thay thế** | **1.1** *(Tại bước 1)*: Gia sư xóa hoặc điều chỉnh khung giờ đã khai báo → Cập nhật lại bảng lịch rảnh tương ứng. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Giờ kết thúc nhỏ hơn hoặc bằng giờ bắt đầu → Báo lỗi khung giờ không hợp lệ.<br>**2.2** *(Tại bước 2)*: Hai khung giờ cùng ngày bị chồng chéo → Cảnh báo xung đột khung giờ. |
| **Quy tắc áp dụng** | - Gia sư cần khai báo ít nhất 1 khung giờ rảnh để đủ điều kiện gửi duyệt hồ sơ KYC. |
| **Hậu điều kiện** | Lịch rảnh theo thứ và khung giờ được lưu thành công. |

##### UC-02.2.6: Tải ảnh minh chứng KYC

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.2.6` |
| **Tên Use Case** | Tải ảnh minh chứng KYC |
| **Mục tiêu** | Gia sư tải lên ảnh chân dung, ảnh CCCD/CMND (mặt trước, mặt sau) và ảnh thẻ sinh viên/bằng cấp phục vụ công tác thẩm định danh tính và năng lực. |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Gia sư đã đăng nhập và có tệp ảnh hợp lệ trên thiết bị. |
| **Kích hoạt (Trigger)** | Gia sư chọn tải tệp ảnh tại mục 'Giấy tờ định danh & Minh chứng KYC'. |
| **Luồng chính (Basic Flow)** | 1. Gia sư chọn loại giấy tờ cần tải lên (Ảnh đại diện, CCCD mặt trước/sau, Thẻ SV/Bằng cấp) và chọn ảnh từ thiết bị.<br>2. Hệ thống kiểm tra định dạng tệp ảnh hợp lệ và dung lượng nằm trong giới hạn cho phép.<br>3. Gia sư tải ảnh lên hệ thống.<br>4. Hệ thống lưu tệp ảnh, trả về bản xem trước ngay trên giao diện và cập nhật vào hồ sơ/bản nháp. |
| **Luồng thay thế** | **1.1** *(Tại bước 1)*: Gia sư thay thế ảnh cũ bị mờ bằng ảnh rõ nét hơn → Hệ thống cập nhật sang ảnh mới. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Tệp không phải định dạng ảnh hợp lệ hoặc vượt dung lượng cho phép → Từ chối tải lên và hiển thị thông báo. |
| **Quy tắc áp dụng** | - Bộ minh chứng giấy tờ KYC là một trong 3 điều kiện bắt buộc để gửi duyệt hồ sơ gia sư. |
| **Hậu điều kiện** | Ảnh minh chứng được lưu trữ an toàn và gắn vào hồ sơ KYC (hoặc bản nháp thay đổi). |

##### UC-02.2.7: Gửi yêu cầu duyệt hồ sơ KYC hoặc bản cập nhật

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.2.7` |
| **Tên Use Case** | Gửi yêu cầu duyệt hồ sơ KYC hoặc bản cập nhật |
| **Mục tiêu** | Gia sư chính thức nộp hồ sơ KYC lần đầu (hoặc bản nháp chỉnh sửa hồ sơ theo cơ chế Maker-Checker) để Quản trị viên thẩm định. |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Gia sư đã đăng nhập; nếu là lần đầu thì chưa ở trạng thái chờ duyệt; nếu là cập nhật thì đã có bản nháp thay đổi. |
| **Kích hoạt (Trigger)** | Gia sư bấm nút 'Gửi duyệt hồ sơ KYC' hoặc 'Gửi duyệt bản cập nhật'. |
| **Luồng chính (Basic Flow)** | 1. Gia sư bấm nút 'Gửi duyệt hồ sơ'.<br>2. Hệ thống thực hiện [«include» Kiểm tra đủ 3 mục hồ sơ KYC] gồm: (1) Thông tin cá nhân & chuyên môn, (2) Môn dạy & Lịch rảnh, (3) Ảnh minh chứng KYC.<br>3. Gia sư xác nhận gửi yêu cầu thẩm định.<br>4. Hệ thống chuyển trạng thái hồ sơ sang Chờ duyệt (hoặc chuyển bản nháp Maker-Checker sang Chờ duyệt), khóa chỉnh sửa tạm thời và thông báo cho Quản trị viên. |
| **Luồng thay thế** | **4.1** *(Tại bước 4)*: [«extend» Rút lại yêu cầu chờ duyệt] Khi yêu cầu đang chờ Admin duyệt mà gia sư phát hiện sai sót, gia sư bấm 'Rút lại yêu cầu' → Hệ thống chuyển yêu cầu về trạng thái bản nháp/chỉnh sửa để gia sư bổ sung lại. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Thiếu bất kỳ mục nào trong 3 mục hồ sơ KYC bắt buộc → Từ chối gửi duyệt và liệt kê rõ từng mục còn thiếu.<br>**2.2** *(Tại bước 2)*: Không có thay đổi nào so với hồ sơ đang hoạt động (đối với Maker-Checker) → Không cho phép gửi yêu cầu rỗng. |
| **Quy tắc áp dụng** | - Bắt buộc hoàn thiện đủ cả 3 phân mục hồ sơ mới được phép nộp duyệt KYC.<br>- Trong thời gian chờ duyệt, gia sư có thể rút lại yêu cầu nhưng không được tạo đồng thời hai yêu cầu chờ duyệt song song. |
| **Hậu điều kiện** | Hồ sơ/bản cập nhật chuyển sang trạng thái Chờ duyệt và gửi thông báo tới Quản trị viên. |

##### UC-02.2.8: Tra cứu điểm và lịch sử tín nhiệm Karma

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.2.8` |
| **Tên Use Case** | Tra cứu điểm và lịch sử tín nhiệm Karma |
| **Mục tiêu** | Gia sư theo dõi điểm tín nhiệm Karma hiện tại, xếp hạng trạng thái tín nhiệm và nhật ký chi tiết các lần cộng/trừ điểm. |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Gia sư đã đăng nhập vào Cổng Gia sư. |
| **Kích hoạt (Trigger)** | Gia sư mở mục 'Điểm tín nhiệm Karma' trên Cổng Gia sư. |
| **Luồng chính (Basic Flow)** | 1. Gia sư chọn mục 'Điểm tín nhiệm Karma'.<br>2. Hệ thống tải điểm Karma hiện tại, phân loại trạng thái tín nhiệm và danh sách biến động điểm gần nhất.<br>3. Gia sư xem chi tiết từng dòng biến động.<br>4. Hệ thống hiển thị số điểm cộng/trừ, lý do nghiệp vụ (đánh giá 5 sao, đậu dạy thử, báo nghỉ muộn, thua khiếu nại, từ chối nhận lớp...) và thời điểm ghi nhận. |
| **Luồng thay thế** | **2.1** *(Tại bước 2)*: Gia sư mới chưa có biến động nào → Hiển thị điểm khởi điểm 100 và danh sách lịch sử trống. |
| **Luồng ngoại lệ** | **2.2** *(Tại bước 2)*: Lỗi kết nối tải dữ liệu → Hiển thị thông báo thử lại. |
| **Quy tắc áp dụng** | - Thang điểm Karma giới hạn từ 0 đến 150 (khởi điểm 100): ≥ 110 Uy tín cao (Verified Badge); 60–109 Bình thường; 40–59 Cảnh báo; < 40 Tạm khóa nhận lớp mới.<br>- Các mức cộng/trừ tự động: Đánh giá 5 sao lần đầu (+2), Đậu dạy thử mở lớp (+5), Báo nghỉ muộn dưới 24h (-5), Từ chối lớp sau khi PH đã duyệt (-10), Thua khiếu nại buổi học (-10), Dạy thử thất bại do lỗi gia sư (-15). |
| **Hậu điều kiện** | Hiển thị điểm Karma hiện hành, nhãn trạng thái uy tín và danh sách lịch sử biến động điểm. |

---

### 3.2.3. Chức năng Quản lý tài khoản người dùng (`02.3`)

#### A. Sơ đồ Use Case Cấp 2: Quản lý tài khoản người dùng

- **File draw.io Cấp 2:** [UC_Cap2_02_03_Quan_Ly_Tai_Khoan_Nguoi_Dung.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_03_Quan_Ly_Tai_Khoan_Nguoi_Dung.drawio)

```mermaid
flowchart LR
    act_main["Quản trị viên"]
    subgraph SYS["CẤP 2 (02.3): QUẢN LÝ TÀI KHOẢN NGƯỜI DÙNG"]
        u1(["UC-02.3.1: Xem danh sách người dùng"])
        u2(["UC-02.3.2: Tạo tài khoản người dùng mới"])
        u3(["UC-02.3.3: Cập nhật thông tin tài khoản"])
        u4(["UC-02.3.4: Khóa tài khoản người dùng"])
        u5(["UC-02.3.5: Mở khóa tài khoản người dùng"])
        u6(["Tìm kiếm và lọc theo vai trò, trạng thái"])
        u7(["Nhập lý do khóa và đồng bộ trạng thái gia sư"])
    end
    act_main --- u1
    act_main --- u2
    act_main --- u3
    act_main --- u4
    act_main --- u5
    u6 -.->|«extend»| u1
    u4 -.->|«include»| u7
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_main actor;
    class u1,u2,u3,u4,u5,u6,u7 uc;
```

**Quan hệ phụ thuộc trên sơ đồ Cấp 2:**
- «extend»: Tìm kiếm và lọc theo vai trò, trạng thái → Xem danh sách người dùng
- «include»: Khóa tài khoản người dùng → Nhập lý do khóa và đồng bộ trạng thái gia sư

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-02.3.1: Xem danh sách người dùng

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.3.1` |
| **Tên Use Case** | Xem danh sách người dùng |
| **Mục tiêu** | Quản trị viên xem toàn bộ danh sách tài khoản trong hệ thống (Phụ huynh, Gia sư, Quản trị viên) kèm trạng thái hoạt động. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Quản trị viên đã đăng nhập vào cổng Quản trị. |
| **Kích hoạt (Trigger)** | Quản trị viên chọn mục 'Quản lý người dùng' trên thanh điều hướng Admin. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên chọn menu 'Quản lý người dùng'.<br>2. Hệ thống tải danh sách tài khoản sắp xếp theo thời gian tạo mới nhất.<br>3. Quản trị viên theo dõi các cột thông tin.<br>4. Hệ thống hiển thị Họ tên, Email, Số điện thoại, Vai trò, Ngày tạo và Trạng thái hoạt động/bị khóa. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: [«extend» Tìm kiếm và lọc theo vai trò, trạng thái] Quản trị viên nhập từ khóa (tên/email/SĐT) hoặc chọn bộ lọc Vai trò (Phụ huynh/Gia sư/Admin), Trạng thái (Hoạt động/Đã khóa) → Hệ thống lọc và cập nhật ngay danh sách khớp tiêu chí. |
| **Luồng ngoại lệ** | **4.1** *(Tại bước 4)*: Không có tài khoản nào khớp bộ lọc → Hiển thị thông báo không tìm thấy bản ghi phù hợp. |
| **Quy tắc áp dụng** | - Danh sách hỗ trợ phân trang và tìm kiếm không phân biệt chữ hoa/chữ thường. |
| **Hậu điều kiện** | Danh sách tài khoản người dùng được hiển thị dạng bảng rõ ràng có phân trang. |

##### UC-02.3.2: Tạo tài khoản người dùng mới

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.3.2` |
| **Tên Use Case** | Tạo tài khoản người dùng mới |
| **Mục tiêu** | Quản trị viên chủ động khởi tạo tài khoản mới cho Phụ huynh, Gia sư hoặc Quản trị viên trực tiếp từ hệ thống CRM. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Quản trị viên đã đăng nhập hợp lệ. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Thêm người dùng' tại màn hình Quản lý người dùng. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên bấm nút 'Thêm người dùng'.<br>2. Hệ thống mở biểu mẫu tạo tài khoản mới.<br>3. Quản trị viên chọn Vai trò và nhập Họ tên, Email, Số điện thoại, Mật khẩu khởi tạo.<br>4. Hệ thống kiểm tra email không trùng lặp và các trường bắt buộc hợp lệ.<br>5. Quản trị viên bấm xác nhận tạo tài khoản.<br>6. Hệ thống lưu tài khoản mới, khởi tạo hồ sơ tương ứng theo vai trò, ghi Audit Log và thông báo thành công. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Quản trị viên hủy biểu mẫu → Đóng cửa sổ và không lưu dữ liệu. |
| **Luồng ngoại lệ** | **4.1** *(Tại bước 4)*: Email đã tồn tại trên hệ thống → Báo lỗi trùng email và từ chối tạo.<br>**4.2** *(Tại bước 4)*: Thiếu trường bắt buộc hoặc mật khẩu không hợp lệ → Yêu cầu bổ sung đúng định dạng. |
| **Quy tắc áp dụng** | - Đây là kênh duy nhất hợp lệ để khởi tạo thêm tài khoản có vai trò Quản trị viên. |
| **Hậu điều kiện** | Tài khoản mới và hồ sơ theo vai trò tương ứng được tạo thành công, ghi nhận nhật ký hệ thống. |

##### UC-02.3.3: Cập nhật thông tin tài khoản

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.3.3` |
| **Tên Use Case** | Cập nhật thông tin tài khoản |
| **Mục tiêu** | Quản trị viên chỉnh sửa thông tin cơ bản (họ tên, số điện thoại, thông tin liên hệ) của tài khoản người dùng khi cần hỗ trợ. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Quản trị viên đã đăng nhập và tài khoản mục tiêu đang tồn tại. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Chỉnh sửa' tại một dòng tài khoản. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên chọn nút 'Chỉnh sửa' tại dòng người dùng tương ứng.<br>2. Hệ thống mở biểu mẫu điền sẵn thông tin hiện tại của tài khoản.<br>3. Quản trị viên chỉnh sửa thông tin cần thiết và bấm Lưu.<br>4. Hệ thống kiểm tra tính hợp lệ của dữ liệu nhập.<br>5. Hệ thống cập nhật dữ liệu tài khoản, ghi Audit Log đối chiếu trước–sau và làm mới bảng danh sách. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Quản trị viên đóng biểu mẫu mà không lưu → Giữ nguyên thông tin cũ. |
| **Luồng ngoại lệ** | **4.1** *(Tại bước 4)*: Dữ liệu cập nhật sai định dạng hoặc trùng email tài khoản khác → Từ chối lưu và hiển thị lỗi. |
| **Quy tắc áp dụng** | - Mọi thay đổi thông tin tài khoản do Quản trị viên thực hiện đều được lưu vết trong Audit Log. |
| **Hậu điều kiện** | Thông tin tài khoản được cập nhật và ghi nhận vào nhật ký kiểm toán. |

##### UC-02.3.4: Khóa tài khoản người dùng

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.3.4` |
| **Tên Use Case** | Khóa tài khoản người dùng |
| **Mục tiêu** | Quản trị viên vô hiệu hóa tạm thời hoặc vĩnh viễn tài khoản vi phạm quy định nhằm ngăn chặn đăng nhập và nhận lớp mới. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Quản trị viên đã đăng nhập; tài khoản mục tiêu đang hoạt động và không phải chính tài khoản Admin đang thao tác. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Khóa tài khoản' trên dòng người dùng đang hoạt động. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên bấm nút 'Khóa tài khoản' tại người dùng mục tiêu.<br>2. Hệ thống mở hộp thoại yêu cầu xác nhận và nhập lý do khóa [«include» Nhập lý do khóa và đồng bộ trạng thái gia sư].<br>3. Quản trị viên nhập lý do khóa tài khoản và bấm Xác nhận.<br>4. Hệ thống kiểm tra lý do không bỏ trống, cập nhật trạng thái tài khoản thành Đã khóa; nếu là Gia sư thì đồng bộ trạng thái hoạt động gia sư sang Bị khóa.<br>5. Hệ thống ghi nhận Audit Log, gửi thông báo liên quan và cập nhật trạng thái hiển thị trên bảng. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Quản trị viên bấm Hủy trên hộp thoại → Giữ nguyên trạng thái hoạt động của tài khoản. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Quản trị viên cố tự khóa tài khoản của chính mình → Chặn thao tác để tránh mất quyền quản trị.<br>**4.1** *(Tại bước 4)*: Bỏ trống lý do khóa → Yêu cầu nhập lý do rõ ràng mới cho xác nhận. |
| **Quy tắc áp dụng** | - Tài khoản bị khóa lập tức không thể đăng nhập lại vào hệ thống.<br>- Khóa tài khoản Gia sư tự động đồng bộ trạng thái hồ sơ gia sư để không xuất hiện trong gợi ý ghép lớp. |
| **Hậu điều kiện** | Tài khoản chuyển sang trạng thái Đã khóa; nếu là Gia sư thì đồng bộ trạng thái bị đình chỉ/cấm hoạt động. |

##### UC-02.3.5: Mở khóa tài khoản người dùng

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.3.5` |
| **Tên Use Case** | Mở khóa tài khoản người dùng |
| **Mục tiêu** | Quản trị viên khôi phục quyền truy cập cho tài khoản đã bị khóa trước đó sau khi người dùng khắc phục vi phạm. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Quản trị viên đã đăng nhập và tài khoản mục tiêu đang ở trạng thái Đã khóa. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Mở khóa' tại một tài khoản đang bị khóa. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên bấm nút 'Mở khóa' tại dòng người dùng đang bị khóa.<br>2. Hệ thống hiển thị hộp thoại xác nhận mở khóa tài khoản.<br>3. Quản trị viên xác nhận mở khóa.<br>4. Hệ thống chuyển trạng thái tài khoản sang Hoạt động, đồng bộ trạng thái hoạt động gia sư tương ứng (nếu là Gia sư) và ghi Audit Log.<br>5. Quản trị viên xem kết quả cập nhật.<br>6. Hệ thống thông báo mở khóa thành công và cập nhật trạng thái mới trên danh sách. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Quản trị viên hủy xác nhận → Giữ nguyên trạng thái Đã khóa. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Tài khoản đã được mở khóa từ trước → Thông báo trạng thái hiện tại đã hoạt động. |
| **Quy tắc áp dụng** | - Thao tác mở khóa được lưu đầy đủ vết kiểm toán trong Nhật ký hệ thống. |
| **Hậu điều kiện** | Tài khoản trở về trạng thái Hoạt động và được phép đăng nhập lại. |

---

### 3.2.4. Chức năng Thẩm định hồ sơ KYC lần đầu (`02.4`)

#### A. Sơ đồ Use Case Cấp 2: Thẩm định hồ sơ KYC lần đầu

- **File draw.io Cấp 2:** [UC_Cap2_02_04_Tham_Dinh_Ho_So_KYC_Lan_Dau.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_04_Tham_Dinh_Ho_So_KYC_Lan_Dau.drawio)

```mermaid
flowchart LR
    act_main["Quản trị viên"]
    subgraph SYS["CẤP 2 (02.4): THẨM ĐỊNH HỒ SƠ KYC LẦN ĐẦU"]
        u1(["UC-02.4.1: Xem danh sách hồ sơ gia sư chờ duyệt KYC"])
        u2(["UC-02.4.2: Xem chi tiết hồ sơ và minh chứng KYC"])
        u3(["UC-02.4.3: Phê duyệt hồ sơ KYC"])
        u4(["UC-02.4.4: Yêu cầu bổ sung hồ sơ theo phân mục"])
        u5(["UC-02.4.5: Từ chối hồ sơ KYC kèm lý do"])
        u6(["UC-02.4.6: Cập nhật trạng thái hoạt động gia sư"])
        u7(["Kiểm tra đủ 3 mục hồ sơ và minh chứng KYC"])
    end
    act_main --- u1
    act_main --- u2
    act_main --- u3
    act_main --- u4
    act_main --- u5
    act_main --- u6
    u3 -.->|«include»| u7
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_main actor;
    class u1,u2,u3,u4,u5,u6,u7 uc;
```

**Quan hệ phụ thuộc trên sơ đồ Cấp 2:**
- «include»: Phê duyệt hồ sơ KYC → Kiểm tra đủ 3 mục hồ sơ và minh chứng KYC

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-02.4.1: Xem danh sách hồ sơ gia sư chờ duyệt KYC

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.4.1` |
| **Tên Use Case** | Xem danh sách hồ sơ gia sư chờ duyệt KYC |
| **Mục tiêu** | Quản trị viên xem danh sách các hồ sơ gia sư đăng ký mới đang chờ kiểm duyệt KYC, cần bổ sung hoặc đã xử lý. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Quản trị viên đã đăng nhập vào cổng Quản trị. |
| **Kích hoạt (Trigger)** | Quản trị viên chọn mục 'Duyệt hồ sơ KYC' trên thanh điều hướng Admin. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên chọn menu 'Duyệt hồ sơ KYC'.<br>2. Hệ thống tải danh sách hồ sơ gia sư ưu tiên hiển thị nhóm Chờ duyệt KYC lên đầu.<br>3. Quản trị viên lọc hoặc duyệt qua từng hồ sơ.<br>4. Hệ thống hiển thị họ tên gia sư, trình độ, các môn đăng ký, điểm Karma, trạng thái KYC và thời điểm nộp hồ sơ. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Quản trị viên lọc theo trạng thái (Chờ duyệt, Cần bổ sung, Đã duyệt, Từ chối) → Hiển thị đúng nhóm hồ sơ tương ứng. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Không có hồ sơ nào đang chờ duyệt → Hiển thị thông báo danh sách trống. |
| **Quy tắc áp dụng** | - Chỉ hồ sơ gia sư đã hoàn tất nộp duyệt KYC mới xuất hiện trong hàng đợi thẩm định. |
| **Hậu điều kiện** | Hiển thị danh sách hồ sơ gia sư phân loại rõ theo trạng thái duyệt KYC. |

##### UC-02.4.2: Xem chi tiết hồ sơ và minh chứng KYC

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.4.2` |
| **Tên Use Case** | Xem chi tiết hồ sơ và minh chứng KYC |
| **Mục tiêu** | Quản trị viên mở xem toàn bộ thông tin cá nhân, môn dạy, lịch rảnh và phóng to kiểm tra các ảnh giấy tờ CCCD, thẻ sinh viên, bằng cấp của gia sư. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Quản trị viên đã đăng nhập và hồ sơ gia sư tồn tại. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm vào một hồ sơ gia sư trong danh sách duyệt KYC. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên chọn một hồ sơ gia sư từ danh sách.<br>2. Hệ thống tải chi tiết thông tin cá nhân, chuyên môn, danh sách môn dạy, lịch rảnh và bộ ảnh minh chứng KYC.<br>3. Quản trị viên kiểm tra đối chiếu từng mục và phóng to ảnh giấy tờ.<br>4. Hệ thống hiển thị trực quan ảnh CCCD mặt trước/sau, ảnh đại diện, bằng cấp/thẻ sinh viên cùng checklist tình trạng đủ 3 mục. |
| **Luồng thay thế** | **2.1** *(Tại bước 2)*: Gia sư từng bị yêu cầu bổ sung trước đó → Hiển thị kèm ghi chú phản hồi của các lần thẩm định trước. |
| **Luồng ngoại lệ** | **4.1** *(Tại bước 4)*: Ảnh minh chứng bị lỗi tải → Hiển thị cảnh báo ảnh không khả dụng để Quản trị viên yêu cầu bổ sung. |
| **Quy tắc áp dụng** | - Hồ sơ hiển thị theo cấu trúc 3 phân mục rõ ràng giúp kiểm tra nhanh tiêu chuẩn KYC. |
| **Hậu điều kiện** | Hiển thị đầy đủ 3 phân mục hồ sơ và toàn bộ ảnh minh chứng rõ nét để thẩm định. |

##### UC-02.4.3: Phê duyệt hồ sơ KYC

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.4.3` |
| **Tên Use Case** | Phê duyệt hồ sơ KYC |
| **Mục tiêu** | Quản trị viên xác nhận hồ sơ gia sư đạt yêu cầu, chính thức cấp quyền ứng tuyển và nhận lớp trên hệ thống. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Hồ sơ gia sư đang ở trạng thái Chờ duyệt KYC. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Phê duyệt KYC' trong màn hình chi tiết hồ sơ. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên bấm nút 'Phê duyệt KYC' và xác nhận thao tác.<br>2. Hệ thống thực hiện [«include» Kiểm tra đủ 3 mục hồ sơ và minh chứng KYC].<br>3. Hệ thống cập nhật trạng thái KYC thành Đã duyệt, kích hoạt trạng thái gia sư Đang hoạt động, gửi thông báo cho gia sư và ghi Audit Log.<br>4. Quản trị viên xem kết quả phê duyệt.<br>5. Hệ thống hiển thị thông báo phê duyệt thành công và cập nhật trạng thái hồ sơ. |
| **Luồng thay thế** | **1.1** *(Tại bước 1)*: Quản trị viên ghi thêm nhận xét thẩm định tùy chọn trước khi xác nhận → Hệ thống lưu ghi chú kèm thời gian và người duyệt. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Hồ sơ bị thiếu bất kỳ phân mục hoặc minh chứng KYC bắt buộc nào → Chặn phê duyệt và thông báo rõ mục còn thiếu. |
| **Quy tắc áp dụng** | - Sau khi được phê duyệt KYC lần đầu, mọi chỉnh sửa hồ sơ về sau của gia sư tự động đi qua luồng Maker-Checker. |
| **Hậu điều kiện** | Hồ sơ chuyển sang trạng thái Đã duyệt KYC, gia sư được kích hoạt hoạt động và nhận thông báo chúc mừng. |

##### UC-02.4.4: Yêu cầu bổ sung hồ sơ theo phân mục

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.4.4` |
| **Tên Use Case** | Yêu cầu bổ sung hồ sơ theo phân mục |
| **Mục tiêu** | Quản trị viên trả lại hồ sơ KYC khi có ảnh mờ hoặc thiếu thông tin, ghi rõ từng phân mục cần gia sư sửa và nộp lại. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Hồ sơ gia sư đang ở trạng thái Chờ duyệt KYC. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Yêu cầu bổ sung' trên màn hình chi tiết hồ sơ KYC. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên bấm nút 'Yêu cầu bổ sung'.<br>2. Hệ thống mở hộp thoại chọn phân mục cần chỉnh sửa và ô nhập ghi chú hướng dẫn chi tiết.<br>3. Quản trị viên chọn phân mục thiếu/sai (thông tin cá nhân, môn/lịch, ảnh giấy tờ), nhập ghi chú và xác nhận.<br>4. Hệ thống kiểm tra ghi chú không bỏ trống.<br>5. Hệ thống cập nhật trạng thái KYC thành Cần bổ sung, mở khóa cho gia sư chỉnh sửa lại hồ sơ, gửi thông báo chi tiết cho gia sư và ghi Audit Log. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Quản trị viên chọn nhiều phân mục cùng lúc → Hệ thống gắn toàn bộ danh sách mục cần sửa để gia sư thấy rõ trên giao diện. |
| **Luồng ngoại lệ** | **4.1** *(Tại bước 4)*: Bỏ trống nội dung yêu cầu bổ sung → Báo lỗi và yêu cầu ghi rõ hướng dẫn để gia sư biết cần sửa gì. |
| **Quy tắc áp dụng** | - Gia sư ở trạng thái Cần bổ sung có thể chỉnh sửa lại hồ sơ và nộp duyệt lại nhiều lần cho đến khi đạt chuẩn. |
| **Hậu điều kiện** | Hồ sơ chuyển sang trạng thái Cần bổ sung kèm ghi chú cụ thể gửi tới gia sư. |

##### UC-02.4.5: Từ chối hồ sơ KYC kèm lý do

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.4.5` |
| **Tên Use Case** | Từ chối hồ sơ KYC kèm lý do |
| **Mục tiêu** | Quản trị viên từ chối hồ sơ gia sư không đáp ứng tiêu chuẩn chất lượng hoặc có dấu hiệu giấy tờ không hợp lệ. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Hồ sơ gia sư đang ở trạng thái Chờ duyệt KYC. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Từ chối hồ sơ' trong màn hình thẩm định KYC. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên bấm nút 'Từ chối hồ sơ'.<br>2. Hệ thống mở hộp thoại yêu cầu nhập lý do từ chối.<br>3. Quản trị viên nhập lý do từ chối chi tiết và bấm Xác nhận.<br>4. Hệ thống kiểm tra lý do không để trống.<br>5. Hệ thống cập nhật trạng thái KYC thành Bị từ chối, lưu lý do, gửi thông báo cho gia sư và ghi Audit Log. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Quản trị viên hủy hộp thoại → Giữ nguyên trạng thái Chờ duyệt. |
| **Luồng ngoại lệ** | **4.1** *(Tại bước 4)*: Không nhập lý do từ chối → Chặn xác nhận và nhắc nhập lý do bắt buộc. |
| **Quy tắc áp dụng** | - Gia sư bị từ chối KYC không thể ứng tuyển lớp và không xuất hiện trong kết quả Smart Matching. |
| **Hậu điều kiện** | Hồ sơ chuyển sang trạng thái Bị từ chối và thông báo rõ lý do cho gia sư. |

##### UC-02.4.6: Cập nhật trạng thái hoạt động gia sư

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.4.6` |
| **Tên Use Case** | Cập nhật trạng thái hoạt động gia sư |
| **Mục tiêu** | Quản trị viên chuyển đổi trạng thái hoạt động của gia sư (Đang hoạt động, Tạm ngưng, Cấm hoạt động) khi điều hành nghiệp vụ. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Quản trị viên đã đăng nhập và hồ sơ gia sư đã tồn tại. |
| **Kích hoạt (Trigger)** | Quản trị viên chọn đổi trạng thái hoạt động tại hồ sơ gia sư. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên chọn trạng thái hoạt động mới mong muốn cho gia sư.<br>2. Hệ thống hiển thị hộp thoại xác nhận thay đổi trạng thái (và ô ghi chú lý do nếu đình chỉ/cấm).<br>3. Quản trị viên xác nhận cập nhật trạng thái.<br>4. Hệ thống lưu trạng thái hoạt động mới của gia sư, ghi Audit Log và gửi thông báo cho gia sư. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Chuyển từ Tạm ngưng về Đang hoạt động → Gia sư được phép ứng tuyển lại nếu đã duyệt KYC và Karma ≥ 40. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Cố kích hoạt Đang hoạt động cho gia sư chưa vượt qua duyệt KYC → Cảnh báo phải hoàn tất duyệt KYC trước. |
| **Quy tắc áp dụng** | - Gia sư ở trạng thái Tạm ngưng hoặc Bị cấm không thể nộp đơn ứng tuyển và không được đề xuất ghép lớp mới. |
| **Hậu điều kiện** | Trạng thái hoạt động của gia sư được cập nhật và phản ánh ngay vào khả năng nhận lớp. |

---

### 3.2.5. Chức năng Thẩm định yêu cầu chỉnh sửa hồ sơ (Maker-Checker) (`02.5`)

#### A. Sơ đồ Use Case Cấp 2: Thẩm định yêu cầu chỉnh sửa hồ sơ (Maker-Checker)

- **File draw.io Cấp 2:** [UC_Cap2_02_05_Tham_Dinh_Yeu_Cau_Sua_Ho_So.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_05_Tham_Dinh_Yeu_Cau_Sua_Ho_So.drawio)

```mermaid
flowchart LR
    act_main["Quản trị viên"]
    subgraph SYS["CẤP 2 (02.5): THẨM ĐỊNH YÊU CẦU CHỈNH SỬA HỒ SƠ (MAKER-CHECKER)"]
        u1(["UC-02.5.1: Xem lịch sử phiên bản cập nhật hồ sơ"])
        u2(["UC-02.5.2: Đối chiếu thay đổi giữa bản cũ và bản mới"])
        u3(["UC-02.5.3: Phê duyệt bản cập nhật hồ sơ"])
        u4(["UC-02.5.4: Từ chối bản cập nhật kèm lý do"])
        u5(["Áp dụng đồng bộ hồ sơ, môn dạy và lịch rảnh"])
        u6(["Giữ nguyên hồ sơ đã duyệt hiện tại"])
    end
    act_main --- u1
    act_main --- u2
    act_main --- u3
    act_main --- u4
    u3 -.->|«include»| u5
    u4 -.->|«include»| u6
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_main actor;
    class u1,u2,u3,u4,u5,u6 uc;
```

**Quan hệ phụ thuộc trên sơ đồ Cấp 2:**
- «include»: Phê duyệt bản cập nhật hồ sơ → Áp dụng đồng bộ hồ sơ, môn dạy và lịch rảnh
- «include»: Từ chối bản cập nhật kèm lý do → Giữ nguyên hồ sơ đã duyệt hiện tại

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-02.5.1: Xem lịch sử phiên bản cập nhật hồ sơ

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.5.1` |
| **Tên Use Case** | Xem lịch sử phiên bản cập nhật hồ sơ |
| **Mục tiêu** | Quản trị viên theo dõi danh sách toàn bộ các yêu cầu chỉnh sửa hồ sơ (Maker-Checker) do gia sư đã duyệt KYC gửi lên cùng lịch sử các phiên bản trước đó. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Quản trị viên đã đăng nhập vào cổng Quản trị. |
| **Kích hoạt (Trigger)** | Quản trị viên mở tab 'Yêu cầu chỉnh sửa hồ sơ (Maker-Checker)' trong màn hình Duyệt KYC. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên chọn tab 'Yêu cầu chỉnh sửa hồ sơ'.<br>2. Hệ thống tải danh sách các yêu cầu chỉnh sửa hồ sơ ưu tiên nhóm Chờ duyệt lên trên.<br>3. Quản trị viên xem tổng quan các phiên bản cập nhật.<br>4. Hệ thống hiển thị tên gia sư, số lượng trường thay đổi, thời gian gửi yêu cầu và trạng thái xử lý. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Xem lịch sử phiên bản của riêng một gia sư cụ thể → Hệ thống liệt kê theo thứ tự thời gian tất cả các lần gia sư đã xin cập nhật hồ sơ. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Không có yêu cầu chỉnh sửa nào đang chờ duyệt → Hiển thị trạng thái trống. |
| **Quy tắc áp dụng** | - Mọi phiên bản yêu cầu chỉnh sửa đều được lưu trữ lâu dài để phục vụ đối chiếu và kiểm toán. |
| **Hậu điều kiện** | Hiển thị danh sách yêu cầu chỉnh sửa kèm trạng thái (Chờ duyệt, Đã duyệt, Từ chối) và thời điểm gửi. |

##### UC-02.5.2: Đối chiếu thay đổi giữa bản cũ và bản mới

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.5.2` |
| **Tên Use Case** | Đối chiếu thay đổi giữa bản cũ và bản mới |
| **Mục tiêu** | Quản trị viên so sánh trực quan từng trường thông tin, môn dạy, lịch rảnh và ảnh giấy tờ giữa bản hồ sơ đang áp dụng (cũ) và bản đề xuất cập nhật (mới). |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Yêu cầu chỉnh sửa hồ sơ tồn tại trên hệ thống. |
| **Kích hoạt (Trigger)** | Quản trị viên chọn xem chi tiết một yêu cầu chỉnh sửa hồ sơ. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên mở chi tiết một yêu cầu chỉnh sửa hồ sơ.<br>2. Hệ thống tải song song dữ liệu hồ sơ đã duyệt hiện hành và dữ liệu bản đề xuất mới.<br>3. Quản trị viên kiểm tra từng mục có thay đổi.<br>4. Hệ thống làm nổi bật các trường bị chỉnh sửa (thông tin cá nhân, môn dạy thêm/bớt, khung lịch rảnh thêm/bớt, ảnh minh chứng mới) để Quản trị viên thẩm định nhanh. |
| **Luồng thay thế** | **4.1** *(Tại bước 4)*: Không có thay đổi ở một nhóm mục (ví dụ không đổi ảnh giấy tờ) → Hiển thị trạng thái 'Không thay đổi' cho nhóm đó. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Yêu cầu chỉnh sửa đã bị gia sư rút lại trước khi mở → Thông báo yêu cầu không còn ở trạng thái chờ duyệt. |
| **Quy tắc áp dụng** | - Đối chiếu trực tiếp giúp ngăn chặn gia sư tự ý sửa sai thông tin định danh hoặc trình độ sau khi đã vượt qua KYC. |
| **Hậu điều kiện** | Hiển thị bảng so sánh đối chiếu trực quan bản cũ – bản mới cho mọi mục có thay đổi. |

##### UC-02.5.3: Phê duyệt bản cập nhật hồ sơ

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.5.3` |
| **Tên Use Case** | Phê duyệt bản cập nhật hồ sơ |
| **Mục tiêu** | Quản trị viên chấp thuận bản đề xuất chỉnh sửa hồ sơ của gia sư để áp dụng đồng bộ sang hồ sơ chính thức. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Yêu cầu chỉnh sửa đang ở trạng thái Chờ duyệt. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Phê duyệt cập nhật' sau khi đối chiếu bản cũ – bản mới. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên bấm nút 'Phê duyệt cập nhật' và xác nhận.<br>2. Hệ thống thực hiện [«include» Áp dụng đồng bộ hồ sơ, môn dạy và lịch rảnh] trong một giao dịch dữ liệu thống nhất.<br>3. Hệ thống đánh dấu yêu cầu là Đã duyệt, ghi nhận người duyệt/thời điểm duyệt, ghi Audit Log và gửi thông báo thành công cho gia sư. |
| **Luồng thay thế** | **1.1** *(Tại bước 1)*: Quản trị viên nhập thêm ghi chú phản hồi → Lưu ghi chú kèm lịch sử phiên bản. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Yêu cầu đã được xử lý bởi Quản trị viên khác hoặc gia sư đã rút trước đó → Báo xung đột trạng thái và không áp dụng trùng. |
| **Quy tắc áp dụng** | - Việc đồng bộ thông tin hồ sơ, danh sách môn dạy và khung giờ rảnh diễn ra đồng thời; nếu có lỗi thì hủy toàn bộ để tránh lệch dữ liệu. |
| **Hậu điều kiện** | Toàn bộ thông tin mới (hồ sơ, môn dạy, lịch rảnh, ảnh) được áp dụng đồng bộ vào hồ sơ chính thức của gia sư. |

##### UC-02.5.4: Từ chối bản cập nhật kèm lý do

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-02.5.4` |
| **Tên Use Case** | Từ chối bản cập nhật kèm lý do |
| **Mục tiêu** | Quản trị viên từ chối yêu cầu chỉnh sửa hồ sơ không hợp lệ mà không làm ảnh hưởng đến hồ sơ đã duyệt đang hoạt động của gia sư. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Yêu cầu chỉnh sửa đang ở trạng thái Chờ duyệt. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Từ chối cập nhật' trên màn hình đối chiếu Maker-Checker. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên bấm nút 'Từ chối cập nhật'.<br>2. Hệ thống mở hộp thoại yêu cầu nhập lý do từ chối.<br>3. Quản trị viên nhập lý do từ chối cụ thể và xác nhận.<br>4. Hệ thống thực hiện [«include» Giữ nguyên hồ sơ đã duyệt hiện tại], đồng thời cập nhật trạng thái yêu cầu thành Từ chối.<br>5. Hệ thống ghi Audit Log và gửi thông báo kèm lý do từ chối tới gia sư. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Quản trị viên hủy thao tác → Yêu cầu vẫn giữ trạng thái Chờ duyệt. |
| **Luồng ngoại lệ** | **3.2** *(Tại bước 3)*: Không nhập lý do từ chối → Báo lỗi yêu cầu điền lý do bắt buộc. |
| **Quy tắc áp dụng** | - Từ chối bản cập nhật Maker-Checker tuyệt đối không khóa hay ảnh hưởng đến các lớp gia sư đang giảng dạy bình thường. |
| **Hậu điều kiện** | Yêu cầu chuyển sang trạng thái Từ chối; hồ sơ chính thức hiện hành của gia sư vẫn được bảo toàn nguyên vẹn. |

---

## 3.3. PHÂN HỆ 03: QUẢN LÝ TUYỂN CHỌN, GHÉP LỚP VÀ DẠY THỬ

### 3.3.0. Sơ đồ Use Case Cấp 1: Phân hệ Quản lý tuyển chọn, ghép lớp và dạy thử

- **File draw.io Cấp 1:** [03_UC_Cap1_Tuyen_Chon_Ghep_Lop_Va_Day_Thu.drawio](drawio/use_case/Cap_1_Phan_He/03_UC_Cap1_Tuyen_Chon_Ghep_Lop_Va_Day_Thu.drawio) *(chỉ gồm các cụm chức năng con, không CRUD/`«include»`/`«extend»`)*

```mermaid
flowchart LR
    act_parent["Phụ huynh"]
    act_tutor["Gia sư"]
    act_admin["Quản trị viên"]
    subgraph SYS["PHÂN HỆ 03: QUẢN LÝ TUYỂN CHỌN, GHÉP LỚP VÀ DẠY THỬ"]
        uc_1(["Quản lý yêu cầu tìm gia sư và dạy thử"])
        uc_2(["Quản lý ứng tuyển, nộp cọc và dạy thử"])
        uc_3(["Kiểm duyệt và đăng tin tuyển gia sư"])
        uc_4(["Gợi ý Smart Matching và ghép gia sư"])
        uc_5(["Đối soát cọc và phân xử dạy thử"])
    end
    act_parent --- uc_1
    act_tutor --- uc_2
    act_admin --- uc_3
    act_admin --- uc_4
    act_admin --- uc_5
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_parent,act_tutor,act_admin actor;
    class uc_1,uc_2,uc_3,uc_4,uc_5 uc;
```

---

### 3.3.1. Chức năng Quản lý yêu cầu tìm gia sư và dạy thử (`03.1`)

#### A. Sơ đồ Use Case Cấp 2: Quản lý yêu cầu tìm gia sư và dạy thử

- **File draw.io Cấp 2:** [UC_Cap2_03_01_Yeu_Cau_Tim_Gia_Su_Va_Day_Thu.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_01_Yeu_Cau_Tim_Gia_Su_Va_Day_Thu.drawio)

```mermaid
flowchart LR
    act_main["Phụ huynh"]
    subgraph SYS["CẤP 2 (03.1): QUẢN LÝ YÊU CẦU TÌM GIA SƯ VÀ DẠY THỬ"]
        u1(["UC-03.1.1: Tạo yêu cầu tìm gia sư"])
        u2(["UC-03.1.2: Chỉnh sửa và gửi duyệt bản nháp"])
        u3(["UC-03.1.3: Theo dõi tiến trình yêu cầu"])
        u4(["UC-03.1.4: Hủy yêu cầu tìm gia sư"])
        u5(["UC-03.1.5: Phản hồi hồ sơ gia sư đề xuất"])
        u6(["UC-03.1.6: Thỏa thuận lịch dạy thử"])
        u7(["UC-03.1.7: Đánh giá buổi dạy thử và đề xuất lịch chính thức"])
        u8(["Lưu bản nháp yêu cầu"])
        u9(["Kiểm tra trùng môn và trùng lịch của con"])
        u10(["Tự động lập phiếu hoàn cọc nếu đã cọc"])
        u11(["Từ chối gia sư đề xuất kèm lý do"])
        u12(["Đồng ý lịch dạy thử gia sư đề xuất đổi"])
    end
    act_main --- u1
    act_main --- u2
    act_main --- u3
    act_main --- u4
    act_main --- u5
    act_main --- u6
    act_main --- u7
    u8 -.->|«extend»| u1
    u1 -.->|«include»| u9
    u2 -.->|«include»| u9
    u10 -.->|«extend»| u4
    u11 -.->|«extend»| u5
    u12 -.->|«extend»| u6
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_main actor;
    class u1,u2,u3,u4,u5,u6,u7,u8,u9,u10,u11,u12 uc;
```

**Quan hệ phụ thuộc trên sơ đồ Cấp 2:**
- «extend»: Lưu bản nháp yêu cầu → Tạo yêu cầu tìm gia sư
- «include»: Tạo yêu cầu tìm gia sư → Kiểm tra trùng môn và trùng lịch của con
- «include»: Chỉnh sửa và gửi duyệt bản nháp → Kiểm tra trùng môn và trùng lịch của con
- «extend»: Tự động lập phiếu hoàn cọc nếu đã cọc → Hủy yêu cầu tìm gia sư
- «extend»: Từ chối gia sư đề xuất kèm lý do → Phản hồi hồ sơ gia sư đề xuất
- «extend»: Đồng ý lịch dạy thử gia sư đề xuất đổi → Thỏa thuận lịch dạy thử

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-03.1.1: Tạo yêu cầu tìm gia sư

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.1.1` |
| **Tên Use Case** | Tạo yêu cầu tìm gia sư |
| **Mục tiêu** | Phụ huynh đăng mới yêu cầu tìm gia sư cho một hồ sơ con cụ thể gồm môn học, khối lớp, lịch học dự kiến, học phí/buổi, hình thức học và yêu cầu ưu tiên về gia sư. |
| **Tác nhân chính** | Phụ huynh |
| **Tiền điều kiện** | Phụ huynh đã đăng nhập và đã tạo ít nhất 1 hồ sơ con. |
| **Kích hoạt (Trigger)** | Phụ huynh chọn mục 'Đăng tìm gia sư' trên Cổng Phụ huynh. |
| **Luồng chính (Basic Flow)** | 1. Phụ huynh chọn hồ sơ con và nhập Môn học, Khối lớp, Số buổi/tuần, Khung lịch mong muốn, Học phí/buổi, Hình thức học (Tại nhà/Trực tuyến) và yêu cầu gia sư.<br>2. Hệ thống kiểm tra đầy đủ trường bắt buộc và hợp lệ về học phí, số buổi, khung giờ.<br>3. Phụ huynh bấm 'Gửi yêu cầu tìm gia sư'.<br>4. Hệ thống thực hiện [«include» Kiểm tra trùng môn và trùng lịch của con] so với các lớp đang học và các yêu cầu đang mở khác của cùng học sinh.<br>5. Hệ thống lưu yêu cầu ở trạng thái Chờ Quản trị viên kiểm duyệt, gửi thông báo tới Admin và chuyển tới danh sách theo dõi. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: [«extend» Lưu bản nháp yêu cầu] Phụ huynh chưa muốn gửi ngay nên bấm 'Lưu bản nháp' → Hệ thống lưu yêu cầu ở trạng thái Bản nháp (chưa gửi Admin) để chỉnh sửa tiếp sau. |
| **Luồng ngoại lệ** | **1.1** *(Tại bước 1)*: Phụ huynh chưa tạo hồ sơ con nào → Nhắc chuyển sang tạo hồ sơ con trước.<br>**4.1** *(Tại bước 4)*: Học sinh đã có lớp đang học hoặc yêu cầu đang mở trùng cùng môn học hoặc trùng khung giờ → Chặn gửi yêu cầu và thông báo cụ thể lớp/yêu cầu bị trùng. |
| **Quy tắc áp dụng** | - Hệ thống chặn tạo trùng môn đang học hoặc trùng khung giờ của cùng một học sinh.<br>- Tiền cọc cam kết dự kiến của gia sư được hệ thống tự tính bằng 40% × (Học phí/buổi × Số buổi/tuần × 4 tuần). |
| **Hậu điều kiện** | Yêu cầu tìm gia sư mới được tạo ở trạng thái Chờ duyệt (hoặc Bản nháp) kèm ước tính mức cọc và thông báo cho Quản trị viên. |

##### UC-03.1.2: Chỉnh sửa và gửi duyệt bản nháp

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.1.2` |
| **Tên Use Case** | Chỉnh sửa và gửi duyệt bản nháp |
| **Mục tiêu** | Phụ huynh cập nhật lại thông tin các yêu cầu đang lưu ở trạng thái Bản nháp và gửi chính thức lên hệ thống kiểm duyệt. |
| **Tác nhân chính** | Phụ huynh |
| **Tiền điều kiện** | Yêu cầu thuộc quyền sở hữu của phụ huynh và đang ở trạng thái Bản nháp. |
| **Kích hoạt (Trigger)** | Phụ huynh chọn mở một yêu cầu ở trạng thái Bản nháp. |
| **Luồng chính (Basic Flow)** | 1. Phụ huynh mở yêu cầu ở trạng thái Bản nháp và chỉnh sửa các thông tin cần thiết.<br>2. Hệ thống hiển thị đầy đủ dữ liệu đã lưu trước đó.<br>3. Phụ huynh bấm 'Lưu và gửi duyệt'.<br>4. Hệ thống thực hiện [«include» Kiểm tra trùng môn và trùng lịch của con].<br>5. Hệ thống chuyển yêu cầu từ Bản nháp sang Chờ Quản trị viên duyệt và gửi thông báo cho Admin. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Phụ huynh chỉ bấm 'Lưu nháp' sau khi sửa → Cập nhật nội dung và giữ nguyên trạng thái Bản nháp. |
| **Luồng ngoại lệ** | **1.1** *(Tại bước 1)*: Yêu cầu không còn ở trạng thái Bản nháp → Không cho chỉnh sửa trực tiếp.<br>**4.1** *(Tại bước 4)*: Khung giờ/môn học mới sửa bị trùng với lịch của con → Báo lỗi xung đột và chặn gửi duyệt. |
| **Quy tắc áp dụng** | - Chỉ cho phép chỉnh sửa tự do khi yêu cầu còn ở trạng thái Bản nháp. |
| **Hậu điều kiện** | Nội dung bản nháp được cập nhật; nếu gửi duyệt thì chuyển sang trạng thái Chờ duyệt. |

##### UC-03.1.3: Theo dõi tiến trình yêu cầu

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.1.3` |
| **Tên Use Case** | Theo dõi tiến trình yêu cầu |
| **Mục tiêu** | Phụ huynh xem danh sách và trạng thái từng bước của các yêu cầu tìm gia sư (Bản nháp, Chờ duyệt, Đang tuyển, Chờ duyệt gia sư, Chờ cọc, Dạy thử, Đã mở lớp, Đã hủy). |
| **Tác nhân chính** | Phụ huynh |
| **Tiền điều kiện** | Phụ huynh đã đăng nhập. |
| **Kích hoạt (Trigger)** | Phụ huynh mở mục 'Yêu cầu tìm gia sư' trên Cổng Phụ huynh. |
| **Luồng chính (Basic Flow)** | 1. Phụ huynh mở màn hình 'Yêu cầu tìm gia sư'.<br>2. Hệ thống tải danh sách toàn bộ yêu cầu của gia đình kèm thông tin học sinh, môn học, học phí và trạng thái hiện hành.<br>3. Phụ huynh chọn xem chi tiết một yêu cầu.<br>4. Hệ thống hiển thị thanh tiến trình ghép lớp, thông tin gia sư được đề xuất (nếu có), lịch dạy thử và các thao tác khả dụng. |
| **Luồng thay thế** | **2.1** *(Tại bước 2)*: Lọc danh sách theo trạng thái (Đang xử lý, Hoàn tất, Đã hủy) → Hiển thị nhóm yêu cầu tương ứng. |
| **Luồng ngoại lệ** | **2.2** *(Tại bước 2)*: Gia đình chưa có yêu cầu nào → Hiển thị trạng thái trống cùng nút 'Đăng tìm gia sư'. |
| **Quy tắc áp dụng** | - Thông tin liên hệ gia sư chỉ mở đầy đủ sau khi gia sư hoàn tất nộp cọc cam kết và được Admin xác nhận. |
| **Hậu điều kiện** | Hiển thị chính xác tiến trình hiện tại cùng các nút hành động tương ứng với từng giai đoạn. |

##### UC-03.1.4: Hủy yêu cầu tìm gia sư

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.1.4` |
| **Tên Use Case** | Hủy yêu cầu tìm gia sư |
| **Mục tiêu** | Phụ huynh chủ động hủy yêu cầu tìm gia sư khi gia đình thay đổi kế hoạch trước khi lớp chính thức được mở. |
| **Tác nhân chính** | Phụ huynh |
| **Tiền điều kiện** | Yêu cầu chưa mở thành lớp chính thức và chưa bị hủy/từ chối trước đó. |
| **Kích hoạt (Trigger)** | Phụ huynh bấm nút 'Hủy yêu cầu' tại màn hình chi tiết yêu cầu. |
| **Luồng chính (Basic Flow)** | 1. Phụ huynh bấm nút 'Hủy yêu cầu', nhập lý do hủy và bấm Xác nhận.<br>2. Hệ thống kiểm tra yêu cầu đang ở trạng thái được phép hủy.<br>3. Hệ thống chuyển trạng thái yêu cầu sang Đã hủy, gỡ khỏi bảng tin tuyển và gửi thông báo cho Quản trị viên cùng gia sư liên quan. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: [«extend» Tự động lập phiếu hoàn cọc nếu đã cọc] Nếu gia sư được ghép đã nộp cọc và đã được xác nhận cọc → Hệ thống tự động khởi tạo Phiếu hoàn cọc 100% tiền cọc ở trạng thái Chờ chuyển khoản cho gia sư và thông báo Admin xử lý hoàn tiền. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Yêu cầu đã mở thành lớp chính thức → Chặn hủy yêu cầu và hướng dẫn dùng chức năng Yêu cầu hủy lớp ở Phân hệ 05. |
| **Quy tắc áp dụng** | - Hủy yêu cầu khi gia sư đã cọc nhưng không do lỗi gia sư luôn kích hoạt hoàn cọc 100% tự động nhằm bảo vệ quyền lợi gia sư. |
| **Hậu điều kiện** | Yêu cầu chuyển sang trạng thái Đã hủy; nếu gia sư đã nộp cọc thì tự động lập phiếu hoàn cọc 100%. |

##### UC-03.1.5: Phản hồi hồ sơ gia sư đề xuất

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.1.5` |
| **Tên Use Case** | Phản hồi hồ sơ gia sư đề xuất |
| **Mục tiêu** | Phụ huynh xem hồ sơ năng lực gia sư do Quản trị viên đề xuất ghép và quyết định chấp nhận để sang bước nộp cọc – dạy thử hoặc từ chối. |
| **Tác nhân chính** | Phụ huynh |
| **Tiền điều kiện** | Yêu cầu đang ở trạng thái Chờ phụ huynh duyệt gia sư đề xuất. |
| **Kích hoạt (Trigger)** | Phụ huynh nhận thông báo có gia sư được đề xuất và mở chi tiết yêu cầu. |
| **Luồng chính (Basic Flow)** | 1. Phụ huynh xem chi tiết hồ sơ gia sư được đề xuất (học vấn, kinh nghiệm, môn dạy, điểm đánh giá, điểm uy tín).<br>2. Hệ thống hiển thị đầy đủ hồ sơ năng lực đã qua thẩm định KYC (ẩn SĐT cá nhân cho tới khi nộp cọc).<br>3. Phụ huynh bấm 'Đồng ý chọn gia sư này' và xác nhận.<br>4. Hệ thống cập nhật trạng thái yêu cầu sang Chờ gia sư nộp cọc cam kết và gửi thông báo kèm hướng dẫn nộp cọc tới gia sư. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: [«extend» Từ chối gia sư đề xuất kèm lý do] Phụ huynh thấy gia sư chưa phù hợp, bấm 'Từ chối gia sư' và nhập lý do → Hệ thống ghi nhận lý do, gỡ gia sư đề xuất và thông báo Quản trị viên ghép gia sư khác. |
| **Luồng ngoại lệ** | **3.2** *(Tại bước 3)*: Chọn Từ chối nhưng để trống lý do → Yêu cầu nhập rõ lý do để Admin có căn cứ tìm gia sư thay thế phù hợp hơn. |
| **Quy tắc áp dụng** | - Chỉ sau khi Phụ huynh chấp thuận hồ sơ đề xuất thì gia sư mới tiến hành nộp cọc cam kết. |
| **Hậu điều kiện** | Hồ sơ gia sư được Phụ huynh chấp thuận (chuyển sang chờ gia sư nộp cọc) hoặc bị từ chối (trả về Admin ghép lại). |

##### UC-03.1.6: Thỏa thuận lịch dạy thử

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.1.6` |
| **Tên Use Case** | Thỏa thuận lịch dạy thử |
| **Mục tiêu** | Phụ huynh đề xuất thời gian buổi dạy thử với gia sư đã nộp cọc hoặc đồng ý với khung giờ dạy thử gia sư đề nghị đổi. |
| **Tác nhân chính** | Phụ huynh |
| **Tiền điều kiện** | Gia sư đã nộp cọc và được Quản trị viên xác nhận cọc thành công. |
| **Kích hoạt (Trigger)** | Phụ huynh mở mục 'Lịch dạy thử' sau khi gia sư đã hoàn tất nộp cọc. |
| **Luồng chính (Basic Flow)** | 1. Phụ huynh chọn ngày và khung giờ đề xuất cho buổi dạy thử cùng ghi chú địa điểm/liên kết học.<br>2. Hệ thống kiểm tra thời gian dạy thử hợp lệ (không nằm trong quá khứ) và không trùng lịch học khác của học sinh.<br>3. Phụ huynh bấm 'Gửi lịch dạy thử'.<br>4. Hệ thống lưu đề xuất lịch dạy thử và gửi thông báo cho gia sư xác nhận hoặc đề xuất giờ khác. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: [«extend» Đồng ý lịch dạy thử gia sư đề xuất đổi] Trường hợp gia sư bận và đề xuất lại một khung giờ khác, phụ huynh xem khung giờ đó và bấm 'Đồng ý lịch đề xuất' → Hệ thống chốt chính thức lịch dạy thử. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Chọn thời gian dạy thử trong quá khứ hoặc trùng khung giờ học hiện tại của con → Báo lỗi và yêu cầu chọn khung giờ khác. |
| **Quy tắc áp dụng** | - Lịch dạy thử chỉ được chốt khi có sự thống nhất của cả Phụ huynh và Gia sư. |
| **Hậu điều kiện** | Thời gian buổi dạy thử được hai bên thống nhất và khóa lịch dạy thử. |

##### UC-03.1.7: Đánh giá buổi dạy thử và đề xuất lịch chính thức

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.1.7` |
| **Tên Use Case** | Đánh giá buổi dạy thử và đề xuất lịch chính thức |
| **Mục tiêu** | Sau khi buổi dạy thử diễn ra, phụ huynh đánh giá kết quả ĐẠT (kèm đề xuất thời khóa biểu cố định hàng tuần và số buổi/tuần) hoặc KHÔNG ĐẠT (chuyển Admin phân xử). |
| **Tác nhân chính** | Phụ huynh |
| **Tiền điều kiện** | Buổi dạy thử đã được thực hiện và gia sư đã hoàn tất xác nhận buổi thử. |
| **Kích hoạt (Trigger)** | Phụ huynh mở màn hình đánh giá dạy thử sau khi gia sư xác nhận hoàn thành buổi dạy thử. |
| **Luồng chính (Basic Flow)** | 1. Phụ huynh xem nhận xét sau buổi thử của gia sư và chọn kết quả 'ĐẠT — Đồng ý mở lớp chính thức'.<br>2. Hệ thống hiển thị khung chọn lịch học cố định hàng tuần (thứ, khung giờ, số buổi/tuần, ngày bắt đầu).<br>3. Phụ huynh thiết lập thời khóa biểu chính thức đề xuất và bấm gửi.<br>4. Hệ thống kiểm tra khung lịch mới không trùng với các lớp khác của học sinh; lưu đề xuất và gửi thông báo cho gia sư chốt lớp 2 chiều. |
| **Luồng thay thế** | **1.1** *(Tại bước 1)*: Phụ huynh chọn kết quả 'KHÔNG ĐẠT' và nhập lý do cụ thể → Hệ thống ghi nhận phản hồi, tạm giữ tiền cọc và chuyển yêu cầu sang hàng đợi Quản trị viên phân xử dạy thử (UC-03.5.4 / UC-03.5.5). |
| **Luồng ngoại lệ** | **1.2** *(Tại bước 1)*: Đánh giá KHÔNG ĐẠT nhưng bỏ trống lý do → Yêu cầu nhập rõ lý do để Admin có căn cứ phân xử công bằng.<br>**4.1** *(Tại bước 4)*: Đánh giá ĐẠT nhưng chưa chọn khung giờ học cố định hoặc khung giờ bị trùng lịch con → Báo lỗi yêu cầu chỉnh lại lịch. |
| **Quy tắc áp dụng** | - Việc chốt mở lớp chính thức áp dụng cơ chế xác nhận 2 chiều (Phụ huynh đề xuất lịch cố định → Gia sư kiểm tra & xác nhận mở lớp). |
| **Hậu điều kiện** | Nếu ĐẠT: gửi đề xuất lịch học chính thức chờ gia sư xác nhận mở lớp; nếu KHÔNG ĐẠT: chuyển trạng thái chờ Quản trị viên phân xử lỗi. |

---

### 3.3.2. Chức năng Quản lý ứng tuyển, nộp cọc và dạy thử (`03.2`)

#### A. Sơ đồ Use Case Cấp 2: Quản lý ứng tuyển, nộp cọc và dạy thử

- **File draw.io Cấp 2:** [UC_Cap2_03_02_Ung_Tuyen_Nop_Coc_Va_Day_Thu.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_02_Ung_Tuyen_Nop_Coc_Va_Day_Thu.drawio)

```mermaid
flowchart LR
    act_main["Gia sư"]
    subgraph SYS["CẤP 2 (03.2): QUẢN LÝ ỨNG TUYỂN, NỘP CỌC VÀ DẠY THỬ"]
        u1(["UC-03.2.1: Xem bảng tin lớp tuyển công khai"])
        u2(["UC-03.2.2: Nộp đơn ứng tuyển lớp dạy"])
        u3(["UC-03.2.3: Theo dõi danh sách đơn đã ứng tuyển"])
        u4(["UC-03.2.4: Xem lớp được chọn và nộp cọc cam kết"])
        u5(["UC-03.2.5: Phản hồi lịch dạy thử"])
        u6(["UC-03.2.6: Xác nhận hoàn thành và nhận xét buổi thử"])
        u7(["UC-03.2.7: Xác nhận hoặc từ chối mở lớp chính thức"])
        u8(["Kiểm tra duyệt KYC, Karma và trùng lịch"])
        u9(["Tạo mã VietQR và tải biên lai cọc"])
        u10(["Từ chối phân công lớp"])
        u11(["Tự động lập phiếu hoàn cọc chênh lệch giảm buổi"])
    end
    act_main --- u1
    act_main --- u2
    act_main --- u3
    act_main --- u4
    act_main --- u5
    act_main --- u6
    act_main --- u7
    u2 -.->|«include»| u8
    u4 -.->|«include»| u9
    u10 -.->|«extend»| u4
    u11 -.->|«extend»| u7
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_main actor;
    class u1,u2,u3,u4,u5,u6,u7,u8,u9,u10,u11 uc;
```

**Quan hệ phụ thuộc trên sơ đồ Cấp 2:**
- «include»: Nộp đơn ứng tuyển lớp dạy → Kiểm tra duyệt KYC, Karma và trùng lịch
- «include»: Xem lớp được chọn và nộp cọc cam kết → Tạo mã VietQR và tải biên lai cọc
- «extend»: Từ chối phân công lớp → Xem lớp được chọn và nộp cọc cam kết
- «extend»: Tự động lập phiếu hoàn cọc chênh lệch giảm buổi → Xác nhận hoặc từ chối mở lớp chính thức

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-03.2.1: Xem bảng tin lớp tuyển công khai

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.2.1` |
| **Tên Use Case** | Xem bảng tin lớp tuyển công khai |
| **Mục tiêu** | Gia sư duyệt danh sách các lớp học đang tuyển gia sư do Quản trị viên duyệt đăng lên bảng tin kèm môn học, khối lớp, khu vực, học phí và mức cọc cam kết dự kiến. |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Gia sư đã đăng nhập vào Cổng Gia sư. |
| **Kích hoạt (Trigger)** | Gia sư chọn mục 'Danh sách lớp tuyển' trên Cổng Gia sư. |
| **Luồng chính (Basic Flow)** | 1. Gia sư mở mục 'Danh sách lớp tuyển'.<br>2. Hệ thống tải danh sách các yêu cầu đang ở trạng thái Đang tuyển công khai.<br>3. Gia sư xem thông tin chi tiết từng lớp (môn, khối, lịch dự kiến, học phí/buổi, khu vực, tiền cọc 40% dự kiến).<br>4. Hệ thống hiển thị rõ yêu cầu đầu vào của lớp (ẩn thông tin liên hệ cá nhân phụ huynh). |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Gia sư lọc theo môn học, khu vực hoặc hình thức dạy (Tại nhà/Trực tuyến) → Hiển thị ngay các lớp khớp điều kiện. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Hiện không có lớp tuyển nào đang mở → Hiển thị danh sách trống. |
| **Quy tắc áp dụng** | - Chỉ các yêu cầu đã được Quản trị viên duyệt đăng công khai mới hiển thị trên bảng tin lớp tuyển. |
| **Hậu điều kiện** | Hiển thị các lớp đang mở tuyển phù hợp kèm bộ lọc tìm kiếm. |

##### UC-03.2.2: Nộp đơn ứng tuyển lớp dạy

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.2.2` |
| **Tên Use Case** | Nộp đơn ứng tuyển lớp dạy |
| **Mục tiêu** | Gia sư gửi đơn đăng ký nhận dạy cho một lớp trên bảng tin tuyển kèm lời giới thiệu và mức độ sẵn sàng về lịch. |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Gia sư đã đăng nhập và lớp đang ở trạng thái Đang tuyển công khai. |
| **Kích hoạt (Trigger)** | Gia sư bấm nút 'Ứng tuyển ngay' tại một lớp trên bảng tin. |
| **Luồng chính (Basic Flow)** | 1. Gia sư bấm 'Ứng tuyển ngay' tại lớp quan tâm và nhập ghi chú/lời nhắn ứng tuyển.<br>2. Hệ thống thực hiện [«include» Kiểm tra duyệt KYC, Karma và trùng lịch].<br>3. Gia sư xác nhận nộp đơn ứng tuyển.<br>4. Hệ thống xác nhận gia sư đã duyệt KYC, trạng thái Đang hoạt động, Karma ≥ 40 và không trùng lịch dạy hiện tại; tạo bản ghi đơn ứng tuyển mới.<br>5. Hệ thống gửi thông báo tới Quản trị viên và chuyển trạng thái nút sang 'Đã ứng tuyển'. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Gia sư hủy biểu mẫu trước khi gửi → Không tạo đơn ứng tuyển. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Gia sư chưa được duyệt KYC hoặc đang bị khóa/tạm ngưng → Chặn ứng tuyển và yêu cầu hoàn tất KYC.<br>**2.2** *(Tại bước 2)*: Điểm tín nhiệm Karma của gia sư dưới 40/150 → Chặn ứng tuyển do tạm khóa nhận lớp mới.<br>**2.3** *(Tại bước 2)*: Khung giờ của lớp bị trùng với lớp gia sư đang giảng dạy hoặc gia sư đã nộp đơn cho lớp này trước đó → Từ chối ứng tuyển và nêu rõ lý do. |
| **Quy tắc áp dụng** | - Điều kiện cứng để ứng tuyển: Đã duyệt KYC + Trạng thái Hoạt động + Karma ≥ 40 + Không trùng lịch + Chưa ứng tuyển lớp đó. |
| **Hậu điều kiện** | Đơn ứng tuyển của gia sư được ghi nhận và hiển thị trong danh sách ứng viên cho Quản trị viên chọn ghép. |

##### UC-03.2.3: Theo dõi danh sách đơn đã ứng tuyển

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.2.3` |
| **Tên Use Case** | Theo dõi danh sách đơn đã ứng tuyển |
| **Mục tiêu** | Gia sư kiểm tra toàn bộ các lớp mình đã nộp đơn ứng tuyển cùng kết quả xét chọn (Chờ xét duyệt, Đã được chọn, Không được chọn). |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Gia sư đã đăng nhập. |
| **Kích hoạt (Trigger)** | Gia sư chọn mục 'Đơn đã ứng tuyển' trên Cổng Gia sư. |
| **Luồng chính (Basic Flow)** | 1. Gia sư mở mục 'Đơn đã ứng tuyển'.<br>2. Hệ thống tải danh sách toàn bộ đơn ứng tuyển của gia sư sắp xếp theo thời gian nộp mới nhất.<br>3. Gia sư theo dõi trạng thái từng đơn.<br>4. Hệ thống hiển thị mã lớp, môn học, học phí, ngày nộp đơn và kết quả xử lý hiện tại. |
| **Luồng thay thế** | **4.1** *(Tại bước 4)*: Đơn đã được chọn ghép → Hiển thị nút chuyển nhanh sang màn hình 'Lớp được chọn & Dạy thử'. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Chưa có đơn ứng tuyển nào → Hiển thị trạng thái trống và gợi ý mở Danh sách lớp tuyển. |
| **Quy tắc áp dụng** | - Gia sư chỉ xem được lịch sử đơn ứng tuyển của chính mình. |
| **Hậu điều kiện** | Hiển thị đầy đủ danh sách và trạng thái các đơn ứng tuyển đã gửi. |

##### UC-03.2.4: Xem lớp được chọn và nộp cọc cam kết

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.2.4` |
| **Tên Use Case** | Xem lớp được chọn và nộp cọc cam kết |
| **Mục tiêu** | Gia sư xem các lớp mình được đề xuất/Phụ huynh chấp thuận, quét mã VietQR chuyển khoản tiền cọc cam kết 40% học phí tháng đầu và tải lên ảnh biên lai chuyển khoản để Admin đối soát. |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Gia sư đã được Phụ huynh đồng ý chọn và yêu cầu đang ở trạng thái Chờ nộp cọc (hoặc bị từ chối biên lai cần nộp lại). |
| **Kích hoạt (Trigger)** | Gia sư mở mục 'Lớp được chọn & Dạy thử' khi có yêu cầu chờ nộp cọc. |
| **Luồng chính (Basic Flow)** | 1. Gia sư mở chi tiết lớp đang chờ nộp cọc.<br>2. Hệ thống thực hiện [«include» Tạo mã VietQR và tải biên lai cọc]: hiển thị số tiền cọc 40%, nội dung chuyển khoản chuẩn hóa và mã VietQR tài khoản nhận cọc của trung tâm.<br>3. Gia sư thực hiện chuyển khoản tiền cọc và tải lên ảnh chụp biên lai giao dịch.<br>4. Hệ thống kiểm tra định dạng tệp ảnh biên lai hợp lệ.<br>5. Gia sư bấm 'Xác nhận đã nộp cọc'.<br>6. Hệ thống lưu ảnh biên lai cùng thời điểm gửi, chuyển trạng thái chờ Quản trị viên đối soát và gửi thông báo tới Admin. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: [«extend» Từ chối phân công lớp] Gia sư không thể nhận lớp nữa nên bấm 'Từ chối nhận lớp' và nhập lý do → Hệ thống giải phóng lớp để Admin ghép gia sư khác; nếu từ chối sau khi Phụ huynh đã duyệt chọn thì tự động trừ 10 điểm Karma. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Quản trị viên chưa cấu hình tài khoản ngân hàng nhận cọc → Hiển thị cảnh báo liên hệ trung tâm.<br>**5.1** *(Tại bước 5)*: Chưa tải lên ảnh biên lai mà bấm xác nhận → Báo lỗi yêu cầu đính kèm ảnh biên lai chuyển khoản. |
| **Quy tắc áp dụng** | - Tiền cọc cam kết = 40% × (Học phí/buổi × Số buổi/tuần × 4 tuần).<br>- Từ chối nhận lớp sau khi Phụ huynh đã duyệt chọn bị trừ 10 điểm tín nhiệm Karma.<br>- Nếu biên lai bị Admin từ chối (mờ/sai số tiền), gia sư có thể tải lại biên lai mới ngay trên cùng màn hình. |
| **Hậu điều kiện** | Ảnh biên lai chuyển khoản cọc được gửi lên hệ thống, chuyển sang trạng thái Chờ Admin xác nhận cọc. |

##### UC-03.2.5: Phản hồi lịch dạy thử

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.2.5` |
| **Tên Use Case** | Phản hồi lịch dạy thử |
| **Mục tiêu** | Gia sư xem khung giờ dạy thử Phụ huynh đề xuất sau khi mở khóa liên hệ, chọn Đồng ý chốt lịch hoặc đề xuất một khung giờ thay thế khác. |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Tiền cọc của gia sư đã được Quản trị viên xác nhận thành công. |
| **Kích hoạt (Trigger)** | Gia sư nhận thông báo Phụ huynh gửi lịch dạy thử và mở chi tiết lớp dạy thử. |
| **Luồng chính (Basic Flow)** | 1. Gia sư xem thông tin liên hệ phụ huynh đã mở khóa và khung giờ dạy thử đề xuất.<br>2. Hệ thống hiển thị ngày giờ dạy thử, địa chỉ/liên kết học và SĐT phụ huynh.<br>3. Gia sư bấm 'Đồng ý lịch dạy thử'.<br>4. Hệ thống chốt chính thức lịch dạy thử và gửi thông báo xác nhận tới Phụ huynh. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Gia sư bận vào giờ Phụ huynh chọn → Bấm 'Đề xuất đổi giờ', chọn ngày giờ khác không trùng lịch và gửi lại cho Phụ huynh xem xét đồng ý. |
| **Luồng ngoại lệ** | **3.2** *(Tại bước 3)*: Giờ đề xuất đổi nằm trong quá khứ hoặc trùng với lịch dạy lớp khác của gia sư → Báo lỗi và yêu cầu chọn giờ khác. |
| **Quy tắc áp dụng** | - Số điện thoại và địa chỉ chi tiết của phụ huynh chỉ hiển thị sau khi Admin xác nhận đã nhận tiền cọc. |
| **Hậu điều kiện** | Lịch dạy thử được chốt chính thức hoặc gửi lại đề xuất đổi giờ chờ Phụ huynh đồng ý. |

##### UC-03.2.6: Xác nhận hoàn thành và nhận xét buổi thử

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.2.6` |
| **Tên Use Case** | Xác nhận hoàn thành và nhận xét buổi thử |
| **Mục tiêu** | Sau khi kết thúc buổi dạy thử, gia sư xác nhận đã hoàn thành buổi dạy thử và ghi nhận xét đánh giá học lực ban đầu của học sinh. |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Lịch dạy thử đã được hai bên chốt và buổi dạy thử đã diễn ra. |
| **Kích hoạt (Trigger)** | Gia sư bấm nút 'Xác nhận hoàn thành dạy thử' sau thời điểm dạy thử. |
| **Luồng chính (Basic Flow)** | 1. Gia sư mở màn hình buổi dạy thử và nhập nhận xét về học sinh, kế hoạch giảng dạy dự kiến.<br>2. Hệ thống kiểm tra nội dung nhận xét hợp lệ.<br>3. Gia sư bấm 'Xác nhận hoàn thành buổi thử'.<br>4. Hệ thống lưu nhận xét buổi thử, cập nhật trạng thái chờ Phụ huynh đánh giá và gửi thông báo nhắc Phụ huynh. |
| **Luồng thay thế** | **1.1** *(Tại bước 1)*: Gia sư bổ sung thêm đề xuất giáo trình phù hợp trong phần ghi chú → Lưu kèm để Phụ huynh xem cùng lúc đánh giá. |
| **Luồng ngoại lệ** | **3.1** *(Tại bước 3)*: Bấm xác nhận khi buổi dạy thử chưa đến giờ bắt đầu hoặc đã xác nhận trước đó → Báo lỗi trạng thái không hợp lệ. |
| **Quy tắc áp dụng** | - Nhận xét buổi thử của gia sư được lưu lại làm căn cứ nếu phát sinh phân xử dạy thử với Quản trị viên. |
| **Hậu điều kiện** | Buổi dạy thử được đánh dấu đã hoàn thành từ phía gia sư, mở quyền cho Phụ huynh đánh giá kết quả dạy thử. |

##### UC-03.2.7: Xác nhận hoặc từ chối mở lớp chính thức

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.2.7` |
| **Tên Use Case** | Xác nhận hoặc từ chối mở lớp chính thức |
| **Mục tiêu** | Gia sư xem thời khóa biểu cố định do Phụ huynh đề xuất sau khi dạy thử ĐẠT và xác nhận chính thức mở lớp (hoặc từ chối nếu không khớp lịch). |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Phụ huynh đã đánh giá buổi dạy thử ĐẠT và gửi đề xuất thời khóa biểu chính thức. |
| **Kích hoạt (Trigger)** | Gia sư nhận thông báo Phụ huynh đánh giá dạy thử ĐẠT kèm lịch học cố định. |
| **Luồng chính (Basic Flow)** | 1. Gia sư xem lịch học cố định và số buổi/tuần Phụ huynh đề xuất.<br>2. Hệ thống hiển thị rõ lịch từng buổi trong tuần, học phí/buổi và so sánh số tiền cọc tương ứng.<br>3. Gia sư bấm 'Xác nhận mở lớp chính thức'.<br>4. Hệ thống kiểm tra không trùng lịch dạy khác của gia sư; tạo Lớp học chính thức, lưu thời khóa biểu cố định, cộng +5 điểm Karma cho gia sư và thông báo tới Phụ huynh & Admin. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Gia sư không dạy được theo lịch cố định Phụ huynh đề xuất → Bấm 'Từ chối mở lớp' kèm lý do để Admin hỗ trợ điều phối/phân xử.<br>**4.1** *(Tại bước 4)*: [«extend» Tự động lập phiếu hoàn cọc chênh lệch giảm buổi] Nếu số buổi/tuần chốt chính thức ít hơn số buổi dự kiến ban đầu làm giảm mức cọc 40% → Hệ thống tự động tạo Phiếu hoàn cọc phần tiền chênh lệch cho gia sư. |
| **Luồng ngoại lệ** | **4.2** *(Tại bước 4)*: Khung lịch cố định đề xuất trùng với một lớp khác gia sư đang giảng dạy → Báo lỗi xung đột lịch để hai bên điều chỉnh trước khi chốt. |
| **Quy tắc áp dụng** | - Đậu dạy thử và chốt mở lớp chính thức được thưởng +5 điểm tín nhiệm Karma.<br>- Trường hợp chốt giảm số buổi/tuần, tiền cọc dư được hệ thống tự động tính chênh lệch và lập phiếu hoàn cọc ngay khi mở lớp. |
| **Hậu điều kiện** | Lớp học chính thức được khởi tạo (trạng thái Đang học), thời khóa biểu cố định được khóa, gia sư được cộng 5 điểm Karma; nếu giảm số buổi/tuần thì tự động hoàn phần cọc chênh lệch. |

---

### 3.3.3. Chức năng Kiểm duyệt và đăng tin tuyển gia sư (`03.3`)

#### A. Sơ đồ Use Case Cấp 2: Kiểm duyệt và đăng tin tuyển gia sư

- **File draw.io Cấp 2:** [UC_Cap2_03_03_Kiem_Duyet_Va_Dang_Tin_Tuyen.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_03_Kiem_Duyet_Va_Dang_Tin_Tuyen.drawio)

```mermaid
flowchart LR
    act_main["Quản trị viên"]
    subgraph SYS["CẤP 2 (03.3): KIỂM DUYỆT VÀ ĐĂNG TIN TUYỂN GIA SƯ"]
        u1(["UC-03.3.1: Xem danh sách yêu cầu tìm gia sư"])
        u2(["UC-03.3.2: Xem chi tiết yêu cầu tìm gia sư"])
        u3(["UC-03.3.3: Duyệt đăng yêu cầu lên bảng tin tuyển"])
        u4(["UC-03.3.4: Gỡ yêu cầu khỏi bảng tin tuyển"])
        u5(["UC-03.3.5: Từ chối yêu cầu tìm gia sư kèm lý do"])
        u6(["Tìm kiếm và lọc theo trạng thái ưu tiên"])
        u7(["Tự động lập phiếu hoàn cọc nếu đã cọc"])
    end
    act_main --- u1
    act_main --- u2
    act_main --- u3
    act_main --- u4
    act_main --- u5
    u6 -.->|«extend»| u1
    u7 -.->|«extend»| u5
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_main actor;
    class u1,u2,u3,u4,u5,u6,u7 uc;
```

**Quan hệ phụ thuộc trên sơ đồ Cấp 2:**
- «extend»: Tìm kiếm và lọc theo trạng thái ưu tiên → Xem danh sách yêu cầu tìm gia sư
- «extend»: Tự động lập phiếu hoàn cọc nếu đã cọc → Từ chối yêu cầu tìm gia sư kèm lý do

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-03.3.1: Xem danh sách yêu cầu tìm gia sư

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.3.1` |
| **Tên Use Case** | Xem danh sách yêu cầu tìm gia sư |
| **Mục tiêu** | Quản trị viên xem toàn bộ danh sách các yêu cầu tìm gia sư do Phụ huynh gửi lên cùng tiến độ ghép lớp, số gia sư đã ứng tuyển và trạng thái cọc/dạy thử. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Quản trị viên đã đăng nhập vào cổng Quản trị. |
| **Kích hoạt (Trigger)** | Quản trị viên chọn mục 'Điều phối ghép lớp' trên thanh điều hướng Admin. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên mở mục 'Điều phối ghép lớp'.<br>2. Hệ thống tải danh sách yêu cầu tìm gia sư kèm số lượng ứng viên, trạng thái hiện tại, trạng thái cọc và cảnh báo SLA.<br>3. Quản trị viên theo dõi các nhóm yêu cầu cần xử lý gấp (Chờ duyệt tin, Chờ xác nhận cọc, Chờ phân xử dạy thử).<br>4. Hệ thống hiển thị thẻ đếm nhanh từng nhóm trạng thái giúp điều phối viên ưu tiên chính xác. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: [«extend» Tìm kiếm và lọc theo trạng thái ưu tiên] Quản trị viên tìm theo tên phụ huynh/học sinh/môn học hoặc bấm lọc theo trạng thái (Chờ duyệt, Đang tuyển, Chờ duyệt cọc, Chờ phân xử) → Cập nhật ngay danh sách lọc. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Không có yêu cầu nào khớp điều kiện lọc → Hiển thị thông báo danh sách trống. |
| **Quy tắc áp dụng** | - Các yêu cầu Bản nháp của phụ huynh chưa gửi duyệt không hiển thị trong hàng đợi điều phối của Admin. |
| **Hậu điều kiện** | Hiển thị danh sách yêu cầu tìm gia sư phân nhóm trực quan theo mức độ ưu tiên xử lý. |

##### UC-03.3.2: Xem chi tiết yêu cầu tìm gia sư

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.3.2` |
| **Tên Use Case** | Xem chi tiết yêu cầu tìm gia sư |
| **Mục tiêu** | Quản trị viên xem toàn bộ thông tin phụ huynh, học sinh, yêu cầu chuyên môn, lịch mong muốn, ngân sách, danh sách ứng viên và nhật ký xử lý của yêu cầu. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Yêu cầu tìm gia sư tồn tại trên hệ thống. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm chọn một yêu cầu trong danh sách Điều phối ghép lớp. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên bấm vào một dòng yêu cầu tìm gia sư.<br>2. Hệ thống tải chi tiết yêu cầu, thông tin học sinh, phụ huynh, danh sách gia sư ứng tuyển, thông tin biên lai cọc và kết quả dạy thử (nếu có).<br>3. Quản trị viên rà soát tính đầy đủ và khả thi của yêu cầu.<br>4. Hệ thống hiển thị mức cọc 40% tự tính và lịch sử các thao tác ghép lớp đã thực hiện. |
| **Luồng thay thế** | **4.1** *(Tại bước 4)*: Yêu cầu đã từng ghép gia sư và bị từ chối/dạy thử không đạt trước đó → Hiển thị lịch sử các lần ghép trước để tránh ghép trùng. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Yêu cầu đã bị phụ huynh hủy trước khi mở → Hiển thị trạng thái Đã hủy ở chế độ chỉ đọc. |
| **Quy tắc áp dụng** | - Màn hình chi tiết tích hợp toàn bộ công cụ điều phối: duyệt đăng tin, Smart Matching, đối soát cọc và phân xử dạy thử. |
| **Hậu điều kiện** | Hiển thị đầy đủ hồ sơ yêu cầu cùng toàn bộ các nút nghiệp vụ phù hợp trạng thái hiện tại. |

##### UC-03.3.3: Duyệt đăng yêu cầu lên bảng tin tuyển

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.3.3` |
| **Tên Use Case** | Duyệt đăng yêu cầu lên bảng tin tuyển |
| **Mục tiêu** | Quản trị viên phê duyệt yêu cầu tìm gia sư hợp lệ và công khai lên bảng tin tuyển để các gia sư đủ điều kiện nộp đơn ứng tuyển. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Yêu cầu đang ở trạng thái Chờ duyệt (hoặc đã gỡ khỏi bảng tin cần mở lại). |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Duyệt đăng tin tuyển' trên yêu cầu Chờ duyệt. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên kiểm tra thông tin yêu cầu (môn học, học phí, lịch học, khu vực) và bấm 'Duyệt đăng tin tuyển'.<br>2. Hệ thống kiểm tra yêu cầu đang ở trạng thái hợp lệ để công khai.<br>3. Quản trị viên xác nhận đăng tuyển.<br>4. Hệ thống chuyển yêu cầu sang trạng thái Đang tuyển, hiển thị công khai trên bảng tin Cổng Gia sư, gửi thông báo cho Phụ huynh và ghi Audit Log. |
| **Luồng thay thế** | **4.1** *(Tại bước 4)*: Quản trị viên có thể tiến hành đề xuất ghép thẳng gia sư phù hợp mà không cần chờ ứng tuyển nếu có sẵn ứng viên đạt chuẩn. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Yêu cầu đã bị phụ huynh hủy trước khi duyệt → Từ chối đăng tuyển và thông báo trạng thái đã thay đổi. |
| **Quy tắc áp dụng** | - Tin tuyển trên bảng tin luôn ẩn SĐT và địa chỉ cụ thể của phụ huynh để đảm bảo an toàn thông tin. |
| **Hậu điều kiện** | Yêu cầu chuyển sang trạng thái Đang tuyển công khai trên Cổng Gia sư và thông báo cho Phụ huynh. |

##### UC-03.3.4: Gỡ yêu cầu khỏi bảng tin tuyển

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.3.4` |
| **Tên Use Case** | Gỡ yêu cầu khỏi bảng tin tuyển |
| **Mục tiêu** | Quản trị viên tạm ẩn yêu cầu khỏi bảng tin tuyển công khai khi cần kiểm tra lại thông tin với phụ huynh hoặc tạm ngưng nhận thêm đơn ứng tuyển. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Yêu cầu đang ở trạng thái Đang tuyển công khai. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Gỡ khỏi bảng tin' trên yêu cầu đang công khai. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên bấm nút 'Gỡ khỏi bảng tin' và xác nhận.<br>2. Hệ thống kiểm tra yêu cầu đang được hiển thị công khai.<br>3. Hệ thống cập nhật trạng thái ẩn khỏi bảng tin tuyển, ghi Audit Log và thông báo hoàn tất. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Sau khi xác nhận lại thông tin, Quản trị viên có thể duyệt đăng lại tin lên bảng tin tuyển. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Yêu cầu đã sang giai đoạn ghép lớp/dạy thử → Không áp dụng thao tác gỡ bảng tin. |
| **Quy tắc áp dụng** | - Gỡ khỏi bảng tin chỉ tạm ngưng nhận thêm ứng tuyển mới, không làm hủy yêu cầu của phụ huynh. |
| **Hậu điều kiện** | Yêu cầu được ẩn khỏi Cổng Gia sư nhưng vẫn giữ nguyên danh sách các đơn ứng tuyển đã nhận trước đó. |

##### UC-03.3.5: Từ chối yêu cầu tìm gia sư kèm lý do

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.3.5` |
| **Tên Use Case** | Từ chối yêu cầu tìm gia sư kèm lý do |
| **Mục tiêu** | Quản trị viên từ chối và đóng yêu cầu tìm gia sư không hợp lệ, thiếu khả thi hoặc vi phạm quy định trung tâm. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Yêu cầu chưa mở thành lớp chính thức. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Từ chối yêu cầu' trên màn hình chi tiết yêu cầu. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên bấm nút 'Từ chối yêu cầu'.<br>2. Hệ thống mở hộp thoại yêu cầu nhập lý do từ chối.<br>3. Quản trị viên nhập lý do từ chối cụ thể và bấm Xác nhận.<br>4. Hệ thống cập nhật trạng thái yêu cầu thành Bị từ chối, gỡ khỏi bảng tin, gửi thông báo lý do cho Phụ huynh và ghi Audit Log. |
| **Luồng thay thế** | **4.1** *(Tại bước 4)*: [«extend» Tự động lập phiếu hoàn cọc nếu đã cọc] Nếu yêu cầu đã có gia sư nộp cọc thành công trước thời điểm Admin đóng/từ chối → Hệ thống tự động tạo Phiếu hoàn cọc 100% ở trạng thái Chờ chuyển khoản cho gia sư và gửi thông báo. |
| **Luồng ngoại lệ** | **3.1** *(Tại bước 3)*: Bỏ trống lý do từ chối → Báo lỗi yêu cầu nhập rõ lý do. |
| **Quy tắc áp dụng** | - Đảm bảo hoàn cọc 100% tự động cho gia sư nếu yêu cầu bị Admin đóng sau khi gia sư đã nộp cọc. |
| **Hậu điều kiện** | Yêu cầu chuyển sang trạng thái Bị từ chối; nếu gia sư đã nộp cọc thì tự động tạo phiếu hoàn cọc 100%. |

---

### 3.3.4. Chức năng Gợi ý Smart Matching và ghép gia sư (`03.4`)

#### A. Sơ đồ Use Case Cấp 2: Gợi ý Smart Matching và ghép gia sư

- **File draw.io Cấp 2:** [UC_Cap2_03_04_Goi_Y_Smart_Matching_Va_Ghep_Gia_Su.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_04_Goi_Y_Smart_Matching_Va_Ghep_Gia_Su.drawio)

```mermaid
flowchart LR
    act_main["Quản trị viên"]
    subgraph SYS["CẤP 2 (03.4): GỢI Ý SMART MATCHING VÀ GHÉP GIA SƯ"]
        u1(["UC-03.4.1: Xem danh sách gia sư đã ứng tuyển"])
        u2(["UC-03.4.2: Chấm điểm gợi ý Smart Matching 5 tiêu chí"])
        u3(["UC-03.4.3: Đề xuất gán gia sư cho yêu cầu"])
        u4(["UC-03.4.4: Ghép lại gia sư khác (Rematch)"])
        u5(["Kiểm tra duyệt KYC, Karma và trùng lịch"])
        u6(["Tự động lập phiếu hoàn cọc 100% nếu đã cọc"])
    end
    act_main --- u1
    act_main --- u2
    act_main --- u3
    act_main --- u4
    u3 -.->|«include»| u5
    u6 -.->|«extend»| u4
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_main actor;
    class u1,u2,u3,u4,u5,u6 uc;
```

**Quan hệ phụ thuộc trên sơ đồ Cấp 2:**
- «include»: Đề xuất gán gia sư cho yêu cầu → Kiểm tra duyệt KYC, Karma và trùng lịch
- «extend»: Tự động lập phiếu hoàn cọc 100% nếu đã cọc → Ghép lại gia sư khác (Rematch)

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-03.4.1: Xem danh sách gia sư đã ứng tuyển

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.4.1` |
| **Tên Use Case** | Xem danh sách gia sư đã ứng tuyển |
| **Mục tiêu** | Quản trị viên xem toàn bộ danh sách gia sư đã chủ động nộp đơn ứng tuyển vào một yêu cầu tìm gia sư cụ thể kèm điểm phù hợp và lời nhắn. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Yêu cầu tìm gia sư đang tồn tại trên hệ thống. |
| **Kích hoạt (Trigger)** | Quản trị viên mở tab 'Ứng viên đã nộp đơn' trong chi tiết yêu cầu tìm gia sư. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên mở khu vực danh sách ứng viên trong chi tiết yêu cầu.<br>2. Hệ thống tải tất cả gia sư đã ứng tuyển vào yêu cầu kèm lời nhắn, điểm đánh giá, điểm Karma và tình trạng sẵn sàng lịch.<br>3. Quản trị viên so sánh giữa các ứng viên.<br>4. Hệ thống làm nổi bật các ứng viên phù hợp cao nhất và cảnh báo ngay nếu có ứng viên mới phát sinh trùng lịch hoặc tụt Karma. |
| **Luồng thay thế** | **2.1** *(Tại bước 2)*: Chưa có gia sư nào chủ động ứng tuyển → Quản trị viên chuyển ngay sang dùng công cụ gợi ý Smart Matching (UC-03.4.2) trên toàn bộ kho gia sư đã duyệt KYC. |
| **Luồng ngoại lệ** | **2.2** *(Tại bước 2)*: Lỗi tải danh sách ứng viên → Hiển thị thông báo thử lại. |
| **Quy tắc áp dụng** | - Ứng viên chủ động ứng tuyển luôn được ưu tiên xếp hạng đầu trong danh sách gợi ý. |
| **Hậu điều kiện** | Hiển thị danh sách ứng viên với đầy đủ hồ sơ tóm tắt, điểm Karma và trạng thái trùng lịch. |

##### UC-03.4.2: Chấm điểm gợi ý Smart Matching 5 tiêu chí

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.4.2` |
| **Tên Use Case** | Chấm điểm gợi ý Smart Matching 5 tiêu chí |
| **Mục tiêu** | Quản trị viên chạy thuật toán gợi ý gia sư đa tiêu chí (Explainable Smart Matching thang 100 điểm) để tìm và xếp hạng những gia sư phù hợp nhất kèm giải trình điểm từng tiêu chí. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Yêu cầu tìm gia sư đang cần tìm hoặc ghép gia sư. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Gợi ý gia sư (Smart Matching)' trong chi tiết yêu cầu. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên bấm nút 'Gợi ý Smart Matching'.<br>2. Hệ thống quét danh sách gia sư đã duyệt KYC đang hoạt động và chấm điểm minh bạch thang 100 theo 5 tiêu chí.<br>3. Quản trị viên xem bảng xếp hạng kết quả và bảng phân rã điểm từng gia sư.<br>4. Hệ thống hiển thị rõ điểm từng tiêu chí: Môn & Khối (30đ), Lịch rảnh & Không trùng lịch (25đ), Khu vực & Hình thức (15đ), Giới tính/Loại GS/Trình độ (15đ), Uy tín/Karma/Tỉ lệ đậu dạy thử (15đ) kèm các cảnh báo rủi ro. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Lọc chỉ hiển thị gia sư đã ứng tuyển hoặc mở rộng toàn bộ gia sư đạt chuẩn trong hệ thống → Cập nhật danh sách gợi ý tương ứng. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Không có gia sư nào phù hợp môn học/khu vực → Hiển thị thông báo gợi ý mở rộng tiêu chí hoặc tiếp tục đăng tuyển. |
| **Quy tắc áp dụng** | - Thang điểm Smart Matching 100 điểm gồm 5 tiêu chí: (1) Môn học & Khối lớp 30đ; (2) Lịch rảnh & Xung đột lịch 25đ; (3) Khu vực & Hình thức 15đ; (4) Yêu cầu cá nhân & Bằng cấp 15đ; (5) Uy tín, Karma & Tỉ lệ đậu dạy thử 15đ.<br>- Thứ tự ưu tiên xếp hạng: Đã ứng tuyển → Không trùng lịch → Karma ≥ 40 → Tổng điểm phù hợp cao nhất. |
| **Hậu điều kiện** | Hiển thị bảng xếp hạng gia sư kèm điểm tổng (0–100), phân rã 5 tiêu chí minh bạch và các cảnh báo (nếu có). |

##### UC-03.4.3: Đề xuất gán gia sư cho yêu cầu

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.4.3` |
| **Tên Use Case** | Đề xuất gán gia sư cho yêu cầu |
| **Mục tiêu** | Quản trị viên chọn một gia sư đạt chuẩn từ danh sách ứng viên/Smart Matching để đề xuất gửi tới Phụ huynh xem xét phê duyệt. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Yêu cầu đang ở trạng thái Đang tuyển hoặc Chờ ghép và chưa có gia sư đang trong quá trình nộp cọc/dạy thử. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Đề xuất gia sư này' trên dòng gia sư được chọn. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên chọn gia sư phù hợp và bấm 'Đề xuất gia sư này'.<br>2. Hệ thống thực hiện [«include» Kiểm tra duyệt KYC, Karma và trùng lịch].<br>3. Quản trị viên xác nhận gửi đề xuất tới Phụ huynh.<br>4. Hệ thống gán gia sư đề xuất vào yêu cầu, tính mức cọc 40% tương ứng, chuyển trạng thái sang Chờ phụ huynh duyệt, ghi Audit Log và thông báo tới Phụ huynh. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Quản trị viên thêm ghi chú giới thiệu gia sư gửi kèm cho Phụ huynh → Hiển thị nổi bật trong hồ sơ đề xuất ở Cổng Phụ huynh. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Gia sư chưa duyệt KYC hoặc bị khóa → Chặn gán đề xuất.<br>**2.2** *(Tại bước 2)*: Gia sư có điểm Karma < 40/150 → Chặn gán do tạm khóa nhận lớp.<br>**2.3** *(Tại bước 2)*: Gia sư bị trùng lịch dạy với lớp hiện tại → Chặn gán và báo rõ khung giờ bị trùng.<br>**2.4** *(Tại bước 2)*: Yêu cầu hiện đang có gia sư khác đã nộp cọc hoặc chờ xác nhận biên lai cọc → Yêu cầu xử lý/Rematch trước khi gán người mới. |
| **Quy tắc áp dụng** | - Hệ thống bắt buộc kiểm tra đồng thời KYC, trạng thái hoạt động, ngưỡng Karma ≥ 40 và xung đột lịch trước khi cho phép đề xuất. |
| **Hậu điều kiện** | Gia sư được gán đề xuất cho yêu cầu, trạng thái chuyển sang Chờ phụ huynh duyệt hồ sơ gia sư và gửi thông báo cho Phụ huynh. |

##### UC-03.4.4: Ghép lại gia sư khác (Rematch)

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.4.4` |
| **Tên Use Case** | Ghép lại gia sư khác (Rematch) |
| **Mục tiêu** | Quản trị viên gỡ gia sư hiện tại khỏi yêu cầu khi cần thay đổi (Phụ huynh từ chối, gia sư chậm phản hồi, sự cố trước khi mở lớp) để chọn ghép gia sư mới hoặc mở lại bảng tin. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Yêu cầu chưa mở thành lớp chính thức và đang có gia sư được gán trước đó. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Ghép lại gia sư khác (Rematch)' trên yêu cầu đang có gia sư được gán. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên bấm nút 'Ghép lại gia sư khác (Rematch)' và nhập lý do ghép lại.<br>2. Hệ thống kiểm tra trạng thái tiền cọc của gia sư cũ.<br>3. Quản trị viên xác nhận thực hiện Rematch.<br>4. Hệ thống gỡ liên kết gia sư cũ khỏi yêu cầu, đặt lại trạng thái yêu cầu sẵn sàng ghép gia sư mới, ghi Audit Log và thông báo cho các bên liên quan. |
| **Luồng thay thế** | **4.1** *(Tại bước 4)*: [«extend» Tự động lập phiếu hoàn cọc 100% nếu đã cọc] Nếu gia sư cũ đã được xác nhận nộp cọc (không do lỗi gia sư) → Hệ thống tự động tạo Phiếu hoàn cọc 100% ở trạng thái Chờ chuyển khoản cho gia sư cũ. |
| **Luồng ngoại lệ** | **1.1** *(Tại bước 1)*: Bỏ trống lý do ghép lại → Yêu cầu nhập lý do để lưu vết kiểm toán.<br>**2.1** *(Tại bước 2)*: Yêu cầu đã chuyển thành lớp chính thức → Không dùng Rematch mà xử lý qua quy trình Đổi gia sư ở Phân hệ 05. |
| **Quy tắc áp dụng** | - Rematch bảo đảm không làm mất tiền cọc của gia sư cũ bằng cơ chế lập phiếu hoàn cọc 100% tự động. |
| **Hậu điều kiện** | Gia sư cũ được gỡ khỏi yêu cầu; yêu cầu quay về trạng thái Đang tuyển/Chờ ghép; nếu gia sư cũ đã cọc thì tự động lập phiếu hoàn cọc 100%. |

---

### 3.3.5. Chức năng Đối soát cọc và phân xử dạy thử (`03.5`)

#### A. Sơ đồ Use Case Cấp 2: Đối soát cọc và phân xử dạy thử

- **File draw.io Cấp 2:** [UC_Cap2_03_05_Doi_Soat_Coc_Va_Phan_Xu_Day_Thu.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_05_Doi_Soat_Coc_Va_Phan_Xu_Day_Thu.drawio)

```mermaid
flowchart LR
    act_main["Quản trị viên"]
    subgraph SYS["CẤP 2 (03.5): ĐỐI SOÁT CỌC VÀ PHÂN XỬ DẠY THỬ"]
        u1(["UC-03.5.1: Xem ảnh biên lai nộp cọc của gia sư"])
        u2(["UC-03.5.2: Xác nhận đã nhận tiền cọc"])
        u3(["UC-03.5.3: Từ chối biên lai nộp cọc yêu cầu gửi lại"])
        u4(["UC-03.5.4: Phân xử dạy thử không do lỗi gia sư"])
        u5(["UC-03.5.5: Phân xử dạy thử do lỗi gia sư"])
        u6(["Mở khóa SĐT và địa chỉ phụ huynh"])
        u7(["Lập phiếu hoàn cọc 100% và mở lại bảng tin"])
        u8(["Tịch thu cọc, trừ 15 Karma và mở lại bảng tin"])
    end
    act_main --- u1
    act_main --- u2
    act_main --- u3
    act_main --- u4
    act_main --- u5
    u2 -.->|«include»| u6
    u4 -.->|«include»| u7
    u5 -.->|«include»| u8
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_main actor;
    class u1,u2,u3,u4,u5,u6,u7,u8 uc;
```

**Quan hệ phụ thuộc trên sơ đồ Cấp 2:**
- «include»: Xác nhận đã nhận tiền cọc → Mở khóa SĐT và địa chỉ phụ huynh
- «include»: Phân xử dạy thử không do lỗi gia sư → Lập phiếu hoàn cọc 100% và mở lại bảng tin
- «include»: Phân xử dạy thử do lỗi gia sư → Tịch thu cọc, trừ 15 Karma và mở lại bảng tin

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-03.5.1: Xem ảnh biên lai nộp cọc của gia sư

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.5.1` |
| **Tên Use Case** | Xem ảnh biên lai nộp cọc của gia sư |
| **Mục tiêu** | Quản trị viên mở xem và phóng to ảnh chụp biên lai chuyển khoản tiền cọc của gia sư để đối chiếu với sao kê ngân hàng thực tế của trung tâm. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Gia sư đã tải ảnh biên lai nộp cọc lên hệ thống. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm xem biên lai trên yêu cầu đang ở trạng thái Chờ xác nhận cọc. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên mở khu vực đối soát tiền cọc trong chi tiết yêu cầu.<br>2. Hệ thống hiển thị ảnh biên lai chuyển khoản, số tiền cọc 40% yêu cầu, thông tin gia sư và nội dung chuyển khoản chuẩn.<br>3. Quản trị viên phóng to ảnh biên lai và đối chiếu với tiền về thực tế tại ngân hàng.<br>4. Hệ thống cung cấp sẵn hai nút nghiệp vụ: 'Xác nhận đã nhận cọc' và 'Từ chối biên lai'. |
| **Luồng thay thế** | **2.1** *(Tại bước 2)*: Gia sư đã từng gửi lại biên lai sau khi bị từ chối lần trước → Hiển thị ảnh biên lai mới nhất kèm ghi chú lần đối soát trước. |
| **Luồng ngoại lệ** | **3.1** *(Tại bước 3)*: Ảnh biên lai mờ không đọc được thông tin → Quản trị viên chuyển sang UC-03.5.3 để yêu cầu gia sư tải lại. |
| **Quy tắc áp dụng** | - Hệ thống không tích hợp cổng thanh toán tự động; mọi giao dịch nộp cọc đều được đối soát thủ công qua ảnh biên lai và sao kê ngân hàng. |
| **Hậu điều kiện** | Hiển thị rõ ảnh biên lai, số tiền cọc cần thu, mã yêu cầu và thời điểm gia sư gửi biên lai. |

##### UC-03.5.2: Xác nhận đã nhận tiền cọc

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.5.2` |
| **Tên Use Case** | Xác nhận đã nhận tiền cọc |
| **Mục tiêu** | Quản trị viên xác nhận trung tâm đã nhận đủ tiền cọc cam kết của gia sư, ghi nhận giao dịch ký quỹ và mở khóa thông tin liên hệ phụ huynh để hai bên xếp lịch dạy thử. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Gia sư đã gửi biên lai và yêu cầu đang ở trạng thái Chờ xác nhận cọc. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Xác nhận đã nhận tiền cọc' sau khi đối chiếu đúng sao kê. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên bấm 'Xác nhận đã nhận tiền cọc' và xác nhận trên hộp thoại.<br>2. Hệ thống thực hiện [«include» Mở khóa SĐT và địa chỉ phụ huynh] cho gia sư được ghép.<br>3. Hệ thống đánh dấu đã nộp cọc, ghi nhận bản ghi giao dịch ký quỹ vào sổ tài chính, chuyển sang giai đoạn Dạy thử, gửi thông báo cho Gia sư & Phụ huynh và ghi Audit Log. |
| **Luồng thay thế** | **1.1** *(Tại bước 1)*: Quản trị viên ghi thêm mã giao dịch ngân hàng/ghi chú đối soát → Lưu kèm bản ghi giao dịch ký quỹ. |
| **Luồng ngoại lệ** | **1.2** *(Tại bước 1)*: Yêu cầu đã được xác nhận cọc trước đó → Chặn ghi nhận trùng giao dịch ký quỹ. |
| **Quy tắc áp dụng** | - Thông tin liên hệ nhạy cảm của phụ huynh chỉ được mở khóa đúng tại thời điểm Quản trị viên xác nhận đã nhận đủ tiền cọc. |
| **Hậu điều kiện** | Giao dịch nhận cọc được ghi sổ tài chính; thông tin SĐT và địa chỉ phụ huynh được mở khóa cho gia sư; chuyển sang giai đoạn Thỏa thuận lịch dạy thử. |

##### UC-03.5.3: Từ chối biên lai nộp cọc yêu cầu gửi lại

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.5.3` |
| **Tên Use Case** | Từ chối biên lai nộp cọc yêu cầu gửi lại |
| **Mục tiêu** | Quản trị viên từ chối ảnh biên lai chuyển khoản không hợp lệ (ảnh mờ, thiếu số tiền, chưa thấy tiền về) và yêu cầu gia sư tải lại biên lai đúng. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Yêu cầu đang ở trạng thái Chờ xác nhận cọc. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Từ chối biên lai' trên màn hình đối soát cọc. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên bấm 'Từ chối biên lai' và nhập rõ lý do (ví dụ: ảnh mờ, sai số tiền, chưa nhận được tiền).<br>2. Hệ thống kiểm tra lý do từ chối không bỏ trống.<br>3. Quản trị viên xác nhận từ chối.<br>4. Hệ thống xóa trạng thái chờ duyệt của biên lai cũ, mở lại quyền tải biên lai cho gia sư, gửi thông báo lý do cho gia sư và ghi Audit Log. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Quản trị viên hủy hộp thoại → Giữ nguyên trạng thái chờ đối soát. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Không nhập lý do từ chối → Báo lỗi yêu cầu nhập lý do cụ thể. |
| **Quy tắc áp dụng** | - Từ chối biên lai không làm hủy phân công lớp ngay; gia sư có thể tải lại biên lai hợp lệ để đối soát lại. |
| **Hậu điều kiện** | Biên lai bị từ chối; trạng thái quay về Chờ gia sư nộp lại biên lai và vẫn giữ khóa thông tin phụ huynh. |

##### UC-03.5.4: Phân xử dạy thử không do lỗi gia sư

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.5.4` |
| **Tên Use Case** | Phân xử dạy thử không do lỗi gia sư |
| **Mục tiêu** | Quản trị viên kết luận buổi dạy thử không đạt do yếu tố khách quan hoặc thay đổi từ phía phụ huynh (không phải lỗi gia sư), hoàn trả 100% tiền cọc cho gia sư và mở lại tin tuyển. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Phụ huynh đã đánh giá dạy thử KHÔNG ĐẠT (hoặc phát sinh tranh chấp dạy thử chờ phân xử). |
| **Kích hoạt (Trigger)** | Quản trị viên chọn phán quyết 'Không do lỗi gia sư (Hoàn cọc 100%)' tại yêu cầu đang chờ phân xử dạy thử. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên xem tường trình của Phụ huynh, nhận xét buổi thử của Gia sư và bấm 'Phân xử không do lỗi gia sư'.<br>2. Hệ thống mở hộp thoại nhập kết luận phân xử.<br>3. Quản trị viên nhập kết luận phân xử và bấm Xác nhận.<br>4. Hệ thống thực hiện [«include» Lập phiếu hoàn cọc 100% và mở lại bảng tin]: tạo Phiếu hoàn cọc 100% trạng thái Chờ chuyển khoản cho gia sư, giữ nguyên điểm Karma, gỡ gia sư cũ và mở lại yêu cầu trên bảng tin.<br>5. Hệ thống ghi Audit Log và gửi thông báo kết quả phân xử tới cả Phụ huynh và Gia sư. |
| **Luồng thay thế** | **4.1** *(Tại bước 4)*: Phụ huynh đồng thời không còn nhu cầu tìm tiếp → Quản trị viên có thể chọn đóng luôn yêu cầu sau khi lập phiếu hoàn cọc 100%. |
| **Luồng ngoại lệ** | **1.1** *(Tại bước 1)*: Yêu cầu không ở trạng thái chờ phân xử dạy thử → Chặn thao tác.<br>**3.1** *(Tại bước 3)*: Bỏ trống nội dung kết luận phân xử → Yêu cầu nhập kết luận minh bạch. |
| **Quy tắc áp dụng** | - Phân xử không do lỗi gia sư bảo vệ nguyên vẹn điểm tín nhiệm Karma và hoàn 100% tiền cọc đã đóng. |
| **Hậu điều kiện** | Phiếu hoàn cọc 100% được tạo cho gia sư, không trừ Karma, yêu cầu được mở lại bảng tin tuyển để ghép gia sư mới. |

##### UC-03.5.5: Phân xử dạy thử do lỗi gia sư

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-03.5.5` |
| **Tên Use Case** | Phân xử dạy thử do lỗi gia sư |
| **Mục tiêu** | Quản trị viên kết luận buổi dạy thử thất bại do lỗi nghiêm trọng từ phía gia sư (bỏ buổi, thiếu chuyên môn nghiêm trọng, sai cam kết), tịch thu cọc theo quy định, trừ 15 điểm Karma và mở lại tuyển mới. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Yêu cầu đang ở trạng thái chờ Quản trị viên phân xử dạy thử. |
| **Kích hoạt (Trigger)** | Quản trị viên chọn phán quyết 'Do lỗi gia sư (Tịch thu cọc & -15 Karma)' tại yêu cầu đang chờ phân xử dạy thử. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên xem đối chứng hai bên và bấm 'Phân xử do lỗi gia sư'.<br>2. Hệ thống mở hộp thoại xác nhận áp dụng chế tài tịch thu cọc và trừ 15 điểm Karma, yêu cầu nhập kết luận rõ ràng.<br>3. Quản trị viên nhập kết luận phân xử và bấm Xác nhận.<br>4. Hệ thống thực hiện [«include» Tịch thu cọc, trừ 15 Karma và mở lại bảng tin]: ghi nhận giao dịch tịch thu cọc, trừ 15 điểm Karma kèm nhật ký KarmaLog, gỡ gia sư cũ và mở lại yêu cầu trên bảng tin.<br>5. Hệ thống ghi Audit Log và thông báo kết quả chính thức tới Phụ huynh và Gia sư. |
| **Luồng thay thế** | **4.1** *(Tại bước 4)*: Sau khi bị trừ 15 điểm, điểm Karma gia sư rơi xuống dưới 40 → Hệ thống tự động áp dụng trạng thái tạm khóa nhận lớp mới đối với gia sư đó. |
| **Luồng ngoại lệ** | **3.1** *(Tại bước 3)*: Bỏ trống lý do kết luận phân xử → Chặn xác nhận và yêu cầu nhập đầy đủ căn cứ. |
| **Quy tắc áp dụng** | - Mức chế tài chuẩn trong hệ thống cho dạy thử thất bại do lỗi gia sư là tịch thu tiền cọc cam kết và trừ 15 điểm tín nhiệm Karma. |
| **Hậu điều kiện** | Tiền cọc bị tịch thu ghi nhận doanh thu phạt, gia sư bị trừ 15 điểm Karma, yêu cầu được mở lại bảng tin tuyển gia sư khác. |

---

## 3.4. PHÂN HỆ 04: QUẢN LÝ LỚP HỌC, ĐIỂM DANH VÀ NGHỈ BÙ

### 3.4.0. Sơ đồ Use Case Cấp 1: Phân hệ Quản lý lớp học, điểm danh và nghỉ bù

- **File draw.io Cấp 1:** [04_UC_Cap1_Lop_Hoc_Diem_Danh_Va_Nghi_Bu.drawio](drawio/use_case/Cap_1_Phan_He/04_UC_Cap1_Lop_Hoc_Diem_Danh_Va_Nghi_Bu.drawio) *(chỉ gồm các cụm chức năng con, không CRUD/`«include»`/`«extend»`)*

```mermaid
flowchart LR
    act_parent["Phụ huynh"]
    act_tutor["Gia sư"]
    act_admin["Quản trị viên"]
    subgraph SYS["PHÂN HỆ 04: QUẢN LÝ LỚP HỌC, ĐIỂM DANH VÀ NGHỈ BÙ"]
        uc_1(["Quản lý lớp học và xác nhận điểm danh"])
        uc_2(["Quản lý báo nghỉ và học bù cho con"])
        uc_3(["Quản lý lớp dạy và điểm danh buổi học"])
        uc_4(["Quản lý dời lịch và báo nghỉ dạy"])
        uc_5(["Quản lý danh sách và thời khóa biểu lớp học"])
    end
    act_parent --- uc_1
    act_parent --- uc_2
    act_tutor --- uc_3
    act_tutor --- uc_4
    act_admin --- uc_5
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_parent,act_tutor,act_admin actor;
    class uc_1,uc_2,uc_3,uc_4,uc_5 uc;
```

---

### 3.4.1. Chức năng Quản lý lớp học và xác nhận điểm danh (`04.1`)

#### A. Sơ đồ Use Case Cấp 2: Quản lý lớp học và xác nhận điểm danh

- **File draw.io Cấp 2:** [UC_Cap2_04_01_Lop_Hoc_Va_Xac_Nhan_Diem_Danh.drawio](drawio/use_case/Cap_2_Chi_Tiet/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/UC_Cap2_04_01_Lop_Hoc_Va_Xac_Nhan_Diem_Danh.drawio)

```mermaid
flowchart LR
    act_main["Phụ huynh"]
    subgraph SYS["CẤP 2 (04.1): QUẢN LÝ LỚP HỌC VÀ XÁC NHẬN ĐIỂM DANH"]
        u1(["UC-04.1.1: Xem danh sách và chi tiết lớp học của con"])
        u2(["UC-04.1.2: Sinh lịch buổi học theo tháng"])
        u3(["UC-04.1.3: Xác nhận hoàn thành và chấm sao buổi học"])
        u4(["Gửi khiếu nại buổi học"])
    end
    act_main --- u1
    act_main --- u2
    act_main --- u3
    u4 -.->|«extend»| u3
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_main actor;
    class u1,u2,u3,u4 uc;
```

**Quan hệ phụ thuộc trên sơ đồ Cấp 2:**
- «extend»: Gửi khiếu nại buổi học → Xác nhận hoàn thành và chấm sao buổi học

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-04.1.1: Xem danh sách và chi tiết lớp học của con

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-04.1.1` |
| **Tên Use Case** | Xem danh sách và chi tiết lớp học của con |
| **Mục tiêu** | Phụ huynh theo dõi danh sách các lớp đang học và đã kết thúc của các con, xem thông tin gia sư phụ trách, thời khóa biểu cố định và tiến độ các buổi học. |
| **Tác nhân chính** | Phụ huynh |
| **Tiền điều kiện** | Phụ huynh đã đăng nhập. |
| **Kích hoạt (Trigger)** | Phụ huynh chọn mục 'Danh sách lớp học' trên Cổng Phụ huynh. |
| **Luồng chính (Basic Flow)** | 1. Phụ huynh chọn mục 'Danh sách lớp học'.<br>2. Hệ thống tải danh sách lớp học thuộc gia đình gồm tên con, môn học, gia sư, lịch cố định, học phí/buổi và trạng thái lớp.<br>3. Phụ huynh bấm xem chi tiết một lớp học.<br>4. Hệ thống hiển thị đầy đủ thông tin lớp, danh sách các buổi học theo tháng, nhật ký từng buổi và trạng thái xác nhận. |
| **Luồng thay thế** | **2.1** *(Tại bước 2)*: Lọc theo từng con hoặc trạng thái lớp (Đang học, Đã đóng) → Hiển thị nhóm lớp tương ứng. |
| **Luồng ngoại lệ** | **2.2** *(Tại bước 2)*: Gia đình chưa có lớp học nào → Hiển thị trạng thái trống và nút đi tới 'Đăng tìm gia sư'. |
| **Quy tắc áp dụng** | - Phụ huynh chỉ xem được các lớp học gắn với tài khoản gia đình của mình. |
| **Hậu điều kiện** | Hiển thị chính xác danh sách lớp học và thông tin chi tiết từng lớp của gia đình. |

##### UC-04.1.2: Sinh lịch buổi học theo tháng

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-04.1.2` |
| **Tên Use Case** | Sinh lịch buổi học theo tháng |
| **Mục tiêu** | Phụ huynh chủ động sinh danh sách các buổi học dự kiến cho tháng hiện tại hoặc tháng kế tiếp dựa trên thời khóa biểu cố định đã chốt của lớp. |
| **Tác nhân chính** | Phụ huynh |
| **Tiền điều kiện** | Lớp học đang ở trạng thái Đang hoạt động và đã được thiết lập thời khóa biểu cố định. |
| **Kích hoạt (Trigger)** | Phụ huynh bấm nút 'Sinh lịch buổi học theo tháng' tại màn hình Lịch học & Điểm danh. |
| **Luồng chính (Basic Flow)** | 1. Phụ huynh chọn lớp học, chọn Tháng/Năm cần sinh lịch và bấm 'Sinh lịch tháng'.<br>2. Hệ thống đọc thời khóa biểu cố định của lớp và đối chiếu với các buổi học đã tồn tại trong tháng.<br>3. Hệ thống tạo mới các buổi học còn thiếu theo đúng thứ và khung giờ cố định, thông báo số buổi vừa được tạo. |
| **Luồng thay thế** | **2.1** *(Tại bước 2)*: Toàn bộ buổi học của tháng đã được sinh trước đó → Thông báo lịch tháng đã đầy đủ, không tạo bản ghi trùng lặp. |
| **Luồng ngoại lệ** | **2.2** *(Tại bước 2)*: Lớp chưa có thời khóa biểu cố định hoặc lớp đã đóng → Chặn sinh lịch và báo rõ nguyên nhân. |
| **Quy tắc áp dụng** | - Cơ chế sinh lịch có tính chống trùng lặp: không bao giờ tạo hai buổi học trùng khung giờ trong cùng một lớp. |
| **Hậu điều kiện** | Các buổi học dự kiến (trạng thái Đã lên lịch) trong tháng được tạo tự động mà không sinh trùng ngày giờ đã có. |

##### UC-04.1.3: Xác nhận hoàn thành và chấm sao buổi học

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-04.1.3` |
| **Tên Use Case** | Xác nhận hoàn thành và chấm sao buổi học |
| **Mục tiêu** | Phụ huynh kiểm tra nhật ký bài giảng gia sư vừa điểm danh, bấm xác nhận hoàn thành buổi học kèm chấm điểm sao (1–5 sao) hoặc gửi khiếu nại nếu có sai lệch. |
| **Tác nhân chính** | Phụ huynh |
| **Tiền điều kiện** | Gia sư đã điểm danh và ghi nhật ký cho buổi học; buổi học chưa được xác nhận hoặc khiếu nại trước đó. |
| **Kích hoạt (Trigger)** | Phụ huynh mở buổi học đang ở trạng thái Chờ phụ huynh xác nhận. |
| **Luồng chính (Basic Flow)** | 1. Phụ huynh xem giờ bắt đầu/kết thúc thực tế và nhật ký nội dung bài học gia sư đã ghi.<br>2. Hệ thống hiển thị đầy đủ thông tin buổi dạy và bộ chọn đánh giá 1–5 sao.<br>3. Phụ huynh chọn số sao đánh giá buổi học, ghi nhận xét (tùy chọn) và bấm 'Xác nhận hoàn thành'.<br>4. Hệ thống chuyển trạng thái buổi học sang Đã xác nhận, lưu điểm đánh giá buổi học và cập nhật bảng đối soát học phí tháng. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: [«extend» Gửi khiếu nại buổi học] Nếu gia sư không dạy đúng giờ, vắng mặt hoặc nội dung điểm danh sai sự thật, phụ huynh bấm 'Khiếu nại buổi học' và nhập lý do cụ thể → Buổi học chuyển sang trạng thái Đang khiếu nại và gửi cảnh báo ngay cho Quản trị viên phân xử (UC-05.5). |
| **Luồng ngoại lệ** | **3.2** *(Tại bước 3)*: Gửi khiếu nại nhưng bỏ trống lý do → Báo lỗi yêu cầu nhập lý do khiếu nại rõ ràng.<br>**4.1** *(Tại bước 4)*: Buổi học đã được hệ thống tự động xác nhận quá hạn SLA 48 giờ → Không thể bấm xác nhận lại. |
| **Quy tắc áp dụng** | - Phụ huynh có 48 giờ kể từ lúc gia sư điểm danh để xác nhận hoặc khiếu nại; quá 48 giờ hệ thống tự động xác nhận buổi học hợp lệ theo quy tắc SLA 48h. |
| **Hậu điều kiện** | Buổi học chuyển sang trạng thái Đã xác nhận (tính vào bảng đối soát học phí tháng) hoặc Chờ phân xử khiếu nại. |

---

### 3.4.2. Chức năng Quản lý báo nghỉ và học bù cho con (`04.2`)

#### A. Sơ đồ Use Case Cấp 2: Quản lý báo nghỉ và học bù cho con

- **File draw.io Cấp 2:** [UC_Cap2_04_02_Bao_Nghi_Va_Hoc_Bu_Phu_Huynh.drawio](drawio/use_case/Cap_2_Chi_Tiet/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/UC_Cap2_04_02_Bao_Nghi_Va_Hoc_Bu_Phu_Huynh.drawio)

```mermaid
flowchart LR
    act_main["Phụ huynh"]
    subgraph SYS["CẤP 2 (04.2): QUẢN LÝ BÁO NGHỈ VÀ HỌC BÙ CHO CON"]
        u1(["UC-04.2.1: Xem danh sách đơn báo nghỉ"])
        u2(["UC-04.2.2: Gửi đơn báo nghỉ học cho con"])
        u3(["UC-04.2.3: Phê duyệt đơn báo nghỉ của gia sư"])
        u4(["UC-04.2.4: Từ chối đơn báo nghỉ của gia sư"])
        u5(["Đề xuất lịch học bù không trùng lịch"])
        u6(["Tự động tạo buổi dạy bù mới"])
    end
    act_main --- u1
    act_main --- u2
    act_main --- u3
    act_main --- u4
    u5 -.->|«extend»| u2
    u6 -.->|«extend»| u3
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_main actor;
    class u1,u2,u3,u4,u5,u6 uc;
```

**Quan hệ phụ thuộc trên sơ đồ Cấp 2:**
- «extend»: Đề xuất lịch học bù không trùng lịch → Gửi đơn báo nghỉ học cho con
- «extend»: Tự động tạo buổi dạy bù mới → Phê duyệt đơn báo nghỉ của gia sư

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-04.2.1: Xem danh sách đơn báo nghỉ

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-04.2.1` |
| **Tên Use Case** | Xem danh sách đơn báo nghỉ |
| **Mục tiêu** | Phụ huynh theo dõi toàn bộ đơn báo nghỉ do mình gửi cho con và các đơn báo nghỉ dạy do gia sư gửi tới đang chờ duyệt hoặc đã xử lý. |
| **Tác nhân chính** | Phụ huynh |
| **Tiền điều kiện** | Phụ huynh đã đăng nhập. |
| **Kích hoạt (Trigger)** | Phụ huynh chọn mục 'Đơn báo nghỉ & học bù' trên Cổng Phụ huynh. |
| **Luồng chính (Basic Flow)** | 1. Phụ huynh mở màn hình 'Đơn báo nghỉ & học bù'.<br>2. Hệ thống tải danh sách đơn báo nghỉ học của con và đơn báo nghỉ dạy của gia sư liên quan tới các lớp của gia đình.<br>3. Phụ huynh xem chi tiết từng đơn.<br>4. Hệ thống hiển thị tên lớp, buổi học gốc, lý do nghỉ, lịch học/dạy bù đề xuất (nếu có), cờ báo muộn và trạng thái xử lý. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Lọc riêng các đơn đang ở trạng thái Chờ duyệt → Hiển thị nhanh các đơn của gia sư cần phụ huynh phản hồi. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Chưa có đơn báo nghỉ nào → Hiển thị trạng thái trống. |
| **Quy tắc áp dụng** | - Phụ huynh chỉ nhìn thấy các đơn báo nghỉ thuộc các lớp học của gia đình mình. |
| **Hậu điều kiện** | Hiển thị đầy đủ hai danh sách đơn báo nghỉ (Đơn con nghỉ và Đơn gia sư xin nghỉ) cùng trạng thái duyệt. |

##### UC-04.2.2: Gửi đơn báo nghỉ học cho con

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-04.2.2` |
| **Tên Use Case** | Gửi đơn báo nghỉ học cho con |
| **Mục tiêu** | Phụ huynh gửi đơn xin nghỉ một buổi học sắp tới cho con kèm lý do và tùy chọn đề xuất thời gian học bù không trùng lịch. |
| **Tác nhân chính** | Phụ huynh |
| **Tiền điều kiện** | Buổi học gốc đang ở trạng thái Đã lên lịch và chưa tới giờ bắt đầu. |
| **Kích hoạt (Trigger)** | Phụ huynh bấm nút 'Gửi đơn báo nghỉ học' tại màn hình Đơn báo nghỉ & học bù. |
| **Luồng chính (Basic Flow)** | 1. Phụ huynh chọn lớp học, chọn buổi học sắp tới cần xin nghỉ và nhập lý do nghỉ.<br>2. Hệ thống kiểm tra buổi học đang ở trạng thái Đã lên lịch và nằm trong tương lai; tự kiểm tra mốc báo trước 4 giờ.<br>3. Phụ huynh bấm 'Gửi đơn báo nghỉ'.<br>4. Hệ thống tạo đơn báo nghỉ ở trạng thái Chờ gia sư duyệt (gắn nhắc nhở báo muộn nếu dưới 4 giờ nhưng không phạt buổi/phí) và thông báo cho gia sư. |
| **Luồng thay thế** | **1.1** *(Tại bước 1)*: [«extend» Đề xuất lịch học bù không trùng lịch] Phụ huynh chọn thêm ngày và khung giờ học bù mong muốn → Hệ thống kiểm tra khung giờ bù không trùng với lịch học của con và lịch dạy của gia sư trước khi đính kèm vào đơn. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Buổi học đã qua, đang diễn ra hoặc đã điểm danh → Chặn gửi đơn báo nghỉ.<br>**2.2** *(Tại bước 2)*: Khung giờ học bù đề xuất bị trùng với lịch của gia sư hoặc học sinh → Báo lỗi xung đột và yêu cầu chọn khung giờ khác. |
| **Quy tắc áp dụng** | - Báo nghỉ học cho con trước ít nhất 4 giờ; nếu báo muộn dưới 4 giờ hệ thống chỉ gắn nhãn nhắc nhở, không trừ buổi hay thu phí phạt. |
| **Hậu điều kiện** | Đơn báo nghỉ học được tạo ở trạng thái Chờ gia sư duyệt và gửi thông báo ngay tới Gia sư. |

##### UC-04.2.3: Phê duyệt đơn báo nghỉ của gia sư

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-04.2.3` |
| **Tên Use Case** | Phê duyệt đơn báo nghỉ của gia sư |
| **Mục tiêu** | Phụ huynh chấp thuận đơn xin nghỉ dạy của gia sư; buổi học gốc được hủy lịch và tự động sinh buổi dạy bù nếu gia sư có đề xuất lịch bù hợp lệ. |
| **Tác nhân chính** | Phụ huynh |
| **Tiền điều kiện** | Đơn báo nghỉ của gia sư đang ở trạng thái Chờ duyệt và buổi học gốc vẫn đang ở trạng thái Đã lên lịch. |
| **Kích hoạt (Trigger)** | Phụ huynh bấm nút 'Phê duyệt' trên một đơn báo nghỉ của gia sư đang chờ duyệt. |
| **Luồng chính (Basic Flow)** | 1. Phụ huynh xem lý do nghỉ và lịch dạy bù đề xuất của gia sư, sau đó bấm 'Phê duyệt'.<br>2. Hệ thống kiểm tra lại trạng thái đơn, trạng thái buổi gốc và kiểm tra trùng lịch dạy bù lần cuối.<br>3. Phụ huynh xác nhận phê duyệt.<br>4. Hệ thống cập nhật đơn thành Đã duyệt, chuyển buổi gốc sang trạng thái Nghỉ/Đã dời; nếu đơn gia sư báo muộn dưới 24 giờ thì tự động trừ 5 điểm Karma và thông báo cho gia sư. |
| **Luồng thay thế** | **4.1** *(Tại bước 4)*: [«extend» Tự động tạo buổi dạy bù mới] Nếu đơn xin nghỉ của gia sư có đính kèm khung giờ dạy bù hợp lệ → Hệ thống tự động tạo ngay một buổi học bù mới ở trạng thái Đã lên lịch trên thời khóa biểu của lớp. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Đơn đã được xử lý trước đó hoặc buổi học gốc đã bị điểm danh/thay đổi trạng thái → Báo xung đột trạng thái.<br>**2.2** *(Tại bước 2)*: Khung giờ dạy bù đã phát sinh trùng lịch mới kể từ lúc gia sư gửi đơn → Chặn duyệt và thông báo xung đột lịch. |
| **Quy tắc áp dụng** | - Gia sư báo nghỉ dạy muộn dưới 24 giờ trước buổi học bị tự động trừ 5 điểm Karma khi đơn được phê duyệt. |
| **Hậu điều kiện** | Đơn chuyển sang Đã duyệt, buổi học gốc được cập nhật trạng thái Nghỉ/Hủy, buổi dạy bù mới được tạo (nếu có lịch bù) và trừ 5 điểm Karma nếu gia sư báo muộn dưới 24 giờ. |

##### UC-04.2.4: Từ chối đơn báo nghỉ của gia sư

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-04.2.4` |
| **Tên Use Case** | Từ chối đơn báo nghỉ của gia sư |
| **Mục tiêu** | Phụ huynh từ chối đơn báo nghỉ/dời lịch của gia sư nếu thời điểm hoặc lịch dạy bù đề xuất không phù hợp với lịch của gia đình. |
| **Tác nhân chính** | Phụ huynh |
| **Tiền điều kiện** | Đơn báo nghỉ của gia sư đang ở trạng thái Chờ duyệt. |
| **Kích hoạt (Trigger)** | Phụ huynh bấm nút 'Từ chối' trên đơn báo nghỉ của gia sư đang chờ duyệt. |
| **Luồng chính (Basic Flow)** | 1. Phụ huynh bấm nút 'Từ chối' và nhập ghi chú lý do (ví dụ: không rảnh giờ bù đề xuất).<br>2. Hệ thống kiểm tra đơn vẫn đang ở trạng thái Chờ duyệt.<br>3. Phụ huynh xác nhận từ chối.<br>4. Hệ thống cập nhật đơn thành Từ chối, giữ nguyên lịch buổi học gốc và gửi thông báo phản hồi tới gia sư. |
| **Luồng thay thế** | **4.1** *(Tại bước 4)*: Gia sư sau khi nhận thông báo từ chối có thể gửi lại đơn mới kèm khung giờ dạy bù khác phù hợp hơn. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Đơn đã được xử lý trước đó → Thông báo đơn không còn ở trạng thái chờ duyệt. |
| **Quy tắc áp dụng** | - Từ chối đơn không làm thay đổi lịch buổi học gốc hiện hành. |
| **Hậu điều kiện** | Đơn chuyển sang Từ chối; buổi học gốc giữ nguyên trạng thái Đã lên lịch như ban đầu. |

---

### 3.4.3. Chức năng Quản lý lớp dạy và điểm danh buổi học (`04.3`)

#### A. Sơ đồ Use Case Cấp 2: Quản lý lớp dạy và điểm danh buổi học

- **File draw.io Cấp 2:** [UC_Cap2_04_03_Lop_Day_Va_Diem_Danh_Gia_Su.drawio](drawio/use_case/Cap_2_Chi_Tiet/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/UC_Cap2_04_03_Lop_Day_Va_Diem_Danh_Gia_Su.drawio)

```mermaid
flowchart LR
    act_main["Gia sư"]
    subgraph SYS["CẤP 2 (04.3): QUẢN LÝ LỚP DẠY VÀ ĐIỂM DANH BUỔI HỌC"]
        u1(["UC-04.3.1: Xem danh sách và chi tiết lớp đang giảng dạy"])
        u2(["UC-04.3.2: Sinh lịch buổi học theo tháng"])
        u3(["UC-04.3.3: Điểm danh và ghi nhật ký buổi học"])
        u4(["Kiểm tra khung thời gian điểm danh hợp lệ"])
    end
    act_main --- u1
    act_main --- u2
    act_main --- u3
    u3 -.->|«include»| u4
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_main actor;
    class u1,u2,u3,u4 uc;
```

**Quan hệ phụ thuộc trên sơ đồ Cấp 2:**
- «include»: Điểm danh và ghi nhật ký buổi học → Kiểm tra khung thời gian điểm danh hợp lệ

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-04.3.1: Xem danh sách và chi tiết lớp đang giảng dạy

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-04.3.1` |
| **Tên Use Case** | Xem danh sách và chi tiết lớp đang giảng dạy |
| **Mục tiêu** | Gia sư xem danh sách các lớp đang phụ trách và đã kết thúc, tra cứu thông tin học sinh, liên hệ phụ huynh, thời khóa biểu cố định và lịch sử buổi dạy. |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Gia sư đã đăng nhập. |
| **Kích hoạt (Trigger)** | Gia sư chọn mục 'Lớp đang giảng dạy' trên Cổng Gia sư. |
| **Luồng chính (Basic Flow)** | 1. Gia sư chọn mục 'Lớp đang giảng dạy'.<br>2. Hệ thống tải danh sách các lớp được phân công cho gia sư kèm tên học sinh, môn học, lịch dạy cố định và trạng thái lớp.<br>3. Gia sư chọn một lớp để xem chi tiết.<br>4. Hệ thống hiển thị đầy đủ thông tin học sinh, liên hệ phụ huynh, danh sách buổi học và các cảnh báo yêu cầu đổi/hủy lớp (nếu có). |
| **Luồng thay thế** | **2.1** *(Tại bước 2)*: Lọc lớp theo trạng thái (Đang dạy, Đã đóng) → Hiển thị danh sách tương ứng. |
| **Luồng ngoại lệ** | **2.2** *(Tại bước 2)*: Gia sư chưa phụ trách lớp nào → Hiển thị trạng thái trống kèm nút mở Danh sách lớp tuyển. |
| **Quy tắc áp dụng** | - Gia sư chỉ có quyền truy cập thông tin các lớp mà mình là người phụ trách. |
| **Hậu điều kiện** | Hiển thị danh sách lớp dạy và toàn bộ chi tiết lớp được chọn. |

##### UC-04.3.2: Sinh lịch buổi học theo tháng

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-04.3.2` |
| **Tên Use Case** | Sinh lịch buổi học theo tháng |
| **Mục tiêu** | Gia sư tự sinh các buổi dạy dự kiến theo tháng dựa trên thời khóa biểu cố định của lớp đang phụ trách để phục vụ điểm danh đúng lịch. |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Lớp đang ở trạng thái Hoạt động và đã có thời khóa biểu cố định. |
| **Kích hoạt (Trigger)** | Gia sư bấm nút 'Sinh lịch buổi học theo tháng' tại màn hình Lịch dạy & Điểm danh. |
| **Luồng chính (Basic Flow)** | 1. Gia sư chọn lớp dạy, chọn Tháng/Năm và bấm 'Sinh lịch tháng'.<br>2. Hệ thống đọc thời khóa biểu cố định và kiểm tra các buổi đã tồn tại trong tháng.<br>3. Hệ thống tạo mới các buổi dự kiến còn thiếu và thông báo số buổi đã sinh. |
| **Luồng thay thế** | **2.1** *(Tại bước 2)*: Phụ huynh hoặc Admin đã sinh lịch tháng đó trước rồi → Thông báo lịch đã có đủ, không tạo dư. |
| **Luồng ngoại lệ** | **2.2** *(Tại bước 2)*: Lớp đã đóng hoặc chưa có thời khóa biểu cố định → Chặn thao tác và báo rõ nguyên nhân. |
| **Quy tắc áp dụng** | - Cả Phụ huynh, Gia sư và Quản trị viên đều có thể sinh lịch tháng cho lớp đang hoạt động với cơ chế chống trùng lịch thống nhất. |
| **Hậu điều kiện** | Các buổi học dự kiến trong tháng được tạo đầy đủ, không trùng lặp. |

##### UC-04.3.3: Điểm danh và ghi nhật ký buổi học

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-04.3.3` |
| **Tên Use Case** | Điểm danh và ghi nhật ký buổi học |
| **Mục tiêu** | Gia sư điểm danh hoàn thành buổi dạy (theo buổi có lịch sẵn hoặc buổi phát sinh hợp lệ) kèm ghi nhận giờ bắt đầu – kết thúc thực tế và nhật ký nội dung giảng dạy để gửi Phụ huynh xác nhận. |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Lớp đang ở trạng thái Đang học chính thức và gia sư là người phụ trách lớp. |
| **Kích hoạt (Trigger)** | Gia sư bấm nút 'Điểm danh buổi dạy' trên màn hình Lịch dạy & Điểm danh. |
| **Luồng chính (Basic Flow)** | 1. Gia sư chọn buổi dạy cần điểm danh, nhập giờ bắt đầu/kết thúc thực tế và ghi nhật ký nội dung giảng dạy, bài tập về nhà, thái độ học tập.<br>2. Hệ thống thực hiện [«include» Kiểm tra khung thời gian điểm danh hợp lệ].<br>3. Gia sư bấm 'Gửi điểm danh'.<br>4. Hệ thống xác nhận thời lượng từ 30–360 phút, không điểm danh trước giờ học/trước giờ kết thúc và không quá hạn bổ sung 48 giờ; cập nhật trạng thái Chờ phụ huynh xác nhận.<br>5. Hệ thống lưu nhật ký buổi học và gửi thông báo nhắc Phụ huynh kiểm tra, xác nhận trong vòng 48 giờ. |
| **Luồng thay thế** | **1.1** *(Tại bước 1)*: Điểm danh buổi học bổ sung không nằm trong buổi đã lên lịch sẵn → Hệ thống kiểm tra không trùng lịch các buổi khác trong lớp rồi tạo mới bản ghi buổi học ở trạng thái Chờ xác nhận. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Thời lượng buổi học dưới 30 phút hoặc vượt quá 360 phút (6 giờ) → Chặn điểm danh và báo lỗi thời lượng.<br>**2.2** *(Tại bước 2)*: Điểm danh trước thời gian buổi học diễn ra/kết thúc hoặc quá 48 giờ (2 ngày) sau khi buổi học kết thúc → Từ chối điểm danh theo quy định chống điểm danh khống.<br>**4.1** *(Tại bước 4)*: Buổi học đã được điểm danh hoặc không còn ở trạng thái Đã lên lịch → Báo xung đột trạng thái. |
| **Quy tắc áp dụng** | - Thời lượng mỗi buổi điểm danh hợp lệ từ 30 đến 360 phút.<br>- Chỉ cho phép điểm danh bổ sung tối đa trong vòng 48 giờ (2 ngày) kể từ thời điểm kết thúc buổi học và không được trước ngày bắt đầu lớp.<br>- Sau khi điểm danh, nếu Phụ huynh không phản hồi/khiếu nại trong 48 giờ, hệ thống tự động xác nhận buổi học hợp lệ. |
| **Hậu điều kiện** | Buổi học chuyển sang trạng thái Đã điểm danh – Chờ phụ huynh xác nhận (kèm đồng hồ SLA 48 giờ) và gửi thông báo cho Phụ huynh. |

---

### 3.4.4. Chức năng Quản lý dời lịch và báo nghỉ dạy (`04.4`)

#### A. Sơ đồ Use Case Cấp 2: Quản lý dời lịch và báo nghỉ dạy

- **File draw.io Cấp 2:** [UC_Cap2_04_04_Doi_Lich_Va_Bao_Nghi_Gia_Su.drawio](drawio/use_case/Cap_2_Chi_Tiet/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/UC_Cap2_04_04_Doi_Lich_Va_Bao_Nghi_Gia_Su.drawio)

```mermaid
flowchart LR
    act_main["Gia sư"]
    subgraph SYS["CẤP 2 (04.4): QUẢN LÝ DỜI LỊCH VÀ BÁO NGHỈ DẠY"]
        u1(["UC-04.4.1: Xem danh sách đơn dời lịch và báo nghỉ"])
        u2(["UC-04.4.2: Gửi đơn báo nghỉ dạy"])
        u3(["UC-04.4.3: Phê duyệt đơn báo nghỉ của học sinh"])
        u4(["UC-04.4.4: Từ chối đơn báo nghỉ của học sinh"])
        u5(["Đề xuất lịch dạy bù không trùng lịch"])
        u6(["Tự động tạo buổi học bù mới"])
    end
    act_main --- u1
    act_main --- u2
    act_main --- u3
    act_main --- u4
    u5 -.->|«extend»| u2
    u6 -.->|«extend»| u3
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_main actor;
    class u1,u2,u3,u4,u5,u6 uc;
```

**Quan hệ phụ thuộc trên sơ đồ Cấp 2:**
- «extend»: Đề xuất lịch dạy bù không trùng lịch → Gửi đơn báo nghỉ dạy
- «extend»: Tự động tạo buổi học bù mới → Phê duyệt đơn báo nghỉ của học sinh

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-04.4.1: Xem danh sách đơn dời lịch và báo nghỉ

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-04.4.1` |
| **Tên Use Case** | Xem danh sách đơn dời lịch và báo nghỉ |
| **Mục tiêu** | Gia sư quản lý tất cả các đơn xin nghỉ dạy do mình gửi đi và các đơn báo nghỉ học do Phụ huynh gửi tới. |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Gia sư đã đăng nhập. |
| **Kích hoạt (Trigger)** | Gia sư chọn mục 'Quản lý dời lịch' trên Cổng Gia sư. |
| **Luồng chính (Basic Flow)** | 1. Gia sư mở mục 'Quản lý dời lịch'.<br>2. Hệ thống tải danh sách đơn nghỉ của gia sư và đơn nghỉ của học sinh thuộc các lớp gia sư phụ trách.<br>3. Gia sư xem chi tiết từng đơn.<br>4. Hệ thống hiển thị lớp, buổi gốc, lý do, khung giờ bù đề xuất, cảnh báo báo muộn (dưới 24h) và trạng thái duyệt. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Lọc các đơn của học sinh đang ở trạng thái Chờ gia sư duyệt → Hiển thị ngay các đơn cần phản hồi. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Chưa có đơn nào → Hiển thị trạng thái trống. |
| **Quy tắc áp dụng** | - Gia sư chỉ truy cập được các đơn phát sinh từ các lớp mình đang phụ trách. |
| **Hậu điều kiện** | Hiển thị danh sách đơn nghỉ dạy và đơn học sinh xin nghỉ rõ ràng theo trạng thái. |

##### UC-04.4.2: Gửi đơn báo nghỉ dạy

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-04.4.2` |
| **Tên Use Case** | Gửi đơn báo nghỉ dạy |
| **Mục tiêu** | Gia sư gửi đơn xin nghỉ một buổi dạy sắp tới kèm lý do và tùy chọn đề xuất giờ dạy bù để gửi Phụ huynh xem xét phê duyệt. |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Buổi dạy gốc ở trạng thái Đã lên lịch và chưa tới giờ bắt đầu. |
| **Kích hoạt (Trigger)** | Gia sư bấm nút 'Gửi đơn báo nghỉ dạy' tại màn hình Quản lý dời lịch. |
| **Luồng chính (Basic Flow)** | 1. Gia sư chọn lớp dạy, chọn buổi sắp tới cần nghỉ và nhập lý do nghỉ dạy.<br>2. Hệ thống kiểm tra buổi dạy ở trạng thái Đã lên lịch trong tương lai và tính khoảng cách thời gian báo trước 24 giờ.<br>3. Gia sư bấm 'Gửi đơn báo nghỉ'.<br>4. Hệ thống lưu đơn ở trạng thái Chờ phụ huynh duyệt (hiển thị cảnh báo trừ 5 Karma nếu báo muộn dưới 24 giờ) và gửi thông báo tới Phụ huynh. |
| **Luồng thay thế** | **1.1** *(Tại bước 1)*: [«extend» Đề xuất lịch dạy bù không trùng lịch] Gia sư chọn thêm khung giờ dạy bù → Hệ thống kiểm tra khung giờ bù không trùng với lịch dạy khác của gia sư và lịch học của học sinh trước khi gửi kèm đơn. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Buổi dạy đã qua hoặc đã điểm danh → Không cho phép gửi đơn xin nghỉ.<br>**2.2** *(Tại bước 2)*: Khung giờ dạy bù đề xuất bị trùng lịch → Cảnh báo cụ thể lớp bị trùng và chặn gửi. |
| **Quy tắc áp dụng** | - Gia sư phải báo nghỉ dạy trước ít nhất 24 giờ; báo muộn dưới 24 giờ sẽ bị trừ 5 điểm Karma khi đơn được phê duyệt. |
| **Hậu điều kiện** | Đơn báo nghỉ dạy được lưu ở trạng thái Chờ phụ huynh duyệt (kèm cờ báo muộn nếu dưới 24h) và gửi thông báo tới Phụ huynh. |

##### UC-04.4.3: Phê duyệt đơn báo nghỉ của học sinh

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-04.4.3` |
| **Tên Use Case** | Phê duyệt đơn báo nghỉ của học sinh |
| **Mục tiêu** | Gia sư đồng ý cho học sinh nghỉ buổi học sắp tới theo đơn của Phụ huynh và tự động mở buổi học bù nếu có lịch bù phù hợp. |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Đơn báo nghỉ của học sinh đang ở trạng thái Chờ gia sư duyệt và buổi học gốc đang ở trạng thái Đã lên lịch. |
| **Kích hoạt (Trigger)** | Gia sư bấm nút 'Phê duyệt' trên đơn báo nghỉ của học sinh đang chờ duyệt. |
| **Luồng chính (Basic Flow)** | 1. Gia sư kiểm tra lý do và lịch học bù Phụ huynh đề xuất, bấm 'Phê duyệt'.<br>2. Hệ thống kiểm tra lại trạng thái đơn, trạng thái buổi gốc và xác nhận lịch bù không bị trùng.<br>3. Gia sư xác nhận duyệt đơn.<br>4. Hệ thống cập nhật đơn thành Đã duyệt, hủy/dời buổi gốc và gửi thông báo xác nhận tới Phụ huynh. |
| **Luồng thay thế** | **4.1** *(Tại bước 4)*: [«extend» Tự động tạo buổi học bù mới] Nếu đơn có lịch học bù hợp lệ → Tự động tạo thêm buổi học bù mới trạng thái Đã lên lịch trên lịch lớp. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Đơn đã xử lý trước đó hoặc buổi gốc đã thay đổi trạng thái → Báo xung đột trạng thái.<br>**2.2** *(Tại bước 2)*: Khung giờ học bù đã bị trùng với lịch mới phát sinh → Chặn duyệt và thông báo xung đột. |
| **Quy tắc áp dụng** | - Đơn báo nghỉ học của học sinh không bị trừ điểm Karma hay trừ buổi học. |
| **Hậu điều kiện** | Đơn chuyển sang Đã duyệt, buổi gốc được đánh dấu Nghỉ/Dời lịch và tự động tạo buổi học bù mới (nếu có lịch bù). |

##### UC-04.4.4: Từ chối đơn báo nghỉ của học sinh

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-04.4.4` |
| **Tên Use Case** | Từ chối đơn báo nghỉ của học sinh |
| **Mục tiêu** | Gia sư từ chối đơn báo nghỉ/học bù của học sinh khi lịch học bù đề xuất không phù hợp với lịch giảng dạy của gia sư. |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Đơn đang ở trạng thái Chờ gia sư duyệt. |
| **Kích hoạt (Trigger)** | Gia sư bấm nút 'Từ chối' trên đơn báo nghỉ của học sinh đang chờ duyệt. |
| **Luồng chính (Basic Flow)** | 1. Gia sư bấm nút 'Từ chối' và nhập ghi chú lý do/gợi ý giờ bù khác.<br>2. Hệ thống kiểm tra đơn vẫn đang chờ duyệt.<br>3. Gia sư xác nhận từ chối.<br>4. Hệ thống cập nhật trạng thái đơn sang Từ chối, giữ nguyên buổi học gốc và gửi thông báo cho Phụ huynh. |
| **Luồng thay thế** | **4.1** *(Tại bước 4)*: Phụ huynh nhận thông báo từ chối có thể tạo đơn mới với khung giờ học bù phù hợp hơn. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Đơn đã được xử lý trước đó → Báo lỗi trạng thái đã thay đổi. |
| **Quy tắc áp dụng** | - Việc từ chối không làm thay đổi hay xóa buổi học gốc trên thời khóa biểu. |
| **Hậu điều kiện** | Đơn chuyển sang Từ chối; buổi học gốc giữ nguyên trạng thái Đã lên lịch và gửi thông báo lại cho Phụ huynh. |

---

### 3.4.5. Chức năng Quản lý danh sách và thời khóa biểu lớp học (`04.5`)

#### A. Sơ đồ Use Case Cấp 2: Quản lý danh sách và thời khóa biểu lớp học

- **File draw.io Cấp 2:** [UC_Cap2_04_05_Quan_Ly_Danh_Sach_Va_Lich_Lop_Hoc.drawio](drawio/use_case/Cap_2_Chi_Tiet/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/UC_Cap2_04_05_Quan_Ly_Danh_Sach_Va_Lich_Lop_Hoc.drawio)

```mermaid
flowchart LR
    act_main["Quản trị viên"]
    subgraph SYS["CẤP 2 (04.5): QUẢN LÝ DANH SÁCH VÀ THỜI KHÓA BIỂU LỚP HỌC"]
        u1(["UC-04.5.1: Xem danh sách lớp học"])
        u2(["UC-04.5.2: Tra cứu hồ sơ lớp học 360 độ"])
        u3(["UC-04.5.3: Thiết lập thời khóa biểu cố định của lớp"])
        u4(["UC-04.5.4: Sinh lịch buổi học theo tháng"])
        u5(["UC-04.5.5: Kích hoạt tự động xác nhận buổi quá 48 giờ"])
        u6(["Lọc theo trạng thái và tìm kiếm lớp học"])
        u7(["Kiểm tra trùng lịch học sinh và gia sư"])
    end
    act_main --- u1
    act_main --- u2
    act_main --- u3
    act_main --- u4
    act_main --- u5
    u6 -.->|«extend»| u1
    u3 -.->|«include»| u7
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_main actor;
    class u1,u2,u3,u4,u5,u6,u7 uc;
```

**Quan hệ phụ thuộc trên sơ đồ Cấp 2:**
- «extend»: Lọc theo trạng thái và tìm kiếm lớp học → Xem danh sách lớp học
- «include»: Thiết lập thời khóa biểu cố định của lớp → Kiểm tra trùng lịch học sinh và gia sư

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-04.5.1: Xem danh sách lớp học

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-04.5.1` |
| **Tên Use Case** | Xem danh sách lớp học |
| **Mục tiêu** | Quản trị viên giám sát toàn bộ danh sách các lớp học trên toàn hệ thống cùng tiến độ giảng dạy, trạng thái lớp và cảnh báo sức khỏe lớp. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Quản trị viên đã đăng nhập vào cổng Quản trị. |
| **Kích hoạt (Trigger)** | Quản trị viên chọn mục 'Quản lý lớp học' → 'Danh sách lớp học' trên cổng Admin. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên mở mục 'Danh sách lớp học'.<br>2. Hệ thống tải danh sách lớp học gồm mã lớp, môn học, học sinh, phụ huynh, gia sư, học phí/buổi, số buổi đã xác nhận và trạng thái lớp.<br>3. Quản trị viên rà soát tình trạng vận hành các lớp.<br>4. Hệ thống hiển thị trực quan nhãn trạng thái (Đang học, Tạm dừng, Đã đóng) và nút mở hồ sơ lớp 360 độ. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: [«extend» Lọc theo trạng thái và tìm kiếm lớp học] Quản trị viên tìm theo tên học sinh/gia sư/môn học hoặc lọc theo trạng thái lớp → Cập nhật danh sách ngay lập tức. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Không có lớp học nào khớp bộ lọc → Hiển thị thông báo không tìm thấy lớp phù hợp. |
| **Quy tắc áp dụng** | - Danh sách hỗ trợ phân trang và sắp xếp các lớp mới mở lên đầu. |
| **Hậu điều kiện** | Hiển thị bảng danh sách toàn bộ lớp học kèm thông tin tổng quan. |

##### UC-04.5.2: Tra cứu hồ sơ lớp học 360 độ

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-04.5.2` |
| **Tên Use Case** | Tra cứu hồ sơ lớp học 360 độ |
| **Mục tiêu** | Quản trị viên xem toàn cảnh một lớp học: thông tin gia đình – học sinh – gia sư, thời khóa biểu cố định, toàn bộ lịch sử buổi học, đơn báo nghỉ, đánh giá, khiếu nại và lịch sử cọc/hoàn cọc liên quan. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Lớp học tồn tại trên hệ thống. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm xem chi tiết một lớp học từ danh sách hoặc từ cảnh báo sức khỏe lớp. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên chọn mở chi tiết một lớp học.<br>2. Hệ thống tải tổng hợp thông tin lớp, thời khóa biểu cố định, danh sách buổi học, các đơn báo nghỉ, đánh giá phụ huynh, yêu cầu bảo hành và giao dịch cọc liên quan.<br>3. Quản trị viên chuyển qua lại giữa các tab thông tin chi tiết.<br>4. Hệ thống hiển thị dữ liệu đối soát đầy đủ và các thao tác quản trị (cập nhật TKB, sinh lịch, xử lý đóng/đổi lớp). |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Mở xem nhanh bảng đối soát học phí từng tháng ngay trong hồ sơ lớp → Hiển thị số buổi đã xác nhận và tổng học phí tương ứng. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Lớp học không tồn tại → Thông báo không tìm thấy lớp học. |
| **Quy tắc áp dụng** | - Hồ sơ lớp 360 độ là đầu mối dữ liệu chuẩn để Admin đối chiếu khi giải quyết khiếu nại hoặc bảo hành lớp. |
| **Hậu điều kiện** | Hiển thị đầy đủ hồ sơ tổng hợp 360 độ của lớp học phục vụ điều hành và đối soát. |

##### UC-04.5.3: Thiết lập thời khóa biểu cố định của lớp

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-04.5.3` |
| **Tên Use Case** | Thiết lập thời khóa biểu cố định của lớp |
| **Mục tiêu** | Quản trị viên thêm mới hoặc điều chỉnh các khung giờ học cố định hàng tuần của lớp học khi hai bên thống nhất đổi lịch cố định. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Lớp học đang ở trạng thái Hoạt động. |
| **Kích hoạt (Trigger)** | Quản trị viên mở mục 'Thời khóa biểu cố định' trong chi tiết lớp học và bấm Chỉnh sửa. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên chọn các thứ trong tuần cùng khung giờ bắt đầu – kết thúc mới cho lớp học.<br>2. Hệ thống thực hiện [«include» Kiểm tra trùng lịch học sinh và gia sư].<br>3. Quản trị viên bấm 'Lưu thời khóa biểu'.<br>4. Hệ thống xác nhận không có khung giờ nào trùng với các lớp khác của học sinh hoặc gia sư; lưu TKB mới, ghi Audit Log và thông báo cho Phụ huynh & Gia sư. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Quản trị viên hủy chỉnh sửa → Giữ nguyên thời khóa biểu cố định cũ. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Giờ kết thúc không lớn hơn giờ bắt đầu hoặc trùng khung giờ nội bộ trong cùng lớp → Báo lỗi định dạng lịch.<br>**2.2** *(Tại bước 2)*: Khung giờ mới trùng với lớp học khác của học sinh hoặc lớp dạy khác của gia sư → Chặn lưu và nêu rõ lớp bị xung đột. |
| **Quy tắc áp dụng** | - Mọi thay đổi thời khóa biểu cố định đều bắt buộc kiểm tra chống trùng lịch hai phía (học sinh và gia sư). |
| **Hậu điều kiện** | Thời khóa biểu cố định mới được lưu thành công và làm căn cứ cho các lần sinh lịch buổi học tiếp theo. |

##### UC-04.5.4: Sinh lịch buổi học theo tháng

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-04.5.4` |
| **Tên Use Case** | Sinh lịch buổi học theo tháng |
| **Mục tiêu** | Quản trị viên chủ động sinh danh sách buổi học dự kiến theo tháng cho một lớp học cụ thể nhằm hỗ trợ phụ huynh và gia sư. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Lớp đang hoạt động và đã thiết lập thời khóa biểu cố định. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Sinh lịch tháng' trong chi tiết lớp học. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên chọn Tháng/Năm và bấm 'Sinh lịch tháng'.<br>2. Hệ thống đọc thời khóa biểu cố định và đối chiếu các buổi đã có.<br>3. Hệ thống tạo mới các buổi học dự kiến còn thiếu và cập nhật ngay lên bảng lịch lớp. |
| **Luồng thay thế** | **2.1** *(Tại bước 2)*: Các buổi của tháng đã tồn tại đầy đủ → Không tạo trùng lặp và thông báo lịch đã đủ. |
| **Luồng ngoại lệ** | **2.2** *(Tại bước 2)*: Lớp chưa có TKB cố định hoặc đã đóng → Chặn sinh lịch. |
| **Quy tắc áp dụng** | - Giữ nguyên nguyên tắc chống trùng lịch thống nhất toàn hệ thống. |
| **Hậu điều kiện** | Các buổi học dự kiến còn thiếu trong tháng được tạo tự động. |

##### UC-04.5.5: Kích hoạt tự động xác nhận buổi quá 48 giờ

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-04.5.5` |
| **Tên Use Case** | Kích hoạt tự động xác nhận buổi quá 48 giờ |
| **Mục tiêu** | Quản trị viên chủ động kích hoạt tác vụ quét và tự động xác nhận các buổi học đã điểm danh quá 48 giờ mà Phụ huynh chưa xác nhận hoặc khiếu nại (bên cạnh lịch chạy tự động định kỳ của hệ thống). |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Quản trị viên đã đăng nhập vào cổng Quản trị. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Chạy xác nhận tự động quá 48 giờ' trên màn hình quản lý lớp/buổi học. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên bấm nút 'Xác nhận tự động buổi quá 48h' và xác nhận thao tác.<br>2. Hệ thống quét tất cả các buổi học ở trạng thái Đã điểm danh có thời điểm kết thúc và cập nhật quá 48 giờ.<br>3. Quản trị viên xem báo cáo kết quả xử lý.<br>4. Hệ thống chuyển trạng thái các buổi hợp lệ sang Đã xác nhận, gửi thông báo cho các bên liên quan, ghi Audit Log và hiển thị số lượng buổi đã được xử lý. |
| **Luồng thay thế** | **2.1** *(Tại bước 2)*: Không có buổi nào quá hạn 48 giờ → Thông báo có 0 buổi cần tự động xác nhận. |
| **Luồng ngoại lệ** | **2.2** *(Tại bước 2)*: Các buổi đang ở trạng thái Khiếu nại → Tuyệt đối bỏ qua, không tự động xác nhận. |
| **Quy tắc áp dụng** | - Chỉ tự động xác nhận các buổi ở trạng thái Đã điểm danh (chờ duyệt) đã quá 48 giờ; không áp dụng cho buổi đang khiếu nại. |
| **Hậu điều kiện** | Toàn bộ buổi học đủ điều kiện quá hạn SLA 48 giờ được chuyển sang Đã xác nhận tự động và cập nhật đối soát học phí. |

---

## 3.5. PHÂN HỆ 05: QUẢN LÝ BẢO HÀNH LỚP, ĐÁNH GIÁ VÀ KHIẾU NẠI

### 3.5.0. Sơ đồ Use Case Cấp 1: Phân hệ Quản lý bảo hành lớp, đánh giá và khiếu nại

- **File draw.io Cấp 1:** [05_UC_Cap1_Bao_Hanh_Danh_Gia_Va_Khieu_Nai.drawio](drawio/use_case/Cap_1_Phan_He/05_UC_Cap1_Bao_Hanh_Danh_Gia_Va_Khieu_Nai.drawio) *(chỉ gồm các cụm chức năng con, không CRUD/`«include»`/`«extend»`)*

```mermaid
flowchart LR
    act_parent["Phụ huynh"]
    act_tutor["Gia sư"]
    act_admin["Quản trị viên"]
    subgraph SYS["PHÂN HỆ 05: QUẢN LÝ BẢO HÀNH LỚP, ĐÁNH GIÁ VÀ KHIẾU NẠI"]
        uc_1(["Đánh giá gia sư và gửi yêu cầu đổi, hủy lớp"])
        uc_2(["Phản hồi yêu cầu đổi, hủy lớp và xem đánh giá"])
        uc_3(["Xử lý yêu cầu đổi gia sư và đóng lớp"])
        uc_4(["Kiểm duyệt đánh giá phụ huynh"])
        uc_5(["Giải quyết khiếu nại ca dạy"])
    end
    act_parent --- uc_1
    act_tutor --- uc_2
    act_admin --- uc_3
    act_admin --- uc_4
    act_admin --- uc_5
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_parent,act_tutor,act_admin actor;
    class uc_1,uc_2,uc_3,uc_4,uc_5 uc;
```

---

### 3.5.1. Chức năng Đánh giá gia sư và gửi yêu cầu đổi, hủy lớp (`05.1`)

#### A. Sơ đồ Use Case Cấp 2: Đánh giá gia sư và gửi yêu cầu đổi, hủy lớp

- **File draw.io Cấp 2:** [UC_Cap2_05_01_Danh_Gia_Va_Yeu_Cau_Doi_Huy_Lop.drawio](drawio/use_case/Cap_2_Chi_Tiet/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/UC_Cap2_05_01_Danh_Gia_Va_Yeu_Cau_Doi_Huy_Lop.drawio)

```mermaid
flowchart LR
    act_main["Phụ huynh"]
    subgraph SYS["CẤP 2 (05.1): ĐÁNH GIÁ GIA SƯ VÀ GỬI YÊU CẦU ĐỔI, HỦY LỚP"]
        u1(["UC-05.1.1: Xem danh sách đánh giá đã gửi"])
        u2(["UC-05.1.2: Gửi hoặc cập nhật đánh giá chất lượng gia sư"])
        u3(["UC-05.1.3: Gửi yêu cầu đổi gia sư hoặc hủy lớp"])
        u4(["UC-05.1.4: Theo dõi trạng thái xử lý đổi gia sư, hủy lớp"])
        u5(["Tính lại điểm đánh giá trung bình gia sư"])
        u6(["Thưởng điểm Karma khi đánh giá 5 sao lần đầu"])
        u7(["Rút lại yêu cầu đổi gia sư hoặc hủy lớp"])
    end
    act_main --- u1
    act_main --- u2
    act_main --- u3
    act_main --- u4
    u2 -.->|«include»| u5
    u6 -.->|«extend»| u2
    u7 -.->|«extend»| u3
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_main actor;
    class u1,u2,u3,u4,u5,u6,u7 uc;
```

**Quan hệ phụ thuộc trên sơ đồ Cấp 2:**
- «include»: Gửi hoặc cập nhật đánh giá chất lượng gia sư → Tính lại điểm đánh giá trung bình gia sư
- «extend»: Thưởng điểm Karma khi đánh giá 5 sao lần đầu → Gửi hoặc cập nhật đánh giá chất lượng gia sư
- «extend»: Rút lại yêu cầu đổi gia sư hoặc hủy lớp → Gửi yêu cầu đổi gia sư hoặc hủy lớp

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-05.1.1: Xem danh sách đánh giá đã gửi

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-05.1.1` |
| **Tên Use Case** | Xem danh sách đánh giá đã gửi |
| **Mục tiêu** | Phụ huynh xem lại toàn bộ các đánh giá chất lượng gia sư mà mình đã gửi theo từng lớp học cùng phản hồi từ trung tâm (nếu có). |
| **Tác nhân chính** | Phụ huynh |
| **Tiền điều kiện** | Phụ huynh đã đăng nhập vào Cổng Phụ huynh. |
| **Kích hoạt (Trigger)** | Phụ huynh mở mục đánh giá trên màn hình quản lý lớp học. |
| **Luồng chính (Basic Flow)** | 1. Phụ huynh mở khu vực đánh giá gia sư.<br>2. Hệ thống tải danh sách toàn bộ đánh giá do tài khoản Phụ huynh đã gửi.<br>3. Phụ huynh xem chi tiết số sao, nhận xét và lịch sử chỉnh sửa (nếu từng cập nhật).<br>4. Hệ thống hiển thị đầy đủ nội dung đánh giá kèm phản hồi từ trung tâm (nếu Admin đã phản hồi). |
| **Luồng thay thế** | **4.1** *(Tại bước 4)*: Lớp đang học đã gửi đánh giá trước đó → Cho phép bấm 'Cập nhật đánh giá' để chỉnh sửa lại số sao/nhận xét. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Chưa gửi đánh giá nào → Hiển thị trạng thái trống. |
| **Quy tắc áp dụng** | - Mỗi lớp học có tối đa 1 đánh giá chính thức từ Phụ huynh; các lần cập nhật khi lớp đang học sẽ lưu lịch sử phiên bản chỉnh sửa. |
| **Hậu điều kiện** | Hiển thị danh sách đánh giá đã gửi gồm số sao, nhận xét, thời gian gửi và phản hồi của Quản trị viên. |

##### UC-05.1.2: Gửi hoặc cập nhật đánh giá chất lượng gia sư

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-05.1.2` |
| **Tên Use Case** | Gửi hoặc cập nhật đánh giá chất lượng gia sư |
| **Mục tiêu** | Phụ huynh chấm điểm (1–5 sao) và viết nhận xét về chất lượng giảng dạy của gia sư cho lớp học của con. |
| **Tác nhân chính** | Phụ huynh |
| **Tiền điều kiện** | Phụ huynh sở hữu lớp học; nếu lớp đã đóng thì phải có ít nhất 1 buổi học thực tế và chưa từng gửi đánh giá trước đó. |
| **Kích hoạt (Trigger)** | Phụ huynh bấm nút 'Đánh giá gia sư' tại một lớp đang học hoặc đã kết thúc có ít nhất 1 buổi học thực tế. |
| **Luồng chính (Basic Flow)** | 1. Phụ huynh chọn số sao (1–5 sao), nhập nội dung nhận xét và bấm 'Gửi đánh giá'.<br>2. Hệ thống kiểm tra điều kiện lớp học hợp lệ; nếu lớp đang học và đã có đánh giá trước đó thì lưu bản cũ vào lịch sử chỉnh sửa.<br>3. Hệ thống thực hiện [«include» Tính lại điểm đánh giá trung bình gia sư] từ tất cả đánh giá đang hiển thị, sau đó gửi thông báo tới gia sư và Admin. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: [«extend» Thưởng điểm Karma khi đánh giá 5 sao lần đầu] Nếu phụ huynh chấm 5 sao và lớp học này chưa từng được thưởng Karma đánh giá 5 sao trước đó → Hệ thống tự động cộng +2 điểm Karma cho gia sư (chặn hành vi sửa 5★ → 4★ → 5★ để trục lợi điểm). |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Lớp đã đóng khi chưa có buổi học thực tế nào → Chặn gửi đánh giá.<br>**2.2** *(Tại bước 2)*: Lớp đã đóng và phụ huynh đã gửi đánh giá rồi → Không cho gửi lại hoặc sửa thêm. |
| **Quy tắc áp dụng** | - Thưởng +2 điểm Karma chỉ áp dụng tối đa 1 lần duy nhất cho mỗi lớp khi nhận đánh giá 5 sao.<br>- Lớp đã đóng nhưng chưa diễn ra buổi học thực tế nào không được phép đánh giá. |
| **Hậu điều kiện** | Đánh giá được lưu, điểm đánh giá trung bình của gia sư được tính lại và thưởng +2 Karma nếu là lần đầu chấm 5 sao cho lớp đó. |

##### UC-05.1.3: Gửi yêu cầu đổi gia sư hoặc hủy lớp

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-05.1.3` |
| **Tên Use Case** | Gửi yêu cầu đổi gia sư hoặc hủy lớp |
| **Mục tiêu** | Phụ huynh gửi yêu cầu bảo hành đổi sang gia sư khác hoặc yêu cầu kết thúc/hủy lớp học kèm lý do cụ thể (bước 1/3 của quy trình đối chứng 3 bên). |
| **Tác nhân chính** | Phụ huynh |
| **Tiền điều kiện** | Lớp đang ở trạng thái Hoạt động và chưa có yêu cầu đổi/hủy lớp nào đang chờ xử lý. |
| **Kích hoạt (Trigger)** | Phụ huynh bấm nút 'Yêu cầu đổi gia sư' hoặc 'Yêu cầu hủy lớp' trên màn hình chi tiết lớp đang hoạt động. |
| **Luồng chính (Basic Flow)** | 1. Phụ huynh chọn loại yêu cầu (Đổi gia sư hoặc Kết thúc/Hủy lớp), nhập lý do chi tiết và bấm gửi.<br>2. Hệ thống kiểm tra lớp chưa có yêu cầu bảo hành/đóng lớp nào đang chờ xử lý.<br>3. Phụ huynh xác nhận gửi yêu cầu.<br>4. Hệ thống tạo yêu cầu ở trạng thái Chờ xử lý, gửi thông báo cho Gia sư vào phản hồi đối chứng và thông báo cho Quản trị viên. |
| **Luồng thay thế** | **4.1** *(Tại bước 4)*: [«extend» Rút lại yêu cầu đổi gia sư hoặc hủy lớp] Khi yêu cầu vẫn đang chờ xử lý mà hai bên đã tự trao đổi ổn thỏa hoặc phụ huynh bấm nhầm, phụ huynh bấm 'Rút lại yêu cầu' → Hệ thống đóng yêu cầu ở trạng thái Đã rút, gửi thông báo tới gia sư và giữ lớp hoạt động bình thường. |
| **Luồng ngoại lệ** | **1.1** *(Tại bước 1)*: Bỏ trống lý do gửi yêu cầu → Báo lỗi yêu cầu điền lý do rõ ràng.<br>**2.1** *(Tại bước 2)*: Lớp đã có một yêu cầu đổi gia sư/hủy lớp đang chờ xử lý → Chặn gửi trùng yêu cầu mới. |
| **Quy tắc áp dụng** | - Áp dụng quy trình 3 bước minh bạch: (1) Phụ huynh gửi yêu cầu → (2) Gia sư xác nhận đồng ý hoặc phản đối giải trình → (3) Quản trị viên phân xử cuối cùng. |
| **Hậu điều kiện** | Yêu cầu được tạo ở trạng thái Chờ gia sư phản hồi đối chứng và Quản trị viên xem xét. |

##### UC-05.1.4: Theo dõi trạng thái xử lý đổi gia sư, hủy lớp

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-05.1.4` |
| **Tên Use Case** | Theo dõi trạng thái xử lý đổi gia sư, hủy lớp |
| **Mục tiêu** | Phụ huynh theo dõi tiến độ xử lý yêu cầu đổi gia sư hoặc hủy lớp: phản hồi đối chứng của gia sư và quyết định cuối cùng của Quản trị viên. |
| **Tác nhân chính** | Phụ huynh |
| **Tiền điều kiện** | Phụ huynh đã từng gửi yêu cầu đổi gia sư hoặc hủy lớp cho lớp tương ứng. |
| **Kích hoạt (Trigger)** | Phụ huynh xem khung trạng thái yêu cầu bảo hành/hủy lớp trong chi tiết lớp học. |
| **Luồng chính (Basic Flow)** | 1. Phụ huynh mở chi tiết lớp học có yêu cầu đổi gia sư hoặc hủy lớp.<br>2. Hệ thống tải thông tin yêu cầu bảo hành gần nhất của lớp.<br>3. Phụ huynh xem chi tiết từng mốc xử lý.<br>4. Hệ thống hiển thị loại yêu cầu, lý do phụ huynh gửi, trạng thái phản hồi của gia sư (Chờ phản hồi / Đã đồng ý / Phản đối) và quyết định cuối cùng của Admin. |
| **Luồng thay thế** | **4.1** *(Tại bước 4)*: Admin đã duyệt Đổi gia sư → Hiển thị liên kết dẫn tới Yêu cầu tìm gia sư thay thế mới vừa được hệ thống tự tạo. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Không có yêu cầu nào của lớp → Ẩn khung theo dõi bảo hành. |
| **Quy tắc áp dụng** | - Mọi ý kiến đối chứng và kết luận phân xử đều được lưu giữ minh bạch theo từng lớp học. |
| **Hậu điều kiện** | Hiển thị đầy đủ trạng thái hiện tại, ý kiến phản hồi của gia sư và ghi chú giải quyết của Quản trị viên. |

---

### 3.5.2. Chức năng Phản hồi yêu cầu đổi, hủy lớp và xem đánh giá (`05.2`)

#### A. Sơ đồ Use Case Cấp 2: Phản hồi yêu cầu đổi, hủy lớp và xem đánh giá

- **File draw.io Cấp 2:** [UC_Cap2_05_02_Phan_Hoi_Doi_Huy_Lop_Va_Xem_Danh_Gia.drawio](drawio/use_case/Cap_2_Chi_Tiet/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/UC_Cap2_05_02_Phan_Hoi_Doi_Huy_Lop_Va_Xem_Danh_Gia.drawio)

```mermaid
flowchart LR
    act_main["Gia sư"]
    subgraph SYS["CẤP 2 (05.2): PHẢN HỒI YÊU CẦU ĐỔI, HỦY LỚP VÀ XEM ĐÁNH GIÁ"]
        u1(["UC-05.2.1: Xem danh sách đánh giá từ phụ huynh"])
        u2(["UC-05.2.2: Xem yêu cầu đổi gia sư hoặc hủy lớp liên quan"])
        u3(["UC-05.2.3: Đồng ý yêu cầu đổi gia sư hoặc hủy lớp"])
        u4(["UC-05.2.4: Phản đối yêu cầu đổi gia sư hoặc hủy lớp"])
        u5(["Nhập lý do giải trình đối chứng"])
    end
    act_main --- u1
    act_main --- u2
    act_main --- u3
    act_main --- u4
    u4 -.->|«include»| u5
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_main actor;
    class u1,u2,u3,u4,u5 uc;
```

**Quan hệ phụ thuộc trên sơ đồ Cấp 2:**
- «include»: Phản đối yêu cầu đổi gia sư hoặc hủy lớp → Nhập lý do giải trình đối chứng

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-05.2.1: Xem danh sách đánh giá từ phụ huynh

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-05.2.1` |
| **Tên Use Case** | Xem danh sách đánh giá từ phụ huynh |
| **Mục tiêu** | Gia sư xem toàn bộ đánh giá (số sao, nhận xét) mà các phụ huynh đã gửi cho mình cùng điểm đánh giá trung bình tổng hợp. |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Gia sư đã đăng nhập. |
| **Kích hoạt (Trigger)** | Gia sư chọn mục 'Đánh giá từ phụ huynh' trên Cổng Gia sư. |
| **Luồng chính (Basic Flow)** | 1. Gia sư chọn mục 'Đánh giá từ phụ huynh'.<br>2. Hệ thống tải danh sách các đánh giá đang hiển thị thuộc tài khoản gia sư kèm điểm sao trung bình.<br>3. Gia sư xem nội dung nhận xét và phản hồi của trung tâm.<br>4. Hệ thống hiển thị tên lớp/môn học, số sao, nhận xét của phụ huynh và ngày đánh giá. |
| **Luồng thay thế** | **2.1** *(Tại bước 2)*: Gia sư chưa có đánh giá nào → Hiển thị trạng thái trống. |
| **Luồng ngoại lệ** | **2.2** *(Tại bước 2)*: Lỗi tải dữ liệu → Hiển thị thông báo thử lại. |
| **Quy tắc áp dụng** | - Các đánh giá bị Quản trị viên ẩn kiểm duyệt không hiển thị và không tính vào điểm trung bình. |
| **Hậu điều kiện** | Hiển thị điểm đánh giá trung bình, phân bố số sao và danh sách chi tiết từng đánh giá công khai. |

##### UC-05.2.2: Xem yêu cầu đổi gia sư hoặc hủy lớp liên quan

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-05.2.2` |
| **Tên Use Case** | Xem yêu cầu đổi gia sư hoặc hủy lớp liên quan |
| **Mục tiêu** | Gia sư xem chi tiết yêu cầu đổi gia sư hoặc hủy lớp mà Phụ huynh vừa gửi đối với lớp mình đang phụ trách để chuẩn bị phản hồi đối chứng (bước 2/3). |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Lớp thuộc quyền phụ trách của gia sư và có yêu cầu bảo hành/hủy lớp đang chờ xử lý. |
| **Kích hoạt (Trigger)** | Gia sư bấm vào thông báo hoặc mở chi tiết lớp đang có cảnh báo yêu cầu đổi/hủy lớp. |
| **Luồng chính (Basic Flow)** | 1. Gia sư mở chi tiết lớp đang có yêu cầu đổi gia sư hoặc hủy lớp.<br>2. Hệ thống hiển thị thông báo nổi bật kèm nội dung yêu cầu, lý do phụ huynh gửi và thời điểm tạo.<br>3. Gia sư kiểm tra lại đối soát các buổi học đã dạy để đối chứng.<br>4. Hệ thống hiển thị rõ hai hành động: 'Đồng ý yêu cầu' và 'Phản đối / Giải trình'. |
| **Luồng thay thế** | **2.1** *(Tại bước 2)*: Gia sư đã gửi phản hồi trước đó → Hiển thị trạng thái phản hồi đã gửi (Đã đồng ý hoặc Đã phản đối) và chờ Admin phân xử cuối cùng. |
| **Luồng ngoại lệ** | **2.2** *(Tại bước 2)*: Phụ huynh đã rút lại yêu cầu trước khi gia sư xem → Thông báo yêu cầu đã được hủy bỏ, lớp tiếp tục học bình thường. |
| **Quy tắc áp dụng** | - Mỗi yêu cầu đổi/hủy lớp gia sư chỉ được gửi quyết định phản hồi đối chứng một lần. |
| **Hậu điều kiện** | Hiển thị đầy đủ loại yêu cầu, lý do phụ huynh nêu, số buổi đã dạy và hai lựa chọn Đồng ý / Phản đối. |

##### UC-05.2.3: Đồng ý yêu cầu đổi gia sư hoặc hủy lớp

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-05.2.3` |
| **Tên Use Case** | Đồng ý yêu cầu đổi gia sư hoặc hủy lớp |
| **Mục tiêu** | Gia sư xác nhận đồng thuận với yêu cầu đổi gia sư hoặc kết thúc lớp của phụ huynh để Quản trị viên nhanh chóng chốt đóng lớp và tính toán hoàn cọc (nếu đủ điều kiện). |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Yêu cầu đang ở trạng thái Chờ xử lý và gia sư chưa gửi phản hồi đối chứng trước đó. |
| **Kích hoạt (Trigger)** | Gia sư bấm nút 'Đồng ý yêu cầu' trên khung yêu cầu đổi/hủy lớp. |
| **Luồng chính (Basic Flow)** | 1. Gia sư bấm nút 'Đồng ý yêu cầu', nhập ghi chú xác nhận (tùy chọn) và bấm gửi.<br>2. Hệ thống kiểm tra gia sư đúng là người phụ trách lớp và chưa phản hồi yêu cầu này trước đó.<br>3. Hệ thống lưu trạng thái phản hồi gia sư là Đã đồng ý kèm thời điểm xác nhận và gửi thông báo tới Quản trị viên xử lý bước cuối. |
| **Luồng thay thế** | **1.1** *(Tại bước 1)*: Gia sư nhập thêm ghi chú đề xuất đối soát buổi học cuối → Lưu kèm hồ sơ để Admin xem khi quyết định hoàn cọc. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Gia sư đã phản hồi yêu cầu này trước đó hoặc yêu cầu không còn trạng thái Chờ xử lý → Chặn gửi lại. |
| **Quy tắc áp dụng** | - Sự đồng thuận của gia sư là cơ sở quan trọng để Quản trị viên giải quyết nhanh bước cuối, không tự động đóng lớp trước khi Admin phê duyệt. |
| **Hậu điều kiện** | Ghi nhận quyết định Đồng ý của gia sư và gửi thông báo ngay tới Quản trị viên phê duyệt bước 3/3. |

##### UC-05.2.4: Phản đối yêu cầu đổi gia sư hoặc hủy lớp

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-05.2.4` |
| **Tên Use Case** | Phản đối yêu cầu đổi gia sư hoặc hủy lớp |
| **Mục tiêu** | Gia sư gửi phản đối kèm lý do giải trình đối chứng (ví dụ phụ huynh bấm nhầm, còn buổi học chưa đối soát, hoặc lý do không đúng thực tế) để Quản trị viên xem xét công bằng. |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Yêu cầu đang ở trạng thái Chờ xử lý và gia sư chưa phản hồi trước đó. |
| **Kích hoạt (Trigger)** | Gia sư bấm nút 'Phản đối & Giải trình' trên khung yêu cầu đổi/hủy lớp. |
| **Luồng chính (Basic Flow)** | 1. Gia sư bấm nút 'Phản đối & Giải trình'.<br>2. Hệ thống mở hộp thoại bắt buộc thực hiện [«include» Nhập lý do giải trình đối chứng].<br>3. Gia sư nhập rõ lý do phản đối/giải trình và bấm xác nhận.<br>4. Hệ thống kiểm tra nội dung giải trình không được để trống.<br>5. Hệ thống lưu trạng thái Phản đối kèm giải trình của gia sư và gửi thông báo cảnh báo tới Quản trị viên để hòa giải hoặc phân xử. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Gia sư bấm Hủy trước khi gửi → Chưa ghi nhận phản hồi. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Yêu cầu đã được gia sư phản hồi trước đó → Báo lỗi không cho phản hồi trùng.<br>**4.1** *(Tại bước 4)*: Bỏ trống lý do giải trình khi chọn Phản đối → Chặn gửi và yêu cầu nhập rõ lý do phản đối. |
| **Quy tắc áp dụng** | - Khi chọn Phản đối, gia sư bắt buộc phải nhập lý do giải trình để đảm bảo tính khách quan cho bước phân xử của Admin. |
| **Hậu điều kiện** | Ghi nhận trạng thái Phản đối cùng nội dung giải trình chi tiết và gửi cảnh báo tranh chấp tới Quản trị viên. |

---

### 3.5.3. Chức năng Xử lý yêu cầu đổi gia sư và đóng lớp (`05.3`)

#### A. Sơ đồ Use Case Cấp 2: Xử lý yêu cầu đổi gia sư và đóng lớp

- **File draw.io Cấp 2:** [UC_Cap2_05_03_Xu_Ly_Doi_Gia_Su_Va_Dong_Lop.drawio](drawio/use_case/Cap_2_Chi_Tiet/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/UC_Cap2_05_03_Xu_Ly_Doi_Gia_Su_Va_Dong_Lop.drawio)

```mermaid
flowchart LR
    act_main["Quản trị viên"]
    subgraph SYS["CẤP 2 (05.3): XỬ LÝ YÊU CẦU ĐỔI GIA SƯ VÀ ĐÓNG LỚP"]
        u1(["UC-05.3.1: Xem danh sách yêu cầu đổi gia sư và hủy lớp"])
        u2(["UC-05.3.2: Xem đối soát buổi học và phản hồi gia sư"])
        u3(["UC-05.3.3: Duyệt đổi gia sư mới"])
        u4(["UC-05.3.4: Đóng kết thúc lớp học (CLOSED)"])
        u5(["UC-05.3.5: Hòa giải giữ lớp tiếp tục hoạt động"])
        u6(["Đóng lớp cũ và tự mở yêu cầu tuyển mới"])
        u7(["Trừ điểm Karma hoặc lập phiếu hoàn cọc tỷ lệ"])
    end
    act_main --- u1
    act_main --- u2
    act_main --- u3
    act_main --- u4
    act_main --- u5
    u3 -.->|«include»| u6
    u7 -.->|«extend»| u3
    u7 -.->|«extend»| u4
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_main actor;
    class u1,u2,u3,u4,u5,u6,u7 uc;
```

**Quan hệ phụ thuộc trên sơ đồ Cấp 2:**
- «include»: Duyệt đổi gia sư mới → Đóng lớp cũ và tự mở yêu cầu tuyển mới
- «extend»: Trừ điểm Karma hoặc lập phiếu hoàn cọc tỷ lệ → Duyệt đổi gia sư mới
- «extend»: Trừ điểm Karma hoặc lập phiếu hoàn cọc tỷ lệ → Đóng kết thúc lớp học (CLOSED)

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-05.3.1: Xem danh sách yêu cầu đổi gia sư và hủy lớp

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-05.3.1` |
| **Tên Use Case** | Xem danh sách yêu cầu đổi gia sư và hủy lớp |
| **Mục tiêu** | Quản trị viên theo dõi danh sách toàn bộ yêu cầu bảo hành đổi gia sư và yêu cầu hủy/đóng lớp từ Phụ huynh kèm trạng thái phản hồi đối chứng của Gia sư. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Quản trị viên đã đăng nhập vào cổng Quản trị. |
| **Kích hoạt (Trigger)** | Quản trị viên chọn mục 'Quản lý lớp học' → 'Yêu cầu Hủy / Đổi GS' trên cổng Admin. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên mở mục 'Yêu cầu Hủy / Đổi GS'.<br>2. Hệ thống tải danh sách các yêu cầu ưu tiên các yêu cầu đang ở trạng thái Chờ xử lý lên đầu.<br>3. Quản trị viên rà soát danh sách và trạng thái phản hồi của gia sư.<br>4. Hệ thống làm nổi bật các yêu cầu có gia sư Phản đối để Quản trị viên ưu tiên liên hệ xác minh. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Lọc theo trạng thái (Chờ xử lý, Đã giải quyết, Đã hủy/hòa giải) → Hiển thị nhóm tương ứng. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Không có yêu cầu nào đang chờ xử lý → Hiển thị trạng thái trống. |
| **Quy tắc áp dụng** | - Tất cả yêu cầu Đổi gia sư và Kết thúc lớp đều tập trung tại một hàng đợi xử lý bảo hành duy nhất. |
| **Hậu điều kiện** | Hiển thị danh sách yêu cầu phân rõ loại (Đổi gia sư / Hủy lớp), trạng thái đối chứng của gia sư và trạng thái xử lý. |

##### UC-05.3.2: Xem đối soát buổi học và phản hồi gia sư

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-05.3.2` |
| **Tên Use Case** | Xem đối soát buổi học và phản hồi gia sư |
| **Mục tiêu** | Quản trị viên xem toàn bộ dữ liệu đối chiếu trước khi ra quyết định: số buổi đã dạy trong tháng đầu, mức hoàn cọc gợi ý theo tỷ lệ buổi chưa dạy, lý do phụ huynh và giải trình của gia sư. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Yêu cầu đang tồn tại trên hệ thống. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm mở chi tiết một yêu cầu Đổi gia sư / Hủy lớp. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên mở chi tiết một yêu cầu Hủy / Đổi gia sư.<br>2. Hệ thống tải thông tin lớp học, lý do phụ huynh, quyết định & giải trình của gia sư, tổng số buổi đã xác nhận và tiền cọc gốc của lớp.<br>3. Quản trị viên xem bảng tính mức hoàn cọc gợi ý theo tỷ lệ buổi chưa dạy trong tháng đầu.<br>4. Hệ thống hiển thị rõ số tiền hoàn cọc đề xuất (nếu còn trong định mức buổi tháng đầu) cùng các nút quyết định: Duyệt đổi GS, Đóng lớp, Hòa giải giữ lớp. |
| **Luồng thay thế** | **2.1** *(Tại bước 2)*: Gia sư chưa kịp phản hồi đối chứng nhưng Admin đã xác minh trực tiếp qua điện thoại → Vẫn cho phép Admin ghi chú xác minh và ra quyết định xử lý. |
| **Luồng ngoại lệ** | **2.2** *(Tại bước 2)*: Yêu cầu đã được xử lý trước đó → Hiển thị kết quả đã chốt ở chế độ chỉ đọc. |
| **Quy tắc áp dụng** | - Số tiền hoàn cọc theo tỷ lệ (nếu áp dụng) không bao giờ được vượt quá số tiền cọc gốc của lớp. |
| **Hậu điều kiện** | Hiển thị đầy đủ số liệu đối soát buổi học, tiền cọc gốc, số tiền hoàn cọc gợi ý theo tỷ lệ và ý kiến hai bên. |

##### UC-05.3.3: Duyệt đổi gia sư mới

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-05.3.3` |
| **Tên Use Case** | Duyệt đổi gia sư mới |
| **Mục tiêu** | Quản trị viên phê duyệt yêu cầu bảo hành đổi gia sư: đóng lớp học cũ, hủy mềm các buổi học tương lai chưa diễn ra, tự động tạo yêu cầu tìm gia sư mới thay thế và áp dụng trừ Karma hoặc hoàn cọc tỷ lệ (nếu có). |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Yêu cầu đang ở trạng thái Chờ xử lý. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Duyệt đổi gia sư mới' trên yêu cầu Đổi gia sư. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên chọn 'Duyệt đổi gia sư mới', nhập kết luận xử lý và xác định bên có lỗi (nếu có).<br>2. Hệ thống mở tùy chọn thiết lập mức trừ Karma (nếu lỗi gia sư) và tùy chọn tạo phiếu hoàn cọc theo tỷ lệ (nếu không do lỗi gia sư và còn trong hạn mức).<br>3. Quản trị viên bấm xác nhận duyệt đổi gia sư.<br>4. Hệ thống thực hiện [«include» Đóng lớp cũ và tự mở yêu cầu tuyển mới]: chuyển lớp cũ sang Đã đóng, hủy mềm các buổi Đã lên lịch tương lai, tự khởi tạo Yêu cầu tìm gia sư mới cho cùng học sinh/môn học, ghi Audit Log và thông báo tới Phụ huynh & Gia sư. |
| **Luồng thay thế** | **4.1** *(Tại bước 4)*: [«extend» Trừ điểm Karma hoặc lập phiếu hoàn cọc tỷ lệ] Nếu xác định lỗi gia sư → Trừ điểm Karma theo mức phạt Admin nhập; nếu không lỗi gia sư và chọn hoàn cọc tỷ lệ → Tự động tạo Phiếu hoàn cọc ở trạng thái Chờ chuyển khoản (không vượt quá tiền cọc gốc). |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Nhập số tiền hoàn cọc lớn hơn số tiền cọc gốc của lớp → Chặn xử lý và báo lỗi vượt cọc gốc.<br>**3.1** *(Tại bước 3)*: Yêu cầu đã được giải quyết trước đó → Báo xung đột trạng thái. |
| **Quy tắc áp dụng** | - Đổi gia sư luôn đóng lớp cũ (bảo toàn lịch sử buổi đã học với gia sư cũ) và sinh một yêu cầu tuyển mới độc lập để ghép gia sư mới sạch sẽ. |
| **Hậu điều kiện** | Lớp cũ đóng (CLOSED), buổi tương lai bị hủy mềm, yêu cầu tuyển gia sư thay thế mới được tạo tự động, đồng thời cập nhật Karma hoặc lập phiếu hoàn cọc tỷ lệ theo phán quyết. |

##### UC-05.3.4: Đóng kết thúc lớp học (CLOSED)

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-05.3.4` |
| **Tên Use Case** | Đóng kết thúc lớp học (CLOSED) |
| **Mục tiêu** | Quản trị viên chính thức kết thúc lớp học theo yêu cầu hủy lớp (hoặc khi hoàn thành khóa học), hủy mềm các buổi tương lai và xử lý Karma / phiếu hoàn cọc tỷ lệ nếu có. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Lớp học đang hoạt động (chưa ở trạng thái Đã đóng). |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Đóng lớp học' trên yêu cầu Hủy lớp hoặc trong hồ sơ lớp 360 độ. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên chọn 'Đóng lớp học', nhập lý do/kết luận đóng lớp.<br>2. Hệ thống kiểm tra số buổi đã dạy và tiền cọc gốc của lớp.<br>3. Quản trị viên xác nhận đóng kết thúc lớp học.<br>4. Hệ thống chuyển lớp sang Đã đóng (CLOSED), hủy mềm tất cả buổi Đã lên lịch trong tương lai, đóng các yêu cầu bảo hành đang chờ, ghi Audit Log và thông báo cho Phụ huynh & Gia sư. |
| **Luồng thay thế** | **4.1** *(Tại bước 4)*: [«extend» Trừ điểm Karma hoặc lập phiếu hoàn cọc tỷ lệ] Tùy kết luận phân xử lỗi, Quản trị viên có thể áp dụng trừ điểm Karma gia sư hoặc tạo Phiếu hoàn cọc theo tỷ lệ chưa dạy (không vượt quá cọc gốc). |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Số tiền hoàn cọc nhập vào vượt quá tiền cọc gốc → Chặn thao tác và yêu cầu nhập lại.<br>**2.2** *(Tại bước 2)*: Lớp học đã ở trạng thái Đã đóng trước đó → Thông báo lớp đã kết thúc. |
| **Quy tắc áp dụng** | - Đóng lớp vẫn giữ nguyên lịch sử gia sư, các buổi đã xác nhận và bảng đối soát học phí cũ. |
| **Hậu điều kiện** | Lớp học chuyển sang trạng thái Đã đóng (CLOSED), toàn bộ buổi tương lai chưa dạy bị hủy mềm, bảo toàn các buổi đã xác nhận và xử lý Karma/hoàn cọc (nếu áp dụng). |

##### UC-05.3.5: Hòa giải giữ lớp tiếp tục hoạt động

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-05.3.5` |
| **Tên Use Case** | Hòa giải giữ lớp tiếp tục hoạt động |
| **Mục tiêu** | Quản trị viên bác bỏ/đóng yêu cầu đổi gia sư hoặc hủy lớp sau khi trao đổi hòa giải thành công giữa Phụ huynh và Gia sư để lớp tiếp tục duy trì bình thường. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Yêu cầu đổi gia sư/hủy lớp đang ở trạng thái Chờ xử lý. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Hòa giải — Giữ lớp tiếp tục học' trên yêu cầu đang chờ xử lý. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên bấm nút 'Hòa giải giữ lớp' và nhập ghi chú kết quả trao đổi với hai bên.<br>2. Hệ thống kiểm tra yêu cầu vẫn đang chờ xử lý.<br>3. Quản trị viên xác nhận hòa giải.<br>4. Hệ thống đánh dấu yêu cầu đã xử lý theo hướng hòa giải, giữ nguyên trạng thái Hoạt động của lớp, ghi Audit Log và gửi thông báo tới Phụ huynh & Gia sư. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Quản trị viên hủy hộp thoại → Giữ yêu cầu ở trạng thái Chờ xử lý. |
| **Luồng ngoại lệ** | **1.1** *(Tại bước 1)*: Bỏ trống ghi chú hòa giải → Nhắc nhập ghi chú kết quả trao đổi để lưu hồ sơ. |
| **Quy tắc áp dụng** | - Hòa giải giữ lớp không ảnh hưởng đến tiền cọc, điểm Karma hay lịch học đang có của lớp. |
| **Hậu điều kiện** | Yêu cầu chuyển sang trạng thái Đã đóng/Hòa giải; lớp học và toàn bộ lịch học giữ nguyên trạng thái hoạt động bình thường. |

---

### 3.5.4. Chức năng Kiểm duyệt đánh giá phụ huynh (`05.4`)

#### A. Sơ đồ Use Case Cấp 2: Kiểm duyệt đánh giá phụ huynh

- **File draw.io Cấp 2:** [UC_Cap2_05_04_Kiem_Duyet_Danh_Gia_Phu_Huynh.drawio](drawio/use_case/Cap_2_Chi_Tiet/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/UC_Cap2_05_04_Kiem_Duyet_Danh_Gia_Phu_Huynh.drawio)

```mermaid
flowchart LR
    act_main["Quản trị viên"]
    subgraph SYS["CẤP 2 (05.4): KIỂM DUYỆT ĐÁNH GIÁ PHỤ HUYNH"]
        u1(["UC-05.4.1: Xem danh sách đánh giá chất lượng"])
        u2(["UC-05.4.2: Ẩn hoặc hiện đánh giá"])
        u3(["UC-05.4.3: Ghim hoặc bỏ ghim đánh giá lên trang chủ"])
        u4(["UC-05.4.4: Gửi phản hồi đánh giá phụ huynh"])
        u5(["Lọc đánh giá theo số sao và trạng thái"])
        u6(["Tính lại điểm đánh giá trung bình gia sư"])
    end
    act_main --- u1
    act_main --- u2
    act_main --- u3
    act_main --- u4
    u5 -.->|«extend»| u1
    u2 -.->|«include»| u6
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_main actor;
    class u1,u2,u3,u4,u5,u6 uc;
```

**Quan hệ phụ thuộc trên sơ đồ Cấp 2:**
- «extend»: Lọc đánh giá theo số sao và trạng thái → Xem danh sách đánh giá chất lượng
- «include»: Ẩn hoặc hiện đánh giá → Tính lại điểm đánh giá trung bình gia sư

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-05.4.1: Xem danh sách đánh giá chất lượng

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-05.4.1` |
| **Tên Use Case** | Xem danh sách đánh giá chất lượng |
| **Mục tiêu** | Quản trị viên theo dõi toàn bộ đánh giá do Phụ huynh gửi về các gia sư trên toàn hệ thống cùng trạng thái hiển thị, ghim nổi bật và phản hồi. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Quản trị viên đã đăng nhập vào cổng Quản trị. |
| **Kích hoạt (Trigger)** | Quản trị viên chọn mục 'Đánh giá & Khiếu nại' → 'Đánh giá phụ huynh' trên cổng Admin. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên mở mục 'Đánh giá phụ huynh'.<br>2. Hệ thống tải danh sách toàn bộ đánh giá sắp xếp theo thời gian gửi mới nhất.<br>3. Quản trị viên xem chi tiết từng đánh giá.<br>4. Hệ thống hiển thị số sao, nội dung nhận xét, lịch sử chỉnh sửa (nếu có), trạng thái Ẩn/Hiện, trạng thái Ghim trang chủ và phản hồi của trung tâm. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: [«extend» Lọc đánh giá theo số sao và trạng thái] Quản trị viên lọc theo số sao (1★–5★), trạng thái hiển thị (Đang hiện/Đang ẩn) hoặc đánh giá đang ghim → Cập nhật ngay danh sách lọc. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Không có đánh giá nào khớp bộ lọc → Hiển thị trạng thái trống. |
| **Quy tắc áp dụng** | - Admin xem được cả các đánh giá đang bị ẩn để phục vụ kiểm duyệt và đối chiếu lịch sử. |
| **Hậu điều kiện** | Hiển thị danh sách đánh giá đầy đủ kèm thông tin lớp, phụ huynh, gia sư, số sao và nội dung nhận xét. |

##### UC-05.4.2: Ẩn hoặc hiện đánh giá

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-05.4.2` |
| **Tên Use Case** | Ẩn hoặc hiện đánh giá |
| **Mục tiêu** | Quản trị viên ẩn các đánh giá chứa ngôn từ không phù hợp/spam hoặc khôi phục hiển thị trở lại, đồng thời tự động cập nhật lại điểm đánh giá trung bình của gia sư. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Đánh giá tồn tại trên hệ thống. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Ẩn đánh giá' hoặc 'Hiện đánh giá' trên một dòng đánh giá. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên bấm nút chuyển đổi Ẩn/Hiện trên đánh giá tương ứng và xác nhận.<br>2. Hệ thống cập nhật trạng thái hiển thị của đánh giá (nếu ẩn đồng thời gỡ trạng thái ghim trang chủ nếu đang ghim).<br>3. Hệ thống thực hiện [«include» Tính lại điểm đánh giá trung bình gia sư] chỉ trên các đánh giá đang ở trạng thái hiển thị và ghi Audit Log. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Khôi phục hiển thị đánh giá từng bị ẩn → Điểm trung bình gia sư tự động tính gộp lại đánh giá đó. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Đánh giá không tồn tại → Báo lỗi không tìm thấy bản ghi. |
| **Quy tắc áp dụng** | - Đánh giá bị ẩn không hiển thị trên trang công khai, không hiện ở Cổng Gia sư và không tính vào điểm trung bình. |
| **Hậu điều kiện** | Trạng thái hiển thị của đánh giá được đảo ngược và điểm đánh giá trung bình của gia sư được tính toán lại chính xác. |

##### UC-05.4.3: Ghim hoặc bỏ ghim đánh giá lên trang chủ

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-05.4.3` |
| **Tên Use Case** | Ghim hoặc bỏ ghim đánh giá lên trang chủ |
| **Mục tiêu** | Quản trị viên chọn ghim các đánh giá tích cực, tiêu biểu để hiển thị trên trang chủ công khai (Landing Page) hoặc bỏ ghim khi không còn cần hiển thị. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Đánh giá đang ở trạng thái Hiển thị công khai. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Ghim trang chủ' hoặc 'Bỏ ghim' tại một đánh giá. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên bấm nút 'Ghim trang chủ' (hoặc 'Bỏ ghim') tại đánh giá mong muốn.<br>2. Hệ thống kiểm tra đánh giá đang ở trạng thái hiển thị hợp lệ.<br>3. Hệ thống cập nhật cờ đánh giá nổi bật, ghi Audit Log và cập nhật hiển thị ngoài trang chủ. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Bỏ ghim đánh giá đang hiển thị trên trang chủ → Đánh giá vẫn tồn tại bình thường trong hồ sơ gia sư nhưng không xuất hiện ở khu vực nổi bật trang chủ nữa. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Cố ghim một đánh giá đang bị ẩn → Chặn thao tác và yêu cầu bật Hiển thị trước. |
| **Quy tắc áp dụng** | - Trang chủ công khai chỉ tải các đánh giá thỏa đồng thời cả hai điều kiện: Đang hiển thị và Đang được ghim. |
| **Hậu điều kiện** | Trạng thái ghim nổi bật của đánh giá được cập nhật và phản ánh ngay lên trang chủ công khai. |

##### UC-05.4.4: Gửi phản hồi đánh giá phụ huynh

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-05.4.4` |
| **Tên Use Case** | Gửi phản hồi đánh giá phụ huynh |
| **Mục tiêu** | Quản trị viên thay mặt trung tâm gửi lời cảm ơn hoặc phản hồi chính thức dưới đánh giá của Phụ huynh. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Đánh giá tồn tại trên hệ thống. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Phản hồi' trên một đánh giá. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên bấm nút 'Phản hồi' trên đánh giá cần trả lời.<br>2. Hệ thống mở ô nhập nội dung phản hồi của trung tâm.<br>3. Quản trị viên nhập nội dung phản hồi và bấm 'Gửi phản hồi'.<br>4. Hệ thống kiểm tra nội dung không bỏ trống, lưu phản hồi kèm thời gian phản hồi, ghi Audit Log và gửi thông báo tới Phụ huynh. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Chỉnh sửa lại nội dung phản hồi đã gửi trước đó → Cập nhật sang nội dung mới nhất. |
| **Luồng ngoại lệ** | **4.1** *(Tại bước 4)*: Để trống nội dung phản hồi → Báo lỗi yêu cầu nhập nội dung. |
| **Quy tắc áp dụng** | - Phản hồi của trung tâm hiển thị trực tiếp bên dưới đánh giá tại Cổng Phụ huynh và trang chủ (nếu được ghim). |
| **Hậu điều kiện** | Nội dung phản hồi chính thức của trung tâm được lưu và hiển thị công khai kèm đánh giá đó. |

---

### 3.5.5. Chức năng Giải quyết khiếu nại ca dạy (`05.5`)

#### A. Sơ đồ Use Case Cấp 2: Giải quyết khiếu nại ca dạy

- **File draw.io Cấp 2:** [UC_Cap2_05_05_Giai_Quyet_Khieu_Nai_Ca_Day.drawio](drawio/use_case/Cap_2_Chi_Tiet/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/UC_Cap2_05_05_Giai_Quyet_Khieu_Nai_Ca_Day.drawio)

```mermaid
flowchart LR
    act_main["Quản trị viên"]
    subgraph SYS["CẤP 2 (05.5): GIẢI QUYẾT KHIẾU NẠI CA DẠY"]
        u1(["UC-05.5.1: Xem danh sách buổi học đang khiếu nại"])
        u2(["UC-05.5.2: Xem chi tiết lý do và nhật ký buổi học"])
        u3(["UC-05.5.3: Phân xử công nhận buổi học hợp lệ"])
        u4(["UC-05.5.4: Phân xử hủy buổi học do lỗi gia sư"])
        u5(["Trừ 10 điểm tín nhiệm Karma của gia sư"])
    end
    act_main --- u1
    act_main --- u2
    act_main --- u3
    act_main --- u4
    u4 -.->|«include»| u5
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_main actor;
    class u1,u2,u3,u4,u5 uc;
```

**Quan hệ phụ thuộc trên sơ đồ Cấp 2:**
- «include»: Phân xử hủy buổi học do lỗi gia sư → Trừ 10 điểm tín nhiệm Karma của gia sư

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-05.5.1: Xem danh sách buổi học đang khiếu nại

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-05.5.1` |
| **Tên Use Case** | Xem danh sách buổi học đang khiếu nại |
| **Mục tiêu** | Quản trị viên giám sát danh sách tất cả các buổi học đang bị Phụ huynh khiếu nại về thời lượng, điểm danh khống hoặc chất lượng buổi dạy. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Quản trị viên đã đăng nhập vào cổng Quản trị. |
| **Kích hoạt (Trigger)** | Quản trị viên chọn mục 'Đánh giá & Khiếu nại' → 'Khiếu nại ca dạy' trên cổng Admin. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên mở mục 'Khiếu nại ca dạy'.<br>2. Hệ thống tải danh sách toàn bộ buổi học đang ở trạng thái Khiếu nại sắp xếp theo thời gian phát sinh.<br>3. Quản trị viên theo dõi mức độ ưu tiên xử lý.<br>4. Hệ thống hiển thị lớp học, phụ huynh, gia sư, ngày giờ buổi học và tóm tắt lý do khiếu nại. |
| **Luồng thay thế** | **2.1** *(Tại bước 2)*: Không có khiếu nại nào tồn đọng → Hiển thị thông báo không có ca dạy đang khiếu nại. |
| **Luồng ngoại lệ** | **2.2** *(Tại bước 2)*: Lỗi tải danh sách → Thông báo lỗi và cho phép thử lại. |
| **Quy tắc áp dụng** | - Buổi học đang khiếu nại được bảo vệ không bị tác vụ SLA 48 giờ tự động xác nhận. |
| **Hậu điều kiện** | Hiển thị danh sách buổi học đang khiếu nại cần phân xử. |

##### UC-05.5.2: Xem chi tiết lý do và nhật ký buổi học

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-05.5.2` |
| **Tên Use Case** | Xem chi tiết lý do và nhật ký buổi học |
| **Mục tiêu** | Quản trị viên đọc đầy đủ lý do khiếu nại của Phụ huynh, đối chiếu với giờ điểm danh thực tế và nhật ký bài giảng Gia sư đã ghi để xác minh sự việc. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Buổi học đang ở trạng thái Khiếu nại. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm xem chi tiết một buổi học đang khiếu nại. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên mở chi tiết buổi học bị khiếu nại.<br>2. Hệ thống hiển thị giờ dự kiến, giờ bắt đầu/kết thúc gia sư điểm danh, nhật ký bài giảng, lý do khiếu nại chi tiết của phụ huynh và thông tin liên hệ hai bên.<br>3. Quản trị viên đối chiếu thông tin trước khi ra quyết định.<br>4. Hệ thống cung cấp sẵn hai hướng phân xử: 'Công nhận buổi học hợp lệ' hoặc 'Hủy buổi học do lỗi gia sư'. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Mở nhanh hồ sơ lớp 360 độ liên quan để kiểm tra lịch sử điểm danh các buổi trước đó. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Khiếu nại đã được Quản trị viên khác phân xử trước đó → Hiển thị kết quả phân xử đã chốt ở chế độ chỉ đọc. |
| **Quy tắc áp dụng** | - Quản trị viên có đầy đủ thông tin hai phía trước khi chốt phán quyết cuối cùng. |
| **Hậu điều kiện** | Hiển thị đầy đủ căn cứ hai chiều cùng hai nút phán quyết của Quản trị viên. |

##### UC-05.5.3: Phân xử công nhận buổi học hợp lệ

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-05.5.3` |
| **Tên Use Case** | Phân xử công nhận buổi học hợp lệ |
| **Mục tiêu** | Quản trị viên kết luận buổi dạy thực tế diễn ra hợp lệ (khiếu nại không đủ căn cứ hoặc đã làm rõ hiểu lầm), xác nhận buổi học hoàn thành để tính vào đối soát học phí tháng. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Buổi học đang ở trạng thái Khiếu nại. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Công nhận buổi học hợp lệ' tại màn hình giải quyết khiếu nại ca dạy. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên bấm 'Công nhận buổi học hợp lệ' và nhập ghi chú kết luận phân xử.<br>2. Hệ thống kiểm tra buổi học vẫn đang ở trạng thái Khiếu nại.<br>3. Quản trị viên xác nhận phán quyết.<br>4. Hệ thống chuyển trạng thái buổi học thành Đã xác nhận, lưu kết luận phân xử, ghi Audit Log và gửi thông báo tới Phụ huynh & Gia sư. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Quản trị viên hủy hộp thoại → Giữ nguyên trạng thái Khiếu nại để tiếp tục xác minh. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Khiếu nại đã được xử lý trước đó → Báo xung đột và không xử lý lặp. |
| **Quy tắc áp dụng** | - Công nhận buổi học hợp lệ bảo vệ quyền lợi thù lao và điểm uy tín cho gia sư. |
| **Hậu điều kiện** | Buổi học chuyển sang Đã xác nhận (được tính vào bảng đối soát học phí tháng), không trừ Karma gia sư và thông báo hai bên. |

##### UC-05.5.4: Phân xử hủy buổi học do lỗi gia sư

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-05.5.4` |
| **Tên Use Case** | Phân xử hủy buổi học do lỗi gia sư |
| **Mục tiêu** | Quản trị viên kết luận gia sư vi phạm (điểm danh khống, bỏ dạy, sai sự thật), hủy buổi học (không tính học phí tháng) và tự động trừ 10 điểm tín nhiệm Karma của gia sư. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Buổi học đang ở trạng thái Khiếu nại. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Hủy buổi học (Lỗi gia sư)' tại màn hình giải quyết khiếu nại ca dạy. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên bấm 'Hủy buổi học do lỗi gia sư' và nhập kết luận phân xử chi tiết.<br>2. Hệ thống kiểm tra buổi học đang ở trạng thái Khiếu nại và ghi chú kết luận không bỏ trống.<br>3. Quản trị viên xác nhận phán quyết.<br>4. Hệ thống chuyển trạng thái buổi học sang Đã hủy (không tính vào đối soát học phí), thực hiện [«include» Trừ 10 điểm tín nhiệm Karma của gia sư], ghi Audit Log và gửi thông báo tới Phụ huynh & Gia sư. |
| **Luồng thay thế** | **4.1** *(Tại bước 4)*: Điểm Karma gia sư sau khi bị trừ 10 điểm rơi xuống dưới 40 → Gia sư tự động bị khóa quyền nhận lớp mới. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Khiếu nại đã được xử lý trước đó → Báo xung đột trạng thái.<br>**2.2** *(Tại bước 2)*: Bỏ trống nội dung kết luận phân xử → Yêu cầu nhập rõ lý do xử phạt. |
| **Quy tắc áp dụng** | - Gia sư thua tranh chấp khiếu nại buổi học bị hệ thống tự động trừ 10 điểm tín nhiệm Karma kèm nhật ký biến động Karma. |
| **Hậu điều kiện** | Buổi học chuyển sang trạng thái Đã hủy (không tính học phí), gia sư bị trừ 10 điểm Karma và thông báo chính thức tới hai bên. |

---

## 3.6. PHÂN HỆ 06: QUẢN LÝ TÀI CHÍNH, KÝ QUỸ VÀ HOÀN CỌC

### 3.6.0. Sơ đồ Use Case Cấp 1: Phân hệ Quản lý tài chính, ký quỹ và hoàn cọc

- **File draw.io Cấp 1:** [06_UC_Cap1_Tai_Chinh_Ky_Quy_Va_Hoan_Coc.drawio](drawio/use_case/Cap_1_Phan_He/06_UC_Cap1_Tai_Chinh_Ky_Quy_Va_Hoan_Coc.drawio) *(chỉ gồm các cụm chức năng con, không CRUD/`«include»`/`«extend»`)*

```mermaid
flowchart LR
    act_parent["Phụ huynh"]
    act_tutor["Gia sư"]
    act_admin["Quản trị viên"]
    subgraph SYS["PHÂN HỆ 06: QUẢN LÝ TÀI CHÍNH, KÝ QUỸ VÀ HOÀN CỌC"]
        uc_1(["Xem bảng đối soát học phí tháng"])
        uc_2(["Quản lý tiền cọc, hoàn cọc và thu nhập tháng"])
        uc_3(["Quản lý báo cáo ký quỹ và tài khoản nhận cọc"])
        uc_4(["Quản lý và đối soát phiếu hoàn cọc"])
    end
    act_parent --- uc_1
    act_tutor --- uc_2
    act_admin --- uc_3
    act_admin --- uc_4
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_parent,act_tutor,act_admin actor;
    class uc_1,uc_2,uc_3,uc_4 uc;
```

---

### 3.6.1. Chức năng Xem bảng đối soát học phí tháng (UC đơn mức Cấp 1) (`06.0`)

#### A. Vị trí trên sơ đồ

- Đây là Use Case đọc đơn nguyên tử, thể hiện trực tiếp trên Sơ đồ Cấp 1 [06_UC_Cap1_Tai_Chinh_Ky_Quy_Va_Hoan_Coc.drawio](drawio/use_case/Cap_1_Phan_He/06_UC_Cap1_Tai_Chinh_Ky_Quy_Va_Hoan_Coc.drawio) (không cần tách sơ đồ Cấp 2).

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-06.0.1: Xem bảng đối soát học phí tháng

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-06.0.1` |
| **Tên Use Case** | Xem bảng đối soát học phí tháng |
| **Mục tiêu** | Phụ huynh tra cứu bảng tổng hợp số buổi học đã xác nhận và số tiền học phí dự kiến phải thanh toán trực tiếp cho gia sư theo từng tháng và từng lớp của con. |
| **Tác nhân chính** | Phụ huynh |
| **Tiền điều kiện** | Phụ huynh đã đăng nhập vào Cổng Phụ huynh. |
| **Kích hoạt (Trigger)** | Phụ huynh chọn mục 'Tổng hợp học phí tháng' trên Cổng Phụ huynh. |
| **Luồng chính (Basic Flow)** | 1. Phụ huynh mở mục 'Tổng hợp học phí tháng' và chọn Tháng/Năm cần đối soát.<br>2. Hệ thống tổng hợp tất cả các buổi học ở trạng thái Đã xác nhận trong tháng được chọn cho từng lớp học của gia đình.<br>3. Phụ huynh xem chi tiết từng dòng lớp học.<br>4. Hệ thống hiển thị tên con, môn học, gia sư, số buổi đã xác nhận, đơn giá/buổi và tổng học phí tháng làm căn cứ thanh toán trực tiếp giữa Phụ huynh và Gia sư. |
| **Luồng thay thế** | **1.1** *(Tại bước 1)*: Chuyển sang các tháng trước đó → Hiển thị bảng đối soát lịch sử của tháng tương ứng. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Tháng được chọn chưa có buổi học nào được xác nhận → Hiển thị tổng bằng 0 và danh sách trống. |
| **Quy tắc áp dụng** | - Hệ thống không thu hộ học phí hàng tháng và không có ví rút lương; học phí hàng tháng được Phụ huynh thanh toán trực tiếp cho Gia sư dựa trên bảng đối soát minh bạch này.<br>- Chỉ các buổi học đã ở trạng thái Đã xác nhận mới được tính vào bảng đối soát học phí tháng (các buổi Đã lên lịch, Nghỉ hoặc Đang khiếu nại không được cộng). |
| **Hậu điều kiện** | Hiển thị chính xác bảng đối soát số buổi đã xác nhận, đơn giá/buổi và tổng học phí tháng của từng lớp. |

---

### 3.6.2. Chức năng Quản lý tiền cọc, hoàn cọc và thu nhập tháng (`06.1`)

#### A. Sơ đồ Use Case Cấp 2: Quản lý tiền cọc, hoàn cọc và thu nhập tháng

- **File draw.io Cấp 2:** [UC_Cap2_06_01_Tien_Coc_Hoan_Coc_Va_Thu_Nhap_Gia_Su.drawio](drawio/use_case/Cap_2_Chi_Tiet/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/UC_Cap2_06_01_Tien_Coc_Hoan_Coc_Va_Thu_Nhap_Gia_Su.drawio)

```mermaid
flowchart LR
    act_main["Gia sư"]
    subgraph SYS["CẤP 2 (06.1): QUẢN LÝ TIỀN CỌC, HOÀN CỌC VÀ THU NHẬP THÁNG"]
        u1(["UC-06.1.1: Theo dõi trạng thái tiền cọc và lịch sử giao dịch"])
        u2(["UC-06.1.2: Xem danh sách và biên lai phiếu hoàn cọc"])
        u3(["UC-06.1.3: Xác nhận đã nhận tiền hoàn cọc"])
        u4(["UC-06.1.4: Xem bảng đối soát thu nhập tháng"])
        u5(["Khiếu nại chưa nhận tiền hoàn cọc"])
    end
    act_main --- u1
    act_main --- u2
    act_main --- u3
    act_main --- u4
    u5 -.->|«extend»| u3
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_main actor;
    class u1,u2,u3,u4,u5 uc;
```

**Quan hệ phụ thuộc trên sơ đồ Cấp 2:**
- «extend»: Khiếu nại chưa nhận tiền hoàn cọc → Xác nhận đã nhận tiền hoàn cọc

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-06.1.1: Theo dõi trạng thái tiền cọc và lịch sử giao dịch

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-06.1.1` |
| **Tên Use Case** | Theo dõi trạng thái tiền cọc và lịch sử giao dịch |
| **Mục tiêu** | Gia sư theo dõi toàn bộ các khoản tiền cọc cam kết đã nộp, đang giữ ký quỹ, đã được hoàn trả hoặc bị tịch thu theo từng lớp học. |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Gia sư đã đăng nhập vào Cổng Gia sư. |
| **Kích hoạt (Trigger)** | Gia sư chọn mục 'Tài chính & Ký quỹ' → 'Tiền cọc & Lịch sử ví' trên Cổng Gia sư. |
| **Luồng chính (Basic Flow)** | 1. Gia sư mở mục 'Tiền cọc & Lịch sử ví'.<br>2. Hệ thống tải tổng hợp số tiền đã nộp cọc, đã hoàn cọc và danh sách từng giao dịch theo thứ tự mới nhất.<br>3. Gia sư xem chi tiết từng giao dịch.<br>4. Hệ thống hiển thị ngày giao dịch, loại giao dịch (Nộp cọc, Hoàn cọc, Tịch thu cọc), số tiền, lớp liên quan và nội dung tham chiếu. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Lọc giao dịch theo loại (Nộp cọc / Hoàn cọc) → Hiển thị nhóm giao dịch tương ứng. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Gia sư chưa có giao dịch ký quỹ nào → Hiển thị trạng thái trống. |
| **Quy tắc áp dụng** | - Hệ thống chỉ quản lý dòng tiền ký quỹ/hoàn cọc nhận lớp, không duy trì chức năng ví rút lương trực tuyến. |
| **Hậu điều kiện** | Hiển thị đầy đủ tổng quan tiền cọc và sổ lịch sử các giao dịch ký quỹ/hoàn cọc của gia sư. |

##### UC-06.1.2: Xem danh sách và biên lai phiếu hoàn cọc

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-06.1.2` |
| **Tên Use Case** | Xem danh sách và biên lai phiếu hoàn cọc |
| **Mục tiêu** | Gia sư tra cứu tất cả các phiếu hoàn cọc được tạo cho mình cùng trạng thái xử lý (Chờ chuyển khoản, Đã chuyển khoản chờ xác nhận, Đã hoàn tất, Đang khiếu nại) và ảnh chứng từ chuyển khoản của trung tâm. |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Gia sư đã đăng nhập vào Cổng Gia sư. |
| **Kích hoạt (Trigger)** | Gia sư chọn mục 'Tài chính & Ký quỹ' → 'Phiếu hoàn cọc' trên Cổng Gia sư. |
| **Luồng chính (Basic Flow)** | 1. Gia sư mở mục 'Phiếu hoàn cọc'.<br>2. Hệ thống tải danh sách phiếu hoàn cọc của gia sư kèm trạng thái hiện hành và thời hạn xác nhận 72 giờ (nếu Admin đã chuyển khoản).<br>3. Gia sư mở xem chi tiết một phiếu hoàn cọc.<br>4. Hệ thống hiển thị số tiền hoàn, lý do hoàn (hủy yêu cầu, dạy thử không lỗi GS, giảm buổi chốt lớp, hoàn tỷ lệ...), tài khoản ngân hàng nhận tiền và ảnh chứng từ Admin tải lên. |
| **Luồng thay thế** | **4.1** *(Tại bước 4)*: Gia sư chưa liên kết tài khoản ngân hàng mặc định → Hiển thị cảnh báo nhắc thêm tài khoản ngân hàng ở mục Hồ sơ để Admin tạo VietQR hoàn tiền. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Gia sư chưa phát sinh phiếu hoàn cọc nào → Hiển thị trạng thái trống. |
| **Quy tắc áp dụng** | - Sau khi Admin xác nhận chuyển khoản hoàn cọc, gia sư có 72 giờ để kiểm tra tài khoản ngân hàng và bấm xác nhận hoặc khiếu nại. |
| **Hậu điều kiện** | Hiển thị đầy đủ danh sách phiếu hoàn cọc, lý do hoàn, số tiền và ảnh biên lai chuyển khoản hoàn tiền (khi Admin đã chuyển). |

##### UC-06.1.3: Xác nhận đã nhận tiền hoàn cọc

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-06.1.3` |
| **Tên Use Case** | Xác nhận đã nhận tiền hoàn cọc |
| **Mục tiêu** | Gia sư xác nhận đã nhận đủ tiền hoàn cọc vào tài khoản ngân hàng cá nhân (hoặc gửi khiếu nại nếu chưa nhận được tiền dù Admin đã báo chuyển khoản). |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Phiếu hoàn cọc thuộc về gia sư và đang ở trạng thái Đã chuyển khoản (chờ gia sư xác nhận). |
| **Kích hoạt (Trigger)** | Gia sư bấm nút 'Xác nhận đã nhận tiền' trên phiếu hoàn cọc ở trạng thái Đã chuyển khoản. |
| **Luồng chính (Basic Flow)** | 1. Gia sư kiểm tra tài khoản ngân hàng và đối chiếu ảnh chứng từ chuyển khoản Admin đã gửi.<br>2. Hệ thống hiển thị số tiền hoàn, thông tin ngân hàng và ảnh biên lai chuyển khoản.<br>3. Gia sư bấm nút 'Xác nhận đã nhận tiền' và xác nhận trên hộp thoại.<br>4. Hệ thống chuyển trạng thái phiếu hoàn cọc sang Hoàn tất, lưu thời điểm xác nhận và gửi thông báo hoàn tất cho Quản trị viên. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: [«extend» Khiếu nại chưa nhận tiền hoàn cọc] Nếu gia sư kiểm tra tài khoản ngân hàng nhưng không thấy tiền về hoặc thiếu số tiền, gia sư bấm 'Khiếu nại chưa nhận tiền' và nhập lý do chi tiết → Phiếu chuyển sang trạng thái Đang khiếu nại, tạm dừng đếm SLA 72 giờ và cảnh báo khẩn cho Quản trị viên xử lý (UC-06.3.3). |
| **Luồng ngoại lệ** | **3.2** *(Tại bước 3)*: Gửi khiếu nại nhưng bỏ trống lý do → Yêu cầu nhập lý do cụ thể.<br>**4.1** *(Tại bước 4)*: Phiếu đã quá 72 giờ và được hệ thống tự động hoàn tất trước đó → Không thể thao tác lại. |
| **Quy tắc áp dụng** | - Quy tắc SLA 72 giờ: nếu quá 72 giờ kể từ khi Admin tải chứng từ chuyển khoản hoàn cọc mà gia sư không khiếu nại, hệ thống tự động đóng phiếu ở trạng thái Hoàn tất. |
| **Hậu điều kiện** | Phiếu hoàn cọc đóng ở trạng thái Hoàn tất (hoặc chuyển sang Đang khiếu nại nếu gia sư báo chưa nhận tiền). |

##### UC-06.1.4: Xem bảng đối soát thu nhập tháng

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-06.1.4` |
| **Tên Use Case** | Xem bảng đối soát thu nhập tháng |
| **Mục tiêu** | Gia sư tra cứu bảng tổng hợp số buổi dạy đã được Phụ huynh xác nhận và tổng thu nhập học phí dự kiến theo từng tháng và từng lớp dạy. |
| **Tác nhân chính** | Gia sư |
| **Tiền điều kiện** | Gia sư đã đăng nhập vào Cổng Gia sư. |
| **Kích hoạt (Trigger)** | Gia sư chọn mục 'Tài chính & Ký quỹ' → 'Đối soát thu nhập tháng' trên Cổng Gia sư. |
| **Luồng chính (Basic Flow)** | 1. Gia sư mở mục 'Đối soát thu nhập tháng' và chọn Tháng/Năm cần tra cứu.<br>2. Hệ thống tổng hợp các buổi dạy đã được xác nhận trong tháng theo từng lớp gia sư giảng dạy.<br>3. Gia sư xem bảng kê chi tiết từng lớp.<br>4. Hệ thống hiển thị tên học sinh, môn học, số buổi đã xác nhận, đơn giá/buổi và tổng thu nhập tháng tương ứng để đối chiếu khi nhận học phí trực tiếp từ Phụ huynh. |
| **Luồng thay thế** | **1.1** *(Tại bước 1)*: Chọn xem các tháng trước → Tải dữ liệu đối soát lịch sử tương ứng. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Tháng chọn chưa có buổi dạy nào được xác nhận → Hiển thị tổng thu nhập bằng 0. |
| **Quy tắc áp dụng** | - Bảng đối soát thu nhập của Gia sư khớp hoàn toàn số liệu với bảng đối soát học phí tháng của Phụ huynh. |
| **Hậu điều kiện** | Hiển thị chính xác số buổi đã xác nhận, đơn giá/buổi và tổng thu nhập theo từng lớp trong tháng. |

---

### 3.6.3. Chức năng Quản lý báo cáo ký quỹ và tài khoản nhận cọc (`06.2`)

#### A. Sơ đồ Use Case Cấp 2: Quản lý báo cáo ký quỹ và tài khoản nhận cọc

- **File draw.io Cấp 2:** [UC_Cap2_06_02_Bao_Cao_Ky_Quy_Va_Tai_Khoan_Nhan_Coc.drawio](drawio/use_case/Cap_2_Chi_Tiet/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/UC_Cap2_06_02_Bao_Cao_Ky_Quy_Va_Tai_Khoan_Nhan_Coc.drawio)

```mermaid
flowchart LR
    act_main["Quản trị viên"]
    subgraph SYS["CẤP 2 (06.2): QUẢN LÝ BÁO CÁO KÝ QUỸ VÀ TÀI KHOẢN NHẬN CỌC"]
        u1(["UC-06.2.1: Xem báo cáo tổng hợp doanh thu ký quỹ"])
        u2(["UC-06.2.2: Tra cứu sổ chi tiết giao dịch ký quỹ"])
        u3(["UC-06.2.3: Xem bảng đối soát học phí tháng theo lớp"])
        u4(["UC-06.2.4: Cấu hình tài khoản ngân hàng nhận cọc"])
        u5(["Xuất báo cáo tài chính định dạng CSV"])
        u6(["Xem trước mã VietQR tài khoản nhận cọc"])
    end
    act_main --- u1
    act_main --- u2
    act_main --- u3
    act_main --- u4
    u5 -.->|«extend»| u1
    u4 -.->|«include»| u6
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_main actor;
    class u1,u2,u3,u4,u5,u6 uc;
```

**Quan hệ phụ thuộc trên sơ đồ Cấp 2:**
- «extend»: Xuất báo cáo tài chính định dạng CSV → Xem báo cáo tổng hợp doanh thu ký quỹ
- «include»: Cấu hình tài khoản ngân hàng nhận cọc → Xem trước mã VietQR tài khoản nhận cọc

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-06.2.1: Xem báo cáo tổng hợp doanh thu ký quỹ

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-06.2.1` |
| **Tên Use Case** | Xem báo cáo tổng hợp doanh thu ký quỹ |
| **Mục tiêu** | Quản trị viên xem các chỉ số tài chính tổng quan của trung tâm gồm tổng tiền cọc thu vào, tổng tiền hoàn cọc, doanh thu ký quỹ ròng và biến động theo thời gian. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Quản trị viên đã đăng nhập vào cổng Quản trị. |
| **Kích hoạt (Trigger)** | Quản trị viên chọn mục 'Tài chính & Ký quỹ' → 'Báo cáo & Ký quỹ' trên cổng Admin. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên mở mục 'Báo cáo & Ký quỹ'.<br>2. Hệ thống tính toán và hiển thị tổng thu cọc, tổng hoàn cọc, cọc tịch thu, doanh thu ký quỹ ròng và biểu đồ biến động theo tháng.<br>3. Quản trị viên chọn khoảng thời gian cần phân tích.<br>4. Hệ thống cập nhật ngay số liệu và biểu đồ tương ứng với kỳ báo cáo đã chọn. |
| **Luồng thay thế** | **4.1** *(Tại bước 4)*: [«extend» Xuất báo cáo tài chính định dạng CSV] Quản trị viên bấm nút 'Xuất CSV' → Hệ thống kết xuất tệp dữ liệu giao dịch tài chính theo bộ lọc hiện hành để tải về máy phục vụ báo cáo kế toán. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Khoảng thời gian lọc không phát sinh giao dịch → Hiển thị số liệu bằng 0. |
| **Quy tắc áp dụng** | - Báo cáo tài chính tập trung vào nguồn thu thực tế của trung tâm là tiền ký quỹ/phí nhận lớp và hoàn cọc, không gộp học phí trả trực tiếp giữa Phụ huynh và Gia sư. |
| **Hậu điều kiện** | Hiển thị các thẻ chỉ số tài chính và biểu đồ dòng tiền ký quỹ chính xác theo kỳ lọc. |

##### UC-06.2.2: Tra cứu sổ chi tiết giao dịch ký quỹ

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-06.2.2` |
| **Tên Use Case** | Tra cứu sổ chi tiết giao dịch ký quỹ |
| **Mục tiêu** | Quản trị viên tra cứu toàn bộ sổ nhật ký giao dịch thu cọc, hoàn cọc và tịch thu cọc theo từng gia sư, lớp học và khoảng thời gian. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Quản trị viên đã đăng nhập vào cổng Quản trị. |
| **Kích hoạt (Trigger)** | Quản trị viên mở tab 'Sổ giao dịch ký quỹ' trong màn hình Tài chính & Ký quỹ. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên mở tab 'Sổ giao dịch ký quỹ'.<br>2. Hệ thống tải danh sách giao dịch sắp xếp mới nhất lên đầu kèm mã tham chiếu, loại giao dịch, gia sư, số tiền, trạng thái và thời điểm ghi nhận.<br>3. Quản trị viên lọc theo loại giao dịch (Thu cọc / Hoàn cọc / Tịch thu) hoặc tìm theo tên gia sư/mã lớp.<br>4. Hệ thống hiển thị chính xác các dòng giao dịch khớp điều kiện. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Bấm vào giao dịch để đối chiếu nhanh với lớp học hoặc phiếu hoàn cọc liên quan. |
| **Luồng ngoại lệ** | **4.1** *(Tại bước 4)*: Không có giao dịch nào phù hợp điều kiện lọc → Hiển thị bảng trống. |
| **Quy tắc áp dụng** | - Sổ giao dịch chỉ ghi nhận các biến động thực tế đã được xác nhận, đảm bảo tính toàn vẹn đối chiếu kế toán. |
| **Hậu điều kiện** | Hiển thị bảng danh sách giao dịch ký quỹ đầy đủ với bộ lọc loại giao dịch và từ khóa tìm kiếm. |

##### UC-06.2.3: Xem bảng đối soát học phí tháng theo lớp

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-06.2.3` |
| **Tên Use Case** | Xem bảng đối soát học phí tháng theo lớp |
| **Mục tiêu** | Quản trị viên theo dõi tổng hợp học phí tháng của tất cả các lớp học trên hệ thống (số buổi đã xác nhận, đơn giá/buổi, tổng học phí ước tính) để giám sát hiệu suất vận hành. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Quản trị viên đã đăng nhập vào cổng Quản trị. |
| **Kích hoạt (Trigger)** | Quản trị viên mở tab 'Đối soát học phí tháng' trong màn hình Tài chính & Ký quỹ. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên mở tab 'Đối soát học phí tháng' và chọn Tháng/Năm cần xem.<br>2. Hệ thống tổng hợp số buổi Đã xác nhận trong tháng của tất cả các lớp đang hoạt động/đã học trong kỳ.<br>3. Quản trị viên rà soát bảng đối soát từng lớp.<br>4. Hệ thống hiển thị tên lớp, học sinh, gia sư, số buổi xác nhận, học phí/buổi và tổng giá trị học phí tháng. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Tìm kiếm riêng một lớp học hoặc gia sư cụ thể trong bảng đối soát tháng. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Tháng chọn chưa có buổi học nào xác nhận → Hiển thị danh sách trống. |
| **Quy tắc áp dụng** | - Số liệu đối soát học phí tháng thống nhất giữa cả 3 góc nhìn: Quản trị viên, Phụ huynh và Gia sư. |
| **Hậu điều kiện** | Hiển thị bảng tổng hợp số buổi xác nhận và học phí tháng của từng lớp học. |

##### UC-06.2.4: Cấu hình tài khoản ngân hàng nhận cọc

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-06.2.4` |
| **Tên Use Case** | Cấu hình tài khoản ngân hàng nhận cọc |
| **Mục tiêu** | Quản trị viên thiết lập hoặc cập nhật thông tin tài khoản ngân hàng chính thức của trung tâm (Tên ngân hàng, Số tài khoản, Chủ tài khoản) để hệ thống tự sinh mã VietQR thu cọc trên Cổng Gia sư. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Quản trị viên đã đăng nhập vào cổng Quản trị. |
| **Kích hoạt (Trigger)** | Quản trị viên mở mục 'Cấu hình tài khoản nhận cọc' trong màn hình Tài chính & Ký quỹ. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên nhập hoặc chỉnh sửa Mã/Tên ngân hàng, Số tài khoản và Tên chủ tài khoản nhận cọc của trung tâm.<br>2. Hệ thống thực hiện [«include» Xem trước mã VietQR tài khoản nhận cọc] để Quản trị viên kiểm tra trực quan mã QR trước khi lưu.<br>3. Quản trị viên bấm 'Lưu cấu hình ngân hàng'.<br>4. Hệ thống kiểm tra đầy đủ thông tin bắt buộc, lưu vào cấu hình hệ thống, ghi Audit Log và thông báo cập nhật thành công. |
| **Luồng thay thế** | **2.1** *(Tại bước 2)*: Quản trị viên quét thử mã VietQR xem trước bằng ứng dụng ngân hàng để kiểm tra đúng tên chủ tài khoản trước khi lưu chính thức. |
| **Luồng ngoại lệ** | **4.1** *(Tại bước 4)*: Thiếu ngân hàng, số tài khoản hoặc tên chủ tài khoản → Báo lỗi yêu cầu nhập đủ. |
| **Quy tắc áp dụng** | - Mọi mã VietQR thu cọc hiển thị cho gia sư đều sinh động từ thông tin tài khoản ngân hàng cấu hình tại đây. |
| **Hậu điều kiện** | Thông tin tài khoản nhận cọc mới được lưu vào cấu hình hệ thống và áp dụng ngay cho mọi mã VietQR thu cọc mới. |

---

### 3.6.4. Chức năng Quản lý và đối soát phiếu hoàn cọc (`06.3`)

#### A. Sơ đồ Use Case Cấp 2: Quản lý và đối soát phiếu hoàn cọc

- **File draw.io Cấp 2:** [UC_Cap2_06_03_Quan_Ly_Va_Doi_Soat_Phieu_Hoan_Coc.drawio](drawio/use_case/Cap_2_Chi_Tiet/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/UC_Cap2_06_03_Quan_Ly_Va_Doi_Soat_Phieu_Hoan_Coc.drawio)

```mermaid
flowchart LR
    act_main["Quản trị viên"]
    subgraph SYS["CẤP 2 (06.3): QUẢN LÝ VÀ ĐỐI SOÁT PHIẾU HOÀN CỌC"]
        u1(["UC-06.3.1: Xem danh sách và chi tiết phiếu hoàn cọc"])
        u2(["UC-06.3.2: Xác nhận chuyển khoản hoàn cọc"])
        u3(["UC-06.3.3: Giải quyết khiếu nại hoàn cọc"])
        u4(["UC-06.3.4: Kích hoạt tự động hoàn tất phiếu quá 72 giờ"])
        u5(["Lọc phiếu theo trạng thái và lý do hoàn"])
        u6(["Tạo mã VietQR hoàn tiền và tải biên lai"])
        u7(["Mở lại trạng thái chờ chuyển khoản"])
    end
    act_main --- u1
    act_main --- u2
    act_main --- u3
    act_main --- u4
    u5 -.->|«extend»| u1
    u2 -.->|«include»| u6
    u7 -.->|«extend»| u3
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_main actor;
    class u1,u2,u3,u4,u5,u6,u7 uc;
```

**Quan hệ phụ thuộc trên sơ đồ Cấp 2:**
- «extend»: Lọc phiếu theo trạng thái và lý do hoàn → Xem danh sách và chi tiết phiếu hoàn cọc
- «include»: Xác nhận chuyển khoản hoàn cọc → Tạo mã VietQR hoàn tiền và tải biên lai
- «extend»: Mở lại trạng thái chờ chuyển khoản → Giải quyết khiếu nại hoàn cọc

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-06.3.1: Xem danh sách và chi tiết phiếu hoàn cọc

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-06.3.1` |
| **Tên Use Case** | Xem danh sách và chi tiết phiếu hoàn cọc |
| **Mục tiêu** | Quản trị viên theo dõi toàn bộ danh sách các phiếu hoàn cọc đã được hệ thống tạo tự động hoặc tạo từ quy trình bảo hành lớp kèm thông tin ngân hàng nhận tiền của gia sư. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Quản trị viên đã đăng nhập vào cổng Quản trị. |
| **Kích hoạt (Trigger)** | Quản trị viên chọn mục 'Tài chính & Ký quỹ' → 'Phiếu hoàn cọc' trên cổng Admin. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên mở mục 'Phiếu hoàn cọc'.<br>2. Hệ thống tải danh sách toàn bộ phiếu hoàn cọc ưu tiên nhóm Chờ chuyển khoản và Đang khiếu nại lên đầu.<br>3. Quản trị viên chọn xem chi tiết một phiếu hoàn cọc.<br>4. Hệ thống hiển thị tên gia sư, số tiền hoàn, lý do hoàn, thông tin tài khoản ngân hàng mặc định của gia sư (đã giải mã cho Admin xử lý chuyển khoản), ảnh chứng từ và lịch sử khiếu nại (nếu có). |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: [«extend» Lọc phiếu theo trạng thái và lý do hoàn] Quản trị viên lọc theo trạng thái (Chờ chuyển, Đã chuyển, Khiếu nại, Hoàn tất) hoặc theo lý do hoàn cọc → Cập nhật ngay danh sách lọc. |
| **Luồng ngoại lệ** | **4.1** *(Tại bước 4)*: Gia sư chưa liên kết tài khoản ngân hàng mặc định → Hiển thị cảnh báo để Admin nhắc gia sư bổ sung tài khoản nhận tiền. |
| **Quy tắc áp dụng** | - Phiếu hoàn cọc được sinh tự động ở tất cả các tình huống hoàn tiền hợp lệ để đảm bảo không bỏ sót nghĩa vụ tài chính với gia sư. |
| **Hậu điều kiện** | Hiển thị danh sách phiếu hoàn cọc rõ ràng theo trạng thái (Chờ chuyển khoản, Đã chuyển khoản, Đang khiếu nại, Hoàn tất). |

##### UC-06.3.2: Xác nhận chuyển khoản hoàn cọc

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-06.3.2` |
| **Tên Use Case** | Xác nhận chuyển khoản hoàn cọc |
| **Mục tiêu** | Quản trị viên quét mã VietQR chuyển khoản tiền hoàn cọc sang tài khoản ngân hàng của gia sư, tải lên ảnh biên lai chuyển khoản và cập nhật trạng thái phiếu sang Đã chuyển khoản. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Phiếu hoàn cọc đang ở trạng thái Chờ chuyển khoản và gia sư đã có thông tin tài khoản ngân hàng nhận tiền. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Xử lý chuyển khoản hoàn cọc' trên phiếu ở trạng thái Chờ chuyển khoản. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên mở hộp thoại xử lý chuyển khoản của phiếu hoàn cọc.<br>2. Hệ thống thực hiện [«include» Tạo mã VietQR hoàn tiền và tải biên lai]: tự động hiển thị mã VietQR điền sẵn ngân hàng, STK gia sư, số tiền hoàn và nội dung chuyển khoản.<br>3. Quản trị viên thực hiện chuyển khoản ngân hàng thực tế, tải lên ảnh chụp biên lai giao dịch và bấm 'Xác nhận đã chuyển khoản'.<br>4. Hệ thống kiểm tra ảnh biên lai hợp lệ; lưu chứng từ chuyển khoản, chuyển trạng thái phiếu thành Đã chuyển khoản kèm mốc thời gian bắt đầu đếm SLA 72 giờ.<br>5. Hệ thống ghi Audit Log và gửi thông báo kèm ảnh biên lai cho Gia sư kiểm tra tài khoản và xác nhận. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Quản trị viên nhập thêm mã giao dịch tham chiếu của ngân hàng → Lưu kèm hồ sơ phiếu hoàn cọc. |
| **Luồng ngoại lệ** | **4.1** *(Tại bước 4)*: Chưa tải lên ảnh biên lai chuyển khoản hoàn tiền → Chặn xác nhận và yêu cầu đính kèm chứng từ minh bạch.<br>**4.2** *(Tại bước 4)*: Phiếu không còn ở trạng thái Chờ chuyển khoản → Báo xung đột trạng thái. |
| **Quy tắc áp dụng** | - Mọi lần chuyển khoản hoàn cọc đều bắt buộc có ảnh chứng từ biên lai để đối chứng khi xảy ra khiếu nại. |
| **Hậu điều kiện** | Phiếu chuyển sang Đã chuyển khoản (bắt đầu tính SLA 72 giờ chờ gia sư xác nhận), lưu ảnh biên lai và gửi thông báo tới Gia sư. |

##### UC-06.3.3: Giải quyết khiếu nại hoàn cọc

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-06.3.3` |
| **Tên Use Case** | Giải quyết khiếu nại hoàn cọc |
| **Mục tiêu** | Quản trị viên kiểm tra và xử lý các phiếu hoàn cọc bị gia sư khiếu nại chưa nhận được tiền: đối soát lại giao dịch ngân hàng, chốt hoàn tất kèm bằng chứng xác minh hoặc mở lại trạng thái Chờ chuyển khoản để chuyển lại. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Phiếu hoàn cọc đang ở trạng thái Đang khiếu nại do gia sư báo chưa nhận được tiền. |
| **Kích hoạt (Trigger)** | Quản trị viên mở một phiếu hoàn cọc đang ở trạng thái Đang khiếu nại. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên xem lý do khiếu nại của gia sư và đối chiếu lại chứng từ chuyển khoản/sao kê ngân hàng.<br>2. Hệ thống hiển thị đầy đủ nội dung khiếu nại, ảnh biên lai cũ và thông tin ngân hàng của gia sư.<br>3. Quản trị viên nhập kết luận giải quyết khiếu nại và chọn chốt hoàn tất (nếu ngân hàng đã chuyển đúng và xác nhận thành công).<br>4. Hệ thống cập nhật trạng thái phiếu thành Hoàn tất, lưu ghi chú kết luận, ghi Audit Log và thông báo tới Gia sư. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: [«extend» Mở lại trạng thái chờ chuyển khoản] Nếu phát hiện giao dịch trước bị ngân hàng hoàn trả/lỗi hoặc chuyển thiếu → Quản trị viên chọn 'Mở lại Chờ chuyển khoản' để thực hiện chuyển khoản lại kèm biên lai mới ở UC-06.3.2. |
| **Luồng ngoại lệ** | **3.2** *(Tại bước 3)*: Bỏ trống nội dung giải trình/kết luận xử lý khiếu nại → Yêu cầu nhập kết luận rõ ràng. |
| **Quy tắc áp dụng** | - Phiếu hoàn cọc đang khiếu nại bị tạm dừng đồng hồ SLA 72 giờ cho đến khi Quản trị viên giải quyết dứt điểm. |
| **Hậu điều kiện** | Khiếu nại được giải quyết: phiếu chuyển sang Hoàn tất (kèm bằng chứng sao kê xác minh) hoặc quay lại Chờ chuyển khoản để thực hiện chuyển khoản lại. |

##### UC-06.3.4: Kích hoạt tự động hoàn tất phiếu quá 72 giờ

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-06.3.4` |
| **Tên Use Case** | Kích hoạt tự động hoàn tất phiếu quá 72 giờ |
| **Mục tiêu** | Quản trị viên chủ động kích hoạt tác vụ quét và tự động đóng Hoàn tất tất cả các phiếu hoàn cọc ở trạng thái Đã chuyển khoản đã quá 72 giờ mà gia sư không khiếu nại (bên cạnh tác vụ tự động định kỳ). |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Quản trị viên đã đăng nhập vào cổng Quản trị. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm nút 'Chạy hoàn tất tự động quá 72 giờ' trên màn hình Quản lý phiếu hoàn cọc. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên bấm nút 'Tự động hoàn tất phiếu quá 72h' và xác nhận.<br>2. Hệ thống quét toàn bộ phiếu ở trạng thái Đã chuyển khoản đã quá 72 giờ kể từ thời điểm Admin chuyển khoản.<br>3. Quản trị viên xem báo cáo kết quả.<br>4. Hệ thống chuyển trạng thái các phiếu hợp lệ sang Hoàn tất, ghi Audit Log, thông báo cho gia sư liên quan và hiển thị số lượng phiếu đã đóng. |
| **Luồng thay thế** | **2.1** *(Tại bước 2)*: Không có phiếu nào quá hạn 72 giờ → Thông báo có 0 phiếu cần xử lý. |
| **Luồng ngoại lệ** | **2.2** *(Tại bước 2)*: Các phiếu đang ở trạng thái Đang khiếu nại hoặc Chờ chuyển khoản → Tuyệt đối không tự động hoàn tất. |
| **Quy tắc áp dụng** | - Chỉ tự động hoàn tất các phiếu ở trạng thái Đã chuyển khoản quá 72 giờ mà không có khiếu nại từ phía gia sư. |
| **Hậu điều kiện** | Tất cả phiếu hoàn cọc đủ điều kiện quá hạn SLA 72 giờ chuyển sang trạng thái Hoàn tất. |

---

## 3.7. PHÂN HỆ 07: QUẢN LÝ ĐIỀU HÀNH VÀ NHẬT KÝ HỆ THỐNG

### 3.7.0. Sơ đồ Use Case Cấp 1: Phân hệ Quản lý điều hành và nhật ký hệ thống

- **File draw.io Cấp 1:** [07_UC_Cap1_Dieu_Hanh_Va_Nhat_Ky.drawio](drawio/use_case/Cap_1_Phan_He/07_UC_Cap1_Dieu_Hanh_Va_Nhat_Ky.drawio) *(chỉ gồm các cụm chức năng con, không CRUD/`«include»`/`«extend»`)*

```mermaid
flowchart LR
    act_admin["Quản trị viên"]
    subgraph SYS["PHÂN HỆ 07: QUẢN LÝ ĐIỀU HÀNH VÀ NHẬT KÝ HỆ THỐNG"]
        uc_1(["Xem tổng quan điều hành và sức khỏe lớp học"])
        uc_2(["Tra cứu nhật ký hệ thống (Audit Log)"])
    end
    act_admin --- uc_1
    act_admin --- uc_2
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_admin actor;
    class uc_1,uc_2 uc;
```

---

### 3.7.1. Chức năng Xem tổng quan điều hành và sức khỏe lớp học (`07.1`)

#### A. Sơ đồ Use Case Cấp 2: Xem tổng quan điều hành và sức khỏe lớp học

- **File draw.io Cấp 2:** [UC_Cap2_07_01_Tong_Quan_Dieu_Hanh_Va_Suc_Khoe_Lop.drawio](drawio/use_case/Cap_2_Chi_Tiet/07_Dieu_Hanh_Va_Nhat_Ky/UC_Cap2_07_01_Tong_Quan_Dieu_Hanh_Va_Suc_Khoe_Lop.drawio)

```mermaid
flowchart LR
    act_main["Quản trị viên"]
    subgraph SYS["CẤP 2 (07.1): XEM TỔNG QUAN ĐIỀU HÀNH VÀ SỨC KHỎE LỚP HỌC"]
        u1(["UC-07.1.1: Xem chỉ số KPI điều hành tổng quan"])
        u2(["UC-07.1.2: Xem biểu đồ xu hướng và phễu ghép lớp"])
        u3(["UC-07.1.3: Giám sát cảnh báo sức khỏe lớp học"])
        u4(["Phân loại mức rủi ro lớp Xanh, Vàng, Đỏ"])
    end
    act_main --- u1
    act_main --- u2
    act_main --- u3
    u3 -.->|«include»| u4
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_main actor;
    class u1,u2,u3,u4 uc;
```

**Quan hệ phụ thuộc trên sơ đồ Cấp 2:**
- «include»: Giám sát cảnh báo sức khỏe lớp học → Phân loại mức rủi ro lớp Xanh, Vàng, Đỏ

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-07.1.1: Xem chỉ số KPI điều hành tổng quan

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-07.1.1` |
| **Tên Use Case** | Xem chỉ số KPI điều hành tổng quan |
| **Mục tiêu** | Quản trị viên theo dõi nhanh các chỉ số vận hành cốt lõi của toàn trung tâm trên màn hình Tổng quan điều hành (tổng người dùng, hồ sơ KYC chờ duyệt, yêu cầu chờ ghép, lớp đang học, khiếu nại và phiếu hoàn cọc chờ xử lý). |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Quản trị viên đã đăng nhập vào cổng Quản trị. |
| **Kích hoạt (Trigger)** | Quản trị viên đăng nhập thành công hoặc chọn mục 'Tổng quan điều hành'. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên mở mục 'Tổng quan điều hành'.<br>2. Hệ thống tổng hợp số liệu thời gian thực trên toàn hệ thống từ các phân hệ KYC, Ghép lớp, Lớp học, Khiếu nại và Tài chính.<br>3. Quản trị viên theo dõi các thẻ KPI và bấm vào thẻ cần xử lý gấp.<br>4. Hệ thống hiển thị trực quan các con số KPI và điều hướng nhanh sang đúng phân hệ nghiệp vụ khi Quản trị viên bấm vào. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Bấm làm mới số liệu → Tải lại toàn bộ các chỉ số KPI mới nhất. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Lỗi kết nối tải số liệu → Hiển thị thông báo lỗi và nút thử lại. |
| **Quy tắc áp dụng** | - Các thẻ KPI phản ánh dữ liệu thực tế thời gian thực giúp Quản trị viên ưu tiên xử lý các nút thắt vận hành. |
| **Hậu điều kiện** | Hiển thị chính xác bộ thẻ chỉ số KPI thời gian thực kèm lối tắt xử lý nhanh các đầu việc tồn đọng. |

##### UC-07.1.2: Xem biểu đồ xu hướng và phễu ghép lớp

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-07.1.2` |
| **Tên Use Case** | Xem biểu đồ xu hướng và phễu ghép lớp |
| **Mục tiêu** | Quản trị viên phân tích biểu đồ tăng trưởng yêu cầu tìm gia sư, tỷ lệ chuyển đổi theo từng bước của phễu ghép lớp (Gửi yêu cầu → Đăng tuyển → Nộp cọc → Dạy thử → Mở lớp) và xu hướng ký quỹ. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Quản trị viên đã đăng nhập vào cổng Quản trị. |
| **Kích hoạt (Trigger)** | Quản trị viên xem khu vực biểu đồ phân tích trên màn hình Tổng quan điều hành. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên cuộn tới khu vực biểu đồ trên màn hình Tổng quan điều hành.<br>2. Hệ thống tổng hợp số liệu thống kê theo chuỗi thời gian và các giai đoạn của phễu ghép lớp.<br>3. Quản trị viên di chuột xem số liệu chi tiết từng mốc và chọn khoảng thời gian phân tích.<br>4. Hệ thống cập nhật biểu đồ theo kỳ chọn giúp nhận diện điểm nghẽn chuyển đổi. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Thay đổi kỳ thống kê (theo tuần/tháng/quý) → Biểu đồ tự động cập nhật lại. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Giai đoạn chọn chưa có dữ liệu phát sinh → Hiển thị biểu đồ mức 0 rõ ràng. |
| **Quy tắc áp dụng** | - Phễu ghép lớp cho thấy chính xác tỷ lệ thành công và tỷ lệ rớt tại từng bước để trung tâm tối ưu quy trình điều phối. |
| **Hậu điều kiện** | Hiển thị trực quan các biểu đồ xu hướng và phễu chuyển đổi ghép lớp chính xác. |

##### UC-07.1.3: Giám sát cảnh báo sức khỏe lớp học

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-07.1.3` |
| **Tên Use Case** | Giám sát cảnh báo sức khỏe lớp học |
| **Mục tiêu** | Quản trị viên theo dõi danh sách các lớp học đang hoạt động được đánh giá tự động theo chỉ số sức khỏe lớp học (Class Health) để kịp thời can thiệp trước khi lớp bị hủy. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Quản trị viên đã đăng nhập vào cổng Quản trị. |
| **Kích hoạt (Trigger)** | Quản trị viên xem khối 'Cảnh báo sức khỏe lớp học' trên màn hình Tổng quan điều hành. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên xem khối 'Cảnh báo sức khỏe lớp học'.<br>2. Hệ thống thực hiện [«include» Phân loại mức rủi ro lớp Xanh, Vàng, Đỏ] dựa trên các dấu hiệu rủi ro thực tế (khiếu nại ca dạy, yêu cầu đổi/hủy lớp đang chờ, điểm đánh giá thấp, nghỉ/dời lịch nhiều, buổi quá hạn chưa điểm danh/xác nhận).<br>3. Quản trị viên bấm vào một lớp cảnh báo Đỏ hoặc Vàng để can thiệp sớm.<br>4. Hệ thống điều hướng trực tiếp tới Hồ sơ lớp học 360 độ (UC-04.5.2) để Quản trị viên nắm tình hình và liên hệ hỗ trợ. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: Lọc chỉ hiển thị nhóm lớp mức Đỏ (nguy cơ cao) hoặc Vàng (cần lưu ý) → Thu gọn danh sách vào các lớp cần ưu tiên chăm sóc. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Toàn bộ lớp đang hoạt động đều ổn định (mức Xanh) → Hiển thị trạng thái an toàn không có lớp rủi ro. |
| **Quy tắc áp dụng** | - Hệ thống đánh giá sức khỏe lớp học theo 3 cấp độ trực quan: Xanh (Ổn định), Vàng (Cần theo dõi), Đỏ (Nguy cơ cao cần can thiệp ngay). |
| **Hậu điều kiện** | Hiển thị danh sách lớp học được phân loại rõ theo mức độ rủi ro Xanh / Vàng / Đỏ kèm nguyên nhân cảnh báo cụ thể. |

---

### 3.7.2. Chức năng Tra cứu nhật ký hệ thống (Audit Log) (`07.2`)

#### A. Sơ đồ Use Case Cấp 2: Tra cứu nhật ký hệ thống (Audit Log)

- **File draw.io Cấp 2:** [UC_Cap2_07_02_Tra_Cuu_Nhat_Ky_He_Thong.drawio](drawio/use_case/Cap_2_Chi_Tiet/07_Dieu_Hanh_Va_Nhat_Ky/UC_Cap2_07_02_Tra_Cuu_Nhat_Ky_He_Thong.drawio)

```mermaid
flowchart LR
    act_main["Quản trị viên"]
    subgraph SYS["CẤP 2 (07.2): TRA CỨU NHẬT KÝ HỆ THỐNG (AUDIT LOG)"]
        u1(["UC-07.2.1: Xem danh sách nhật ký kiểm toán nghiệp vụ"])
        u2(["UC-07.2.2: Xem chi tiết đối chiếu giá trị trước và sau"])
        u3(["Lọc nhật ký theo phân hệ và thời gian"])
        u4(["Xuất nhật ký kiểm toán định dạng CSV"])
    end
    act_main --- u1
    act_main --- u2
    u3 -.->|«extend»| u1
    u4 -.->|«extend»| u1
    classDef actor fill:#ffffff,stroke:#000000,stroke-width:1.8px,color:#000000,font-weight:bold;
    classDef uc fill:#ffffff,stroke:#000000,stroke-width:1.2px,color:#000000;
    class act_main actor;
    class u1,u2,u3,u4 uc;
```

**Quan hệ phụ thuộc trên sơ đồ Cấp 2:**
- «extend»: Lọc nhật ký theo phân hệ và thời gian → Xem danh sách nhật ký kiểm toán nghiệp vụ
- «extend»: Xuất nhật ký kiểm toán định dạng CSV → Xem danh sách nhật ký kiểm toán nghiệp vụ

#### B. Bản đặc tả chi tiết nghiệp vụ từng Use Case con:

##### UC-07.2.1: Xem danh sách nhật ký kiểm toán nghiệp vụ

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-07.2.1` |
| **Tên Use Case** | Xem danh sách nhật ký kiểm toán nghiệp vụ |
| **Mục tiêu** | Quản trị viên tra cứu nhật ký ghi nhận toàn bộ các thao tác nghiệp vụ quan trọng trên hệ thống (ai thực hiện, hành động gì, trên đối tượng nào, vào thời điểm nào). |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Quản trị viên đã đăng nhập vào cổng Quản trị. |
| **Kích hoạt (Trigger)** | Quản trị viên chọn mục 'Nhật ký hệ thống' trên thanh điều hướng Admin. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên chọn menu 'Nhật ký hệ thống'.<br>2. Hệ thống tải danh sách bản ghi Audit Log gồm Thời gian, Người thực hiện, Hành động nghiệp vụ, Phân hệ/Loại đối tượng và Tóm tắt thay đổi.<br>3. Quản trị viên duyệt qua các dòng nhật ký kiểm toán.<br>4. Hệ thống hiển thị đầy đủ và không cho phép chỉnh sửa hay xóa các bản ghi nhật ký. |
| **Luồng thay thế** | **3.1** *(Tại bước 3)*: [«extend» Lọc nhật ký theo phân hệ và thời gian] Quản trị viên lọc theo phân hệ/loại đối tượng (Người dùng, KYC, Yêu cầu ghép lớp, Lớp học, Phiếu hoàn cọc, Cấu hình...), hành động hoặc khoảng ngày → Cập nhật danh sách tức thì.<br>**3.2** *(Tại bước 3)*: [«extend» Xuất nhật ký kiểm toán định dạng CSV] Quản trị viên bấm 'Xuất CSV' → Hệ thống kết xuất danh sách nhật ký kiểm toán theo bộ lọc hiện tại thành tệp CSV tải về máy. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Không có bản ghi nhật ký nào khớp điều kiện lọc → Hiển thị bảng trống. |
| **Quy tắc áp dụng** | - Nhật ký kiểm toán (Audit Log) mang tính chỉ ghi và chỉ đọc (immutable): mọi người dùng kể cả Quản trị viên không thể sửa hay xóa lịch sử kiểm toán. |
| **Hậu điều kiện** | Hiển thị danh sách nhật ký kiểm toán sắp xếp từ mới nhất đến cũ nhất có phân trang. |

##### UC-07.2.2: Xem chi tiết đối chiếu giá trị trước và sau

| Thành phần | Nội dung chi tiết |
| :--- | :--- |
| **Mã Use Case** | `UC-07.2.2` |
| **Tên Use Case** | Xem chi tiết đối chiếu giá trị trước và sau |
| **Mục tiêu** | Quản trị viên mở xem chi tiết một dòng nhật ký kiểm toán để đối chiếu chính xác trạng thái/giá trị dữ liệu trước khi thay đổi và sau khi thay đổi. |
| **Tác nhân chính** | Quản trị viên |
| **Tiền điều kiện** | Bản ghi nhật ký kiểm toán tồn tại trên hệ thống. |
| **Kích hoạt (Trigger)** | Quản trị viên bấm xem chi tiết trên một bản ghi trong danh sách Nhật ký hệ thống. |
| **Luồng chính (Basic Flow)** | 1. Quản trị viên chọn một dòng bản ghi trong danh sách Nhật ký hệ thống.<br>2. Hệ thống mở cửa sổ chi tiết bản ghi kiểm toán.<br>3. Quản trị viên kiểm tra thông tin người thực hiện, thời điểm và bảng đối chiếu dữ liệu trước – sau.<br>4. Hệ thống hiển thị rõ ràng các thuộc tính bị thay đổi (trước khi thao tác ↔ sau khi thao tác) để phục vụ truy vết trách nhiệm. |
| **Luồng thay thế** | **4.1** *(Tại bước 4)*: Thao tác tạo mới không có giá trị cũ → Hiển thị phần giá trị cũ là trống và hiển thị đầy đủ dữ liệu vừa khởi tạo. |
| **Luồng ngoại lệ** | **2.1** *(Tại bước 2)*: Bản ghi không tồn tại → Thông báo không tìm thấy dòng nhật ký. |
| **Quy tắc áp dụng** | - Dữ liệu nhạy cảm như mật khẩu hoặc số tài khoản ngân hàng không bao giờ bị ghi ở dạng văn bản thuần vào nhật ký kiểm toán. |
| **Hậu điều kiện** | Hiển thị đầy đủ siêu dữ liệu thao tác cùng bảng so sánh giá trị trước và sau thay đổi. |

---

# PHẦN 4: BẢNG TỔNG KẾT QUY TẮC NGHIỆP VỤ BẮT BUỘC (BUSINESS RULES)

| Mã Quy Tắc | Phân Hệ | Tên Quy Tắc | Tóm Tắt Luật Nghiệp Vụ Bắt Buộc |
| :---: | :--- | :--- | :--- |
| **BR-AUTH-01** | Xác thực & Bảo mật | Cách ly cổng & Chặn tự đăng ký Admin | Cổng Người dùng (Phụ huynh/Gia sư) và Cổng Quản trị viên tách biệt hoàn toàn; tuyệt đối chặn tự đăng ký vai trò Quản trị viên từ bên ngoài. |
| **BR-AUTH-02** | Xác thực & Bảo mật | Chính sách mã OTP Email | Mã OTP gồm 6 chữ số, hiệu lực 5 phút, thời gian chờ giữa 2 lần gửi lại là 60 giây, giới hạn nhập sai tối đa 5 lần (quá 5 lần hủy mã bắt yêu cầu mã mới). |
| **BR-STU-01** | Hồ sơ người dùng | Ràng buộc hồ sơ học sinh | Họ tên học sinh tối đa 100 ký tự, ngày sinh không ở tương lai, độ tuổi hợp lệ từ 4 đến 25 tuổi; chỉ cho phép xóa mềm khi không còn lớp học hoặc yêu cầu tìm gia sư đang hoạt động. |
| **BR-KYC-01** | Hồ sơ & KYC | Điều kiện nộp duyệt KYC 3 phân mục | Gia sư chỉ được nộp duyệt KYC khi hoàn thiện đủ 3 phân mục: (1) Thông tin cá nhân & chuyên môn, (2) Môn dạy & Lịch rảnh, (3) Ảnh minh chứng giấy tờ (Ảnh đại diện, CCCD, Thẻ SV/Bằng cấp). |
| **BR-KYC-02** | Hồ sơ & KYC | Cơ chế Maker-Checker hậu KYC | Sau khi hồ sơ gia sư đã duyệt KYC, mọi thay đổi trên thông tin cá nhân, môn dạy, lịch rảnh hoặc ảnh giấy tờ đều lưu vào Bản nháp (Maker) và phải được Quản trị viên đối chiếu duyệt (Checker) mới áp dụng đồng bộ sang hồ sơ chính thức. |
| **BR-BANK-01** | Hồ sơ & Tài chính | Giới hạn & Mã hóa tài khoản ngân hàng | Mỗi gia sư được liên kết tối đa 3 tài khoản ngân hàng (mã hóa bảo mật số tài khoản); tài khoản mặc định được dùng để tự động tạo mã VietQR hoàn cọc. |
| **BR-KARMA-01** | Tín nhiệm Karma | Thang điểm Karma & Ngưỡng khóa nhận lớp | Điểm Karma khởi điểm 100, biên độ [0–150]: ≥ 110 Uy tín cao (Verified Badge); 60–109 Bình thường; 40–59 Cảnh báo; < 40 Tạm khóa quyền ứng tuyển và nhận lớp mới. |
| **BR-KARMA-02** | Tín nhiệm Karma | Các mức cộng/trừ Karma tự động | Đánh giá 5 sao lần đầu (+2); Đậu dạy thử mở lớp chính thức (+5); Báo nghỉ dạy muộn dưới 24 giờ (-5); Từ chối lớp sau khi Phụ huynh đã duyệt chọn (-10); Thua tranh chấp khiếu nại buổi học (-10); Dạy thử thất bại do lỗi gia sư (-15); Đổi/đóng lớp do lỗi gia sư (trừ theo mức Admin phân xử). |
| **BR-REQ-01** | Tuyển chọn & Ghép lớp | Chống trùng môn & trùng lịch học sinh | Khi phụ huynh tạo hoặc gửi duyệt yêu cầu tìm gia sư, hệ thống chặn trùng môn học đang học hoặc trùng khung giờ học với các lớp và yêu cầu khác của cùng học sinh. |
| **BR-MATCH-01** | Tuyển chọn & Ghép lớp | Smart Matching 5 tiêu chí thang 100 | Chấm điểm gợi ý minh bạch thang 100: (1) Môn & Khối 30đ; (2) Lịch rảnh & Xung đột lịch 25đ; (3) Khu vực & Hình thức 15đ; (4) Giới tính, Loại GS & Trình độ 15đ; (5) Uy tín, Karma & Tỉ lệ đậu dạy thử 15đ. Ưu tiên: Đã ứng tuyển → Không trùng lịch → Karma ≥ 40 → Tổng điểm cao nhất. |
| **BR-DEP-01** | Ký quỹ & Cọc | Công thức cọc 40% & Mở khóa liên hệ | Tiền cọc cam kết = 40% × (Học phí/buổi × Số buổi/tuần × 4 tuần). Thông tin SĐT và địa chỉ chi tiết của Phụ huynh chỉ mở khóa cho Gia sư sau khi Admin xác nhận đã nhận đủ tiền cọc. |
| **BR-TRIAL-01** | Tuyển chọn & Ghép lớp | Chốt lớp 2 chiều & Hoàn cọc chênh lệch | Sau buổi dạy thử ĐẠT, Phụ huynh đề xuất lịch cố định và Gia sư xác nhận mở lớp chính thức. Nếu số buổi/tuần chốt giảm so với dự kiến ban đầu, hệ thống tự động lập Phiếu hoàn cọc phần chênh lệch cho gia sư. |
| **BR-ATT-01** | Lớp học & Điểm danh | Khung thời gian điểm danh chống gian lận | Thời lượng mỗi buổi điểm danh hợp lệ từ 30 phút đến 360 phút (6 giờ); không được điểm danh trước thời điểm kết thúc buổi học và chỉ cho phép điểm danh bổ sung trong vòng 48 giờ (2 ngày). |
| **BR-ATT-02** | Lớp học & Điểm danh | Tự động xác nhận buổi học SLA 48 giờ | Phụ huynh có 48 giờ kể từ khi gia sư điểm danh để xác nhận hoặc khiếu nại; quá 48 giờ hệ thống (hoặc Admin kích hoạt) tự động xác nhận buổi học hợp lệ. Buổi đang khiếu nại không bị tự động xác nhận. |
| **BR-LEAVE-01** | Báo nghỉ & Học bù | Ngưỡng báo nghỉ 24 giờ / 4 giờ & Chống trùng lịch bù | Gia sư báo nghỉ muộn dưới 24 giờ bị trừ 5 điểm Karma khi đơn được duyệt; Phụ huynh báo nghỉ học muộn dưới 4 giờ chỉ gắn nhắc nhở, không phạt buổi/phí. Mọi lịch học/dạy bù đề xuất bắt buộc kiểm tra không trùng lịch hai phía. |
| **BR-WAR-01** | Bảo hành lớp | Quy trình đối chứng 3 bước & Giới hạn hoàn cọc tỷ lệ | Yêu cầu Đổi gia sư / Hủy lớp đi qua 3 bước: Phụ huynh gửi → Gia sư xác nhận đồng ý hoặc phản đối kèm lý do giải trình → Admin phân xử cuối cùng. Tiền hoàn cọc theo tỷ lệ (nếu áp dụng) không được vượt quá tiền cọc gốc. |
| **BR-REV-01** | Đánh giá chất lượng | Chống spam đánh giá & Tính lại sao trung bình | Mỗi lớp có tối đa 1 đánh giá chính thức (lưu lịch sử sửa nếu lớp đang học); thưởng +2 Karma 5 sao chỉ cấp 1 lần/lớp; lớp đã đóng chưa có buổi học thực tế không được đánh giá; ẩn/hiện đánh giá tự tính lại điểm trung bình gia sư. |
| **BR-FIN-01** | Tài chính & Hoàn cọc | Mô hình thanh toán trực tiếp & Hoàn cọc SLA 72 giờ | Hệ thống không thu hộ học phí hàng tháng và không có ví rút lương (chỉ cung cấp bảng đối soát học phí/thu nhập tháng từ các buổi Đã xác nhận). Phiếu hoàn cọc ở trạng thái Đã chuyển khoản quá 72 giờ mà gia sư không khiếu nại sẽ tự động đóng Hoàn tất. |
| **BR-HLTH-01** | Điều hành | Phân loại sức khỏe lớp học (Xanh / Vàng / Đỏ) | Lớp đang hoạt động được đánh giá sức khỏe tự động theo 3 mức Xanh (Ổn định), Vàng (Cần theo dõi), Đỏ (Nguy cơ cao) dựa trên khiếu nại, yêu cầu đổi/hủy lớp, đánh giá thấp và bất thường điểm danh/báo nghỉ. |
| **BR-AUDIT-01** | Nhật ký hệ thống | Tính bất biến của Audit Log & Bảo mật dữ liệu nhạy cảm | Mọi tác vụ quản trị trọng yếu đều ghi nhận vào Nhật ký kiểm toán kèm giá trị trước – sau; Audit Log mang tính chỉ đọc (không thể sửa/xóa) và không lưu mật khẩu hay STK ngân hàng dạng văn bản thuần. |

---

# PHẦN 5: BẢNG MA TRẬN TỔNG HỢP 122 USE CASE LÁ & ĐỐI CHIẾU FILE DRAW.IO

| STT | Mã UC | Tên Use Case | Phân hệ | Nhóm | Tác nhân chính | Sơ đồ draw.io |
| :-: | :---: | :--- | :--- | :-: | :--- | :--- |
| 1 | `UC-01.0.1` | Xem trang giới thiệu công khai | 01. Quản lý xác thực và tài khoản | 01.0 | Khách vãng lai (Phụ huynh, Gia sư kế thừa) | [01_UC_Cap1_Xac_Thuc_Va_Tai_Khoan.drawio](drawio/use_case/Cap_1_Phan_He/01_UC_Cap1_Xac_Thuc_Va_Tai_Khoan.drawio) |
| 2 | `UC-01.1.1` | Đăng ký tài khoản Phụ huynh hoặc Gia sư | 01. Quản lý xác thực và tài khoản | 01.1 | Khách vãng lai | [UC_Cap2_01_01_Dang_Ky_Dang_Nhap_Va_Khoi_Phuc.drawio](drawio/use_case/Cap_2_Chi_Tiet/01_Xac_Thuc_Va_Tai_Khoan/UC_Cap2_01_01_Dang_Ky_Dang_Nhap_Va_Khoi_Phuc.drawio) |
| 3 | `UC-01.1.2` | Đăng nhập cổng Người dùng | 01. Quản lý xác thực và tài khoản | 01.1 | Khách vãng lai (Phụ huynh, Gia sư kế thừa) | [UC_Cap2_01_01_Dang_Ky_Dang_Nhap_Va_Khoi_Phuc.drawio](drawio/use_case/Cap_2_Chi_Tiet/01_Xac_Thuc_Va_Tai_Khoan/UC_Cap2_01_01_Dang_Ky_Dang_Nhap_Va_Khoi_Phuc.drawio) |
| 4 | `UC-01.1.3` | Khôi phục mật khẩu | 01. Quản lý xác thực và tài khoản | 01.1 | Khách vãng lai, Quản trị viên | [UC_Cap2_01_01_Dang_Ky_Dang_Nhap_Va_Khoi_Phuc.drawio](drawio/use_case/Cap_2_Chi_Tiet/01_Xac_Thuc_Va_Tai_Khoan/UC_Cap2_01_01_Dang_Ky_Dang_Nhap_Va_Khoi_Phuc.drawio) |
| 5 | `UC-01.1.4` | Đăng nhập cổng Quản trị viên | 01. Quản lý xác thực và tài khoản | 01.1 | Quản trị viên | [UC_Cap2_01_01_Dang_Ky_Dang_Nhap_Va_Khoi_Phuc.drawio](drawio/use_case/Cap_2_Chi_Tiet/01_Xac_Thuc_Va_Tai_Khoan/UC_Cap2_01_01_Dang_Ky_Dang_Nhap_Va_Khoi_Phuc.drawio) |
| 6 | `UC-01.2.1` | Đổi mật khẩu cá nhân | 01. Quản lý xác thực và tài khoản | 01.2 | Phụ huynh, Gia sư, Quản trị viên | [UC_Cap2_01_02_Mat_Khau_Ca_Nhan_Va_Thong_Bao.drawio](drawio/use_case/Cap_2_Chi_Tiet/01_Xac_Thuc_Va_Tai_Khoan/UC_Cap2_01_02_Mat_Khau_Ca_Nhan_Va_Thong_Bao.drawio) |
| 7 | `UC-01.2.2` | Xem danh sách thông báo | 01. Quản lý xác thực và tài khoản | 01.2 | Phụ huynh, Gia sư, Quản trị viên | [UC_Cap2_01_02_Mat_Khau_Ca_Nhan_Va_Thong_Bao.drawio](drawio/use_case/Cap_2_Chi_Tiet/01_Xac_Thuc_Va_Tai_Khoan/UC_Cap2_01_02_Mat_Khau_Ca_Nhan_Va_Thong_Bao.drawio) |
| 8 | `UC-02.1.1` | Xem tổng quan học tập gia đình | 02. Quản lý hồ sơ người dùng và KYC | 02.1 | Phụ huynh | [UC_Cap2_02_01_Ho_So_Gia_Dinh_Va_Hoc_Sinh.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_01_Ho_So_Gia_Dinh_Va_Hoc_Sinh.drawio) |
| 9 | `UC-02.1.2` | Cập nhật hồ sơ gia đình | 02. Quản lý hồ sơ người dùng và KYC | 02.1 | Phụ huynh | [UC_Cap2_02_01_Ho_So_Gia_Dinh_Va_Hoc_Sinh.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_01_Ho_So_Gia_Dinh_Va_Hoc_Sinh.drawio) |
| 10 | `UC-02.1.3` | Xem danh sách hồ sơ con | 02. Quản lý hồ sơ người dùng và KYC | 02.1 | Phụ huynh | [UC_Cap2_02_01_Ho_So_Gia_Dinh_Va_Hoc_Sinh.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_01_Ho_So_Gia_Dinh_Va_Hoc_Sinh.drawio) |
| 11 | `UC-02.1.4` | Thêm mới hồ sơ con | 02. Quản lý hồ sơ người dùng và KYC | 02.1 | Phụ huynh | [UC_Cap2_02_01_Ho_So_Gia_Dinh_Va_Hoc_Sinh.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_01_Ho_So_Gia_Dinh_Va_Hoc_Sinh.drawio) |
| 12 | `UC-02.1.5` | Cập nhật thông tin hồ sơ con | 02. Quản lý hồ sơ người dùng và KYC | 02.1 | Phụ huynh | [UC_Cap2_02_01_Ho_So_Gia_Dinh_Va_Hoc_Sinh.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_01_Ho_So_Gia_Dinh_Va_Hoc_Sinh.drawio) |
| 13 | `UC-02.1.6` | Xóa mềm hồ sơ con | 02. Quản lý hồ sơ người dùng và KYC | 02.1 | Phụ huynh | [UC_Cap2_02_01_Ho_So_Gia_Dinh_Va_Hoc_Sinh.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_01_Ho_So_Gia_Dinh_Va_Hoc_Sinh.drawio) |
| 14 | `UC-02.2.1` | Xem tổng quan giảng dạy | 02. Quản lý hồ sơ người dùng và KYC | 02.2 | Gia sư | [UC_Cap2_02_02_Ho_So_Nang_Luc_KYC_Va_Ngan_Hang.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_02_Ho_So_Nang_Luc_KYC_Va_Ngan_Hang.drawio) |
| 15 | `UC-02.2.2` | Liên kết hoặc xóa tài khoản ngân hàng | 02. Quản lý hồ sơ người dùng và KYC | 02.2 | Gia sư | [UC_Cap2_02_02_Ho_So_Nang_Luc_KYC_Va_Ngan_Hang.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_02_Ho_So_Nang_Luc_KYC_Va_Ngan_Hang.drawio) |
| 16 | `UC-02.2.3` | Cập nhật thông tin cá nhân và chuyên môn | 02. Quản lý hồ sơ người dùng và KYC | 02.2 | Gia sư | [UC_Cap2_02_02_Ho_So_Nang_Luc_KYC_Va_Ngan_Hang.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_02_Ho_So_Nang_Luc_KYC_Va_Ngan_Hang.drawio) |
| 17 | `UC-02.2.4` | Thêm hoặc xóa môn dạy | 02. Quản lý hồ sơ người dùng và KYC | 02.2 | Gia sư | [UC_Cap2_02_02_Ho_So_Nang_Luc_KYC_Va_Ngan_Hang.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_02_Ho_So_Nang_Luc_KYC_Va_Ngan_Hang.drawio) |
| 18 | `UC-02.2.5` | Cấu hình lịch rảnh theo khung giờ | 02. Quản lý hồ sơ người dùng và KYC | 02.2 | Gia sư | [UC_Cap2_02_02_Ho_So_Nang_Luc_KYC_Va_Ngan_Hang.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_02_Ho_So_Nang_Luc_KYC_Va_Ngan_Hang.drawio) |
| 19 | `UC-02.2.6` | Tải ảnh minh chứng KYC | 02. Quản lý hồ sơ người dùng và KYC | 02.2 | Gia sư | [UC_Cap2_02_02_Ho_So_Nang_Luc_KYC_Va_Ngan_Hang.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_02_Ho_So_Nang_Luc_KYC_Va_Ngan_Hang.drawio) |
| 20 | `UC-02.2.7` | Gửi yêu cầu duyệt hồ sơ KYC hoặc bản cập nhật | 02. Quản lý hồ sơ người dùng và KYC | 02.2 | Gia sư | [UC_Cap2_02_02_Ho_So_Nang_Luc_KYC_Va_Ngan_Hang.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_02_Ho_So_Nang_Luc_KYC_Va_Ngan_Hang.drawio) |
| 21 | `UC-02.2.8` | Tra cứu điểm và lịch sử tín nhiệm Karma | 02. Quản lý hồ sơ người dùng và KYC | 02.2 | Gia sư | [UC_Cap2_02_02_Ho_So_Nang_Luc_KYC_Va_Ngan_Hang.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_02_Ho_So_Nang_Luc_KYC_Va_Ngan_Hang.drawio) |
| 22 | `UC-02.3.1` | Xem danh sách người dùng | 02. Quản lý hồ sơ người dùng và KYC | 02.3 | Quản trị viên | [UC_Cap2_02_03_Quan_Ly_Tai_Khoan_Nguoi_Dung.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_03_Quan_Ly_Tai_Khoan_Nguoi_Dung.drawio) |
| 23 | `UC-02.3.2` | Tạo tài khoản người dùng mới | 02. Quản lý hồ sơ người dùng và KYC | 02.3 | Quản trị viên | [UC_Cap2_02_03_Quan_Ly_Tai_Khoan_Nguoi_Dung.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_03_Quan_Ly_Tai_Khoan_Nguoi_Dung.drawio) |
| 24 | `UC-02.3.3` | Cập nhật thông tin tài khoản | 02. Quản lý hồ sơ người dùng và KYC | 02.3 | Quản trị viên | [UC_Cap2_02_03_Quan_Ly_Tai_Khoan_Nguoi_Dung.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_03_Quan_Ly_Tai_Khoan_Nguoi_Dung.drawio) |
| 25 | `UC-02.3.4` | Khóa tài khoản người dùng | 02. Quản lý hồ sơ người dùng và KYC | 02.3 | Quản trị viên | [UC_Cap2_02_03_Quan_Ly_Tai_Khoan_Nguoi_Dung.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_03_Quan_Ly_Tai_Khoan_Nguoi_Dung.drawio) |
| 26 | `UC-02.3.5` | Mở khóa tài khoản người dùng | 02. Quản lý hồ sơ người dùng và KYC | 02.3 | Quản trị viên | [UC_Cap2_02_03_Quan_Ly_Tai_Khoan_Nguoi_Dung.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_03_Quan_Ly_Tai_Khoan_Nguoi_Dung.drawio) |
| 27 | `UC-02.4.1` | Xem danh sách hồ sơ gia sư chờ duyệt KYC | 02. Quản lý hồ sơ người dùng và KYC | 02.4 | Quản trị viên | [UC_Cap2_02_04_Tham_Dinh_Ho_So_KYC_Lan_Dau.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_04_Tham_Dinh_Ho_So_KYC_Lan_Dau.drawio) |
| 28 | `UC-02.4.2` | Xem chi tiết hồ sơ và minh chứng KYC | 02. Quản lý hồ sơ người dùng và KYC | 02.4 | Quản trị viên | [UC_Cap2_02_04_Tham_Dinh_Ho_So_KYC_Lan_Dau.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_04_Tham_Dinh_Ho_So_KYC_Lan_Dau.drawio) |
| 29 | `UC-02.4.3` | Phê duyệt hồ sơ KYC | 02. Quản lý hồ sơ người dùng và KYC | 02.4 | Quản trị viên | [UC_Cap2_02_04_Tham_Dinh_Ho_So_KYC_Lan_Dau.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_04_Tham_Dinh_Ho_So_KYC_Lan_Dau.drawio) |
| 30 | `UC-02.4.4` | Yêu cầu bổ sung hồ sơ theo phân mục | 02. Quản lý hồ sơ người dùng và KYC | 02.4 | Quản trị viên | [UC_Cap2_02_04_Tham_Dinh_Ho_So_KYC_Lan_Dau.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_04_Tham_Dinh_Ho_So_KYC_Lan_Dau.drawio) |
| 31 | `UC-02.4.5` | Từ chối hồ sơ KYC kèm lý do | 02. Quản lý hồ sơ người dùng và KYC | 02.4 | Quản trị viên | [UC_Cap2_02_04_Tham_Dinh_Ho_So_KYC_Lan_Dau.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_04_Tham_Dinh_Ho_So_KYC_Lan_Dau.drawio) |
| 32 | `UC-02.4.6` | Cập nhật trạng thái hoạt động gia sư | 02. Quản lý hồ sơ người dùng và KYC | 02.4 | Quản trị viên | [UC_Cap2_02_04_Tham_Dinh_Ho_So_KYC_Lan_Dau.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_04_Tham_Dinh_Ho_So_KYC_Lan_Dau.drawio) |
| 33 | `UC-02.5.1` | Xem lịch sử phiên bản cập nhật hồ sơ | 02. Quản lý hồ sơ người dùng và KYC | 02.5 | Quản trị viên | [UC_Cap2_02_05_Tham_Dinh_Yeu_Cau_Sua_Ho_So.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_05_Tham_Dinh_Yeu_Cau_Sua_Ho_So.drawio) |
| 34 | `UC-02.5.2` | Đối chiếu thay đổi giữa bản cũ và bản mới | 02. Quản lý hồ sơ người dùng và KYC | 02.5 | Quản trị viên | [UC_Cap2_02_05_Tham_Dinh_Yeu_Cau_Sua_Ho_So.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_05_Tham_Dinh_Yeu_Cau_Sua_Ho_So.drawio) |
| 35 | `UC-02.5.3` | Phê duyệt bản cập nhật hồ sơ | 02. Quản lý hồ sơ người dùng và KYC | 02.5 | Quản trị viên | [UC_Cap2_02_05_Tham_Dinh_Yeu_Cau_Sua_Ho_So.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_05_Tham_Dinh_Yeu_Cau_Sua_Ho_So.drawio) |
| 36 | `UC-02.5.4` | Từ chối bản cập nhật kèm lý do | 02. Quản lý hồ sơ người dùng và KYC | 02.5 | Quản trị viên | [UC_Cap2_02_05_Tham_Dinh_Yeu_Cau_Sua_Ho_So.drawio](drawio/use_case/Cap_2_Chi_Tiet/02_Ho_So_Nguoi_Dung_Va_KYC/UC_Cap2_02_05_Tham_Dinh_Yeu_Cau_Sua_Ho_So.drawio) |
| 37 | `UC-03.1.1` | Tạo yêu cầu tìm gia sư | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.1 | Phụ huynh | [UC_Cap2_03_01_Yeu_Cau_Tim_Gia_Su_Va_Day_Thu.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_01_Yeu_Cau_Tim_Gia_Su_Va_Day_Thu.drawio) |
| 38 | `UC-03.1.2` | Chỉnh sửa và gửi duyệt bản nháp | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.1 | Phụ huynh | [UC_Cap2_03_01_Yeu_Cau_Tim_Gia_Su_Va_Day_Thu.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_01_Yeu_Cau_Tim_Gia_Su_Va_Day_Thu.drawio) |
| 39 | `UC-03.1.3` | Theo dõi tiến trình yêu cầu | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.1 | Phụ huynh | [UC_Cap2_03_01_Yeu_Cau_Tim_Gia_Su_Va_Day_Thu.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_01_Yeu_Cau_Tim_Gia_Su_Va_Day_Thu.drawio) |
| 40 | `UC-03.1.4` | Hủy yêu cầu tìm gia sư | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.1 | Phụ huynh | [UC_Cap2_03_01_Yeu_Cau_Tim_Gia_Su_Va_Day_Thu.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_01_Yeu_Cau_Tim_Gia_Su_Va_Day_Thu.drawio) |
| 41 | `UC-03.1.5` | Phản hồi hồ sơ gia sư đề xuất | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.1 | Phụ huynh | [UC_Cap2_03_01_Yeu_Cau_Tim_Gia_Su_Va_Day_Thu.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_01_Yeu_Cau_Tim_Gia_Su_Va_Day_Thu.drawio) |
| 42 | `UC-03.1.6` | Thỏa thuận lịch dạy thử | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.1 | Phụ huynh | [UC_Cap2_03_01_Yeu_Cau_Tim_Gia_Su_Va_Day_Thu.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_01_Yeu_Cau_Tim_Gia_Su_Va_Day_Thu.drawio) |
| 43 | `UC-03.1.7` | Đánh giá buổi dạy thử và đề xuất lịch chính thức | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.1 | Phụ huynh | [UC_Cap2_03_01_Yeu_Cau_Tim_Gia_Su_Va_Day_Thu.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_01_Yeu_Cau_Tim_Gia_Su_Va_Day_Thu.drawio) |
| 44 | `UC-03.2.1` | Xem bảng tin lớp tuyển công khai | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.2 | Gia sư | [UC_Cap2_03_02_Ung_Tuyen_Nop_Coc_Va_Day_Thu.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_02_Ung_Tuyen_Nop_Coc_Va_Day_Thu.drawio) |
| 45 | `UC-03.2.2` | Nộp đơn ứng tuyển lớp dạy | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.2 | Gia sư | [UC_Cap2_03_02_Ung_Tuyen_Nop_Coc_Va_Day_Thu.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_02_Ung_Tuyen_Nop_Coc_Va_Day_Thu.drawio) |
| 46 | `UC-03.2.3` | Theo dõi danh sách đơn đã ứng tuyển | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.2 | Gia sư | [UC_Cap2_03_02_Ung_Tuyen_Nop_Coc_Va_Day_Thu.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_02_Ung_Tuyen_Nop_Coc_Va_Day_Thu.drawio) |
| 47 | `UC-03.2.4` | Xem lớp được chọn và nộp cọc cam kết | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.2 | Gia sư | [UC_Cap2_03_02_Ung_Tuyen_Nop_Coc_Va_Day_Thu.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_02_Ung_Tuyen_Nop_Coc_Va_Day_Thu.drawio) |
| 48 | `UC-03.2.5` | Phản hồi lịch dạy thử | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.2 | Gia sư | [UC_Cap2_03_02_Ung_Tuyen_Nop_Coc_Va_Day_Thu.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_02_Ung_Tuyen_Nop_Coc_Va_Day_Thu.drawio) |
| 49 | `UC-03.2.6` | Xác nhận hoàn thành và nhận xét buổi thử | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.2 | Gia sư | [UC_Cap2_03_02_Ung_Tuyen_Nop_Coc_Va_Day_Thu.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_02_Ung_Tuyen_Nop_Coc_Va_Day_Thu.drawio) |
| 50 | `UC-03.2.7` | Xác nhận hoặc từ chối mở lớp chính thức | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.2 | Gia sư | [UC_Cap2_03_02_Ung_Tuyen_Nop_Coc_Va_Day_Thu.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_02_Ung_Tuyen_Nop_Coc_Va_Day_Thu.drawio) |
| 51 | `UC-03.3.1` | Xem danh sách yêu cầu tìm gia sư | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.3 | Quản trị viên | [UC_Cap2_03_03_Kiem_Duyet_Va_Dang_Tin_Tuyen.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_03_Kiem_Duyet_Va_Dang_Tin_Tuyen.drawio) |
| 52 | `UC-03.3.2` | Xem chi tiết yêu cầu tìm gia sư | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.3 | Quản trị viên | [UC_Cap2_03_03_Kiem_Duyet_Va_Dang_Tin_Tuyen.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_03_Kiem_Duyet_Va_Dang_Tin_Tuyen.drawio) |
| 53 | `UC-03.3.3` | Duyệt đăng yêu cầu lên bảng tin tuyển | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.3 | Quản trị viên | [UC_Cap2_03_03_Kiem_Duyet_Va_Dang_Tin_Tuyen.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_03_Kiem_Duyet_Va_Dang_Tin_Tuyen.drawio) |
| 54 | `UC-03.3.4` | Gỡ yêu cầu khỏi bảng tin tuyển | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.3 | Quản trị viên | [UC_Cap2_03_03_Kiem_Duyet_Va_Dang_Tin_Tuyen.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_03_Kiem_Duyet_Va_Dang_Tin_Tuyen.drawio) |
| 55 | `UC-03.3.5` | Từ chối yêu cầu tìm gia sư kèm lý do | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.3 | Quản trị viên | [UC_Cap2_03_03_Kiem_Duyet_Va_Dang_Tin_Tuyen.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_03_Kiem_Duyet_Va_Dang_Tin_Tuyen.drawio) |
| 56 | `UC-03.4.1` | Xem danh sách gia sư đã ứng tuyển | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.4 | Quản trị viên | [UC_Cap2_03_04_Goi_Y_Smart_Matching_Va_Ghep_Gia_Su.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_04_Goi_Y_Smart_Matching_Va_Ghep_Gia_Su.drawio) |
| 57 | `UC-03.4.2` | Chấm điểm gợi ý Smart Matching 5 tiêu chí | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.4 | Quản trị viên | [UC_Cap2_03_04_Goi_Y_Smart_Matching_Va_Ghep_Gia_Su.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_04_Goi_Y_Smart_Matching_Va_Ghep_Gia_Su.drawio) |
| 58 | `UC-03.4.3` | Đề xuất gán gia sư cho yêu cầu | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.4 | Quản trị viên | [UC_Cap2_03_04_Goi_Y_Smart_Matching_Va_Ghep_Gia_Su.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_04_Goi_Y_Smart_Matching_Va_Ghep_Gia_Su.drawio) |
| 59 | `UC-03.4.4` | Ghép lại gia sư khác (Rematch) | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.4 | Quản trị viên | [UC_Cap2_03_04_Goi_Y_Smart_Matching_Va_Ghep_Gia_Su.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_04_Goi_Y_Smart_Matching_Va_Ghep_Gia_Su.drawio) |
| 60 | `UC-03.5.1` | Xem ảnh biên lai nộp cọc của gia sư | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.5 | Quản trị viên | [UC_Cap2_03_05_Doi_Soat_Coc_Va_Phan_Xu_Day_Thu.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_05_Doi_Soat_Coc_Va_Phan_Xu_Day_Thu.drawio) |
| 61 | `UC-03.5.2` | Xác nhận đã nhận tiền cọc | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.5 | Quản trị viên | [UC_Cap2_03_05_Doi_Soat_Coc_Va_Phan_Xu_Day_Thu.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_05_Doi_Soat_Coc_Va_Phan_Xu_Day_Thu.drawio) |
| 62 | `UC-03.5.3` | Từ chối biên lai nộp cọc yêu cầu gửi lại | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.5 | Quản trị viên | [UC_Cap2_03_05_Doi_Soat_Coc_Va_Phan_Xu_Day_Thu.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_05_Doi_Soat_Coc_Va_Phan_Xu_Day_Thu.drawio) |
| 63 | `UC-03.5.4` | Phân xử dạy thử không do lỗi gia sư | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.5 | Quản trị viên | [UC_Cap2_03_05_Doi_Soat_Coc_Va_Phan_Xu_Day_Thu.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_05_Doi_Soat_Coc_Va_Phan_Xu_Day_Thu.drawio) |
| 64 | `UC-03.5.5` | Phân xử dạy thử do lỗi gia sư | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | 03.5 | Quản trị viên | [UC_Cap2_03_05_Doi_Soat_Coc_Va_Phan_Xu_Day_Thu.drawio](drawio/use_case/Cap_2_Chi_Tiet/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/UC_Cap2_03_05_Doi_Soat_Coc_Va_Phan_Xu_Day_Thu.drawio) |
| 65 | `UC-04.1.1` | Xem danh sách và chi tiết lớp học của con | 04. Quản lý lớp học, điểm danh và nghỉ bù | 04.1 | Phụ huynh | [UC_Cap2_04_01_Lop_Hoc_Va_Xac_Nhan_Diem_Danh.drawio](drawio/use_case/Cap_2_Chi_Tiet/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/UC_Cap2_04_01_Lop_Hoc_Va_Xac_Nhan_Diem_Danh.drawio) |
| 66 | `UC-04.1.2` | Sinh lịch buổi học theo tháng | 04. Quản lý lớp học, điểm danh và nghỉ bù | 04.1 | Phụ huynh | [UC_Cap2_04_01_Lop_Hoc_Va_Xac_Nhan_Diem_Danh.drawio](drawio/use_case/Cap_2_Chi_Tiet/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/UC_Cap2_04_01_Lop_Hoc_Va_Xac_Nhan_Diem_Danh.drawio) |
| 67 | `UC-04.1.3` | Xác nhận hoàn thành và chấm sao buổi học | 04. Quản lý lớp học, điểm danh và nghỉ bù | 04.1 | Phụ huynh | [UC_Cap2_04_01_Lop_Hoc_Va_Xac_Nhan_Diem_Danh.drawio](drawio/use_case/Cap_2_Chi_Tiet/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/UC_Cap2_04_01_Lop_Hoc_Va_Xac_Nhan_Diem_Danh.drawio) |
| 68 | `UC-04.2.1` | Xem danh sách đơn báo nghỉ | 04. Quản lý lớp học, điểm danh và nghỉ bù | 04.2 | Phụ huynh | [UC_Cap2_04_02_Bao_Nghi_Va_Hoc_Bu_Phu_Huynh.drawio](drawio/use_case/Cap_2_Chi_Tiet/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/UC_Cap2_04_02_Bao_Nghi_Va_Hoc_Bu_Phu_Huynh.drawio) |
| 69 | `UC-04.2.2` | Gửi đơn báo nghỉ học cho con | 04. Quản lý lớp học, điểm danh và nghỉ bù | 04.2 | Phụ huynh | [UC_Cap2_04_02_Bao_Nghi_Va_Hoc_Bu_Phu_Huynh.drawio](drawio/use_case/Cap_2_Chi_Tiet/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/UC_Cap2_04_02_Bao_Nghi_Va_Hoc_Bu_Phu_Huynh.drawio) |
| 70 | `UC-04.2.3` | Phê duyệt đơn báo nghỉ của gia sư | 04. Quản lý lớp học, điểm danh và nghỉ bù | 04.2 | Phụ huynh | [UC_Cap2_04_02_Bao_Nghi_Va_Hoc_Bu_Phu_Huynh.drawio](drawio/use_case/Cap_2_Chi_Tiet/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/UC_Cap2_04_02_Bao_Nghi_Va_Hoc_Bu_Phu_Huynh.drawio) |
| 71 | `UC-04.2.4` | Từ chối đơn báo nghỉ của gia sư | 04. Quản lý lớp học, điểm danh và nghỉ bù | 04.2 | Phụ huynh | [UC_Cap2_04_02_Bao_Nghi_Va_Hoc_Bu_Phu_Huynh.drawio](drawio/use_case/Cap_2_Chi_Tiet/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/UC_Cap2_04_02_Bao_Nghi_Va_Hoc_Bu_Phu_Huynh.drawio) |
| 72 | `UC-04.3.1` | Xem danh sách và chi tiết lớp đang giảng dạy | 04. Quản lý lớp học, điểm danh và nghỉ bù | 04.3 | Gia sư | [UC_Cap2_04_03_Lop_Day_Va_Diem_Danh_Gia_Su.drawio](drawio/use_case/Cap_2_Chi_Tiet/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/UC_Cap2_04_03_Lop_Day_Va_Diem_Danh_Gia_Su.drawio) |
| 73 | `UC-04.3.2` | Sinh lịch buổi học theo tháng | 04. Quản lý lớp học, điểm danh và nghỉ bù | 04.3 | Gia sư | [UC_Cap2_04_03_Lop_Day_Va_Diem_Danh_Gia_Su.drawio](drawio/use_case/Cap_2_Chi_Tiet/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/UC_Cap2_04_03_Lop_Day_Va_Diem_Danh_Gia_Su.drawio) |
| 74 | `UC-04.3.3` | Điểm danh và ghi nhật ký buổi học | 04. Quản lý lớp học, điểm danh và nghỉ bù | 04.3 | Gia sư | [UC_Cap2_04_03_Lop_Day_Va_Diem_Danh_Gia_Su.drawio](drawio/use_case/Cap_2_Chi_Tiet/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/UC_Cap2_04_03_Lop_Day_Va_Diem_Danh_Gia_Su.drawio) |
| 75 | `UC-04.4.1` | Xem danh sách đơn dời lịch và báo nghỉ | 04. Quản lý lớp học, điểm danh và nghỉ bù | 04.4 | Gia sư | [UC_Cap2_04_04_Doi_Lich_Va_Bao_Nghi_Gia_Su.drawio](drawio/use_case/Cap_2_Chi_Tiet/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/UC_Cap2_04_04_Doi_Lich_Va_Bao_Nghi_Gia_Su.drawio) |
| 76 | `UC-04.4.2` | Gửi đơn báo nghỉ dạy | 04. Quản lý lớp học, điểm danh và nghỉ bù | 04.4 | Gia sư | [UC_Cap2_04_04_Doi_Lich_Va_Bao_Nghi_Gia_Su.drawio](drawio/use_case/Cap_2_Chi_Tiet/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/UC_Cap2_04_04_Doi_Lich_Va_Bao_Nghi_Gia_Su.drawio) |
| 77 | `UC-04.4.3` | Phê duyệt đơn báo nghỉ của học sinh | 04. Quản lý lớp học, điểm danh và nghỉ bù | 04.4 | Gia sư | [UC_Cap2_04_04_Doi_Lich_Va_Bao_Nghi_Gia_Su.drawio](drawio/use_case/Cap_2_Chi_Tiet/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/UC_Cap2_04_04_Doi_Lich_Va_Bao_Nghi_Gia_Su.drawio) |
| 78 | `UC-04.4.4` | Từ chối đơn báo nghỉ của học sinh | 04. Quản lý lớp học, điểm danh và nghỉ bù | 04.4 | Gia sư | [UC_Cap2_04_04_Doi_Lich_Va_Bao_Nghi_Gia_Su.drawio](drawio/use_case/Cap_2_Chi_Tiet/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/UC_Cap2_04_04_Doi_Lich_Va_Bao_Nghi_Gia_Su.drawio) |
| 79 | `UC-04.5.1` | Xem danh sách lớp học | 04. Quản lý lớp học, điểm danh và nghỉ bù | 04.5 | Quản trị viên | [UC_Cap2_04_05_Quan_Ly_Danh_Sach_Va_Lich_Lop_Hoc.drawio](drawio/use_case/Cap_2_Chi_Tiet/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/UC_Cap2_04_05_Quan_Ly_Danh_Sach_Va_Lich_Lop_Hoc.drawio) |
| 80 | `UC-04.5.2` | Tra cứu hồ sơ lớp học 360 độ | 04. Quản lý lớp học, điểm danh và nghỉ bù | 04.5 | Quản trị viên | [UC_Cap2_04_05_Quan_Ly_Danh_Sach_Va_Lich_Lop_Hoc.drawio](drawio/use_case/Cap_2_Chi_Tiet/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/UC_Cap2_04_05_Quan_Ly_Danh_Sach_Va_Lich_Lop_Hoc.drawio) |
| 81 | `UC-04.5.3` | Thiết lập thời khóa biểu cố định của lớp | 04. Quản lý lớp học, điểm danh và nghỉ bù | 04.5 | Quản trị viên | [UC_Cap2_04_05_Quan_Ly_Danh_Sach_Va_Lich_Lop_Hoc.drawio](drawio/use_case/Cap_2_Chi_Tiet/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/UC_Cap2_04_05_Quan_Ly_Danh_Sach_Va_Lich_Lop_Hoc.drawio) |
| 82 | `UC-04.5.4` | Sinh lịch buổi học theo tháng | 04. Quản lý lớp học, điểm danh và nghỉ bù | 04.5 | Quản trị viên | [UC_Cap2_04_05_Quan_Ly_Danh_Sach_Va_Lich_Lop_Hoc.drawio](drawio/use_case/Cap_2_Chi_Tiet/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/UC_Cap2_04_05_Quan_Ly_Danh_Sach_Va_Lich_Lop_Hoc.drawio) |
| 83 | `UC-04.5.5` | Kích hoạt tự động xác nhận buổi quá 48 giờ | 04. Quản lý lớp học, điểm danh và nghỉ bù | 04.5 | Quản trị viên | [UC_Cap2_04_05_Quan_Ly_Danh_Sach_Va_Lich_Lop_Hoc.drawio](drawio/use_case/Cap_2_Chi_Tiet/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/UC_Cap2_04_05_Quan_Ly_Danh_Sach_Va_Lich_Lop_Hoc.drawio) |
| 84 | `UC-05.1.1` | Xem danh sách đánh giá đã gửi | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | 05.1 | Phụ huynh | [UC_Cap2_05_01_Danh_Gia_Va_Yeu_Cau_Doi_Huy_Lop.drawio](drawio/use_case/Cap_2_Chi_Tiet/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/UC_Cap2_05_01_Danh_Gia_Va_Yeu_Cau_Doi_Huy_Lop.drawio) |
| 85 | `UC-05.1.2` | Gửi hoặc cập nhật đánh giá chất lượng gia sư | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | 05.1 | Phụ huynh | [UC_Cap2_05_01_Danh_Gia_Va_Yeu_Cau_Doi_Huy_Lop.drawio](drawio/use_case/Cap_2_Chi_Tiet/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/UC_Cap2_05_01_Danh_Gia_Va_Yeu_Cau_Doi_Huy_Lop.drawio) |
| 86 | `UC-05.1.3` | Gửi yêu cầu đổi gia sư hoặc hủy lớp | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | 05.1 | Phụ huynh | [UC_Cap2_05_01_Danh_Gia_Va_Yeu_Cau_Doi_Huy_Lop.drawio](drawio/use_case/Cap_2_Chi_Tiet/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/UC_Cap2_05_01_Danh_Gia_Va_Yeu_Cau_Doi_Huy_Lop.drawio) |
| 87 | `UC-05.1.4` | Theo dõi trạng thái xử lý đổi gia sư, hủy lớp | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | 05.1 | Phụ huynh | [UC_Cap2_05_01_Danh_Gia_Va_Yeu_Cau_Doi_Huy_Lop.drawio](drawio/use_case/Cap_2_Chi_Tiet/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/UC_Cap2_05_01_Danh_Gia_Va_Yeu_Cau_Doi_Huy_Lop.drawio) |
| 88 | `UC-05.2.1` | Xem danh sách đánh giá từ phụ huynh | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | 05.2 | Gia sư | [UC_Cap2_05_02_Phan_Hoi_Doi_Huy_Lop_Va_Xem_Danh_Gia.drawio](drawio/use_case/Cap_2_Chi_Tiet/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/UC_Cap2_05_02_Phan_Hoi_Doi_Huy_Lop_Va_Xem_Danh_Gia.drawio) |
| 89 | `UC-05.2.2` | Xem yêu cầu đổi gia sư hoặc hủy lớp liên quan | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | 05.2 | Gia sư | [UC_Cap2_05_02_Phan_Hoi_Doi_Huy_Lop_Va_Xem_Danh_Gia.drawio](drawio/use_case/Cap_2_Chi_Tiet/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/UC_Cap2_05_02_Phan_Hoi_Doi_Huy_Lop_Va_Xem_Danh_Gia.drawio) |
| 90 | `UC-05.2.3` | Đồng ý yêu cầu đổi gia sư hoặc hủy lớp | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | 05.2 | Gia sư | [UC_Cap2_05_02_Phan_Hoi_Doi_Huy_Lop_Va_Xem_Danh_Gia.drawio](drawio/use_case/Cap_2_Chi_Tiet/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/UC_Cap2_05_02_Phan_Hoi_Doi_Huy_Lop_Va_Xem_Danh_Gia.drawio) |
| 91 | `UC-05.2.4` | Phản đối yêu cầu đổi gia sư hoặc hủy lớp | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | 05.2 | Gia sư | [UC_Cap2_05_02_Phan_Hoi_Doi_Huy_Lop_Va_Xem_Danh_Gia.drawio](drawio/use_case/Cap_2_Chi_Tiet/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/UC_Cap2_05_02_Phan_Hoi_Doi_Huy_Lop_Va_Xem_Danh_Gia.drawio) |
| 92 | `UC-05.3.1` | Xem danh sách yêu cầu đổi gia sư và hủy lớp | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | 05.3 | Quản trị viên | [UC_Cap2_05_03_Xu_Ly_Doi_Gia_Su_Va_Dong_Lop.drawio](drawio/use_case/Cap_2_Chi_Tiet/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/UC_Cap2_05_03_Xu_Ly_Doi_Gia_Su_Va_Dong_Lop.drawio) |
| 93 | `UC-05.3.2` | Xem đối soát buổi học và phản hồi gia sư | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | 05.3 | Quản trị viên | [UC_Cap2_05_03_Xu_Ly_Doi_Gia_Su_Va_Dong_Lop.drawio](drawio/use_case/Cap_2_Chi_Tiet/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/UC_Cap2_05_03_Xu_Ly_Doi_Gia_Su_Va_Dong_Lop.drawio) |
| 94 | `UC-05.3.3` | Duyệt đổi gia sư mới | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | 05.3 | Quản trị viên | [UC_Cap2_05_03_Xu_Ly_Doi_Gia_Su_Va_Dong_Lop.drawio](drawio/use_case/Cap_2_Chi_Tiet/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/UC_Cap2_05_03_Xu_Ly_Doi_Gia_Su_Va_Dong_Lop.drawio) |
| 95 | `UC-05.3.4` | Đóng kết thúc lớp học (CLOSED) | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | 05.3 | Quản trị viên | [UC_Cap2_05_03_Xu_Ly_Doi_Gia_Su_Va_Dong_Lop.drawio](drawio/use_case/Cap_2_Chi_Tiet/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/UC_Cap2_05_03_Xu_Ly_Doi_Gia_Su_Va_Dong_Lop.drawio) |
| 96 | `UC-05.3.5` | Hòa giải giữ lớp tiếp tục hoạt động | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | 05.3 | Quản trị viên | [UC_Cap2_05_03_Xu_Ly_Doi_Gia_Su_Va_Dong_Lop.drawio](drawio/use_case/Cap_2_Chi_Tiet/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/UC_Cap2_05_03_Xu_Ly_Doi_Gia_Su_Va_Dong_Lop.drawio) |
| 97 | `UC-05.4.1` | Xem danh sách đánh giá chất lượng | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | 05.4 | Quản trị viên | [UC_Cap2_05_04_Kiem_Duyet_Danh_Gia_Phu_Huynh.drawio](drawio/use_case/Cap_2_Chi_Tiet/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/UC_Cap2_05_04_Kiem_Duyet_Danh_Gia_Phu_Huynh.drawio) |
| 98 | `UC-05.4.2` | Ẩn hoặc hiện đánh giá | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | 05.4 | Quản trị viên | [UC_Cap2_05_04_Kiem_Duyet_Danh_Gia_Phu_Huynh.drawio](drawio/use_case/Cap_2_Chi_Tiet/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/UC_Cap2_05_04_Kiem_Duyet_Danh_Gia_Phu_Huynh.drawio) |
| 99 | `UC-05.4.3` | Ghim hoặc bỏ ghim đánh giá lên trang chủ | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | 05.4 | Quản trị viên | [UC_Cap2_05_04_Kiem_Duyet_Danh_Gia_Phu_Huynh.drawio](drawio/use_case/Cap_2_Chi_Tiet/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/UC_Cap2_05_04_Kiem_Duyet_Danh_Gia_Phu_Huynh.drawio) |
| 100 | `UC-05.4.4` | Gửi phản hồi đánh giá phụ huynh | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | 05.4 | Quản trị viên | [UC_Cap2_05_04_Kiem_Duyet_Danh_Gia_Phu_Huynh.drawio](drawio/use_case/Cap_2_Chi_Tiet/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/UC_Cap2_05_04_Kiem_Duyet_Danh_Gia_Phu_Huynh.drawio) |
| 101 | `UC-05.5.1` | Xem danh sách buổi học đang khiếu nại | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | 05.5 | Quản trị viên | [UC_Cap2_05_05_Giai_Quyet_Khieu_Nai_Ca_Day.drawio](drawio/use_case/Cap_2_Chi_Tiet/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/UC_Cap2_05_05_Giai_Quyet_Khieu_Nai_Ca_Day.drawio) |
| 102 | `UC-05.5.2` | Xem chi tiết lý do và nhật ký buổi học | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | 05.5 | Quản trị viên | [UC_Cap2_05_05_Giai_Quyet_Khieu_Nai_Ca_Day.drawio](drawio/use_case/Cap_2_Chi_Tiet/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/UC_Cap2_05_05_Giai_Quyet_Khieu_Nai_Ca_Day.drawio) |
| 103 | `UC-05.5.3` | Phân xử công nhận buổi học hợp lệ | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | 05.5 | Quản trị viên | [UC_Cap2_05_05_Giai_Quyet_Khieu_Nai_Ca_Day.drawio](drawio/use_case/Cap_2_Chi_Tiet/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/UC_Cap2_05_05_Giai_Quyet_Khieu_Nai_Ca_Day.drawio) |
| 104 | `UC-05.5.4` | Phân xử hủy buổi học do lỗi gia sư | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | 05.5 | Quản trị viên | [UC_Cap2_05_05_Giai_Quyet_Khieu_Nai_Ca_Day.drawio](drawio/use_case/Cap_2_Chi_Tiet/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/UC_Cap2_05_05_Giai_Quyet_Khieu_Nai_Ca_Day.drawio) |
| 105 | `UC-06.0.1` | Xem bảng đối soát học phí tháng | 06. Quản lý tài chính, ký quỹ và hoàn cọc | 06.0 | Phụ huynh | [06_UC_Cap1_Tai_Chinh_Ky_Quy_Va_Hoan_Coc.drawio](drawio/use_case/Cap_1_Phan_He/06_UC_Cap1_Tai_Chinh_Ky_Quy_Va_Hoan_Coc.drawio) |
| 106 | `UC-06.1.1` | Theo dõi trạng thái tiền cọc và lịch sử giao dịch | 06. Quản lý tài chính, ký quỹ và hoàn cọc | 06.1 | Gia sư | [UC_Cap2_06_01_Tien_Coc_Hoan_Coc_Va_Thu_Nhap_Gia_Su.drawio](drawio/use_case/Cap_2_Chi_Tiet/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/UC_Cap2_06_01_Tien_Coc_Hoan_Coc_Va_Thu_Nhap_Gia_Su.drawio) |
| 107 | `UC-06.1.2` | Xem danh sách và biên lai phiếu hoàn cọc | 06. Quản lý tài chính, ký quỹ và hoàn cọc | 06.1 | Gia sư | [UC_Cap2_06_01_Tien_Coc_Hoan_Coc_Va_Thu_Nhap_Gia_Su.drawio](drawio/use_case/Cap_2_Chi_Tiet/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/UC_Cap2_06_01_Tien_Coc_Hoan_Coc_Va_Thu_Nhap_Gia_Su.drawio) |
| 108 | `UC-06.1.3` | Xác nhận đã nhận tiền hoàn cọc | 06. Quản lý tài chính, ký quỹ và hoàn cọc | 06.1 | Gia sư | [UC_Cap2_06_01_Tien_Coc_Hoan_Coc_Va_Thu_Nhap_Gia_Su.drawio](drawio/use_case/Cap_2_Chi_Tiet/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/UC_Cap2_06_01_Tien_Coc_Hoan_Coc_Va_Thu_Nhap_Gia_Su.drawio) |
| 109 | `UC-06.1.4` | Xem bảng đối soát thu nhập tháng | 06. Quản lý tài chính, ký quỹ và hoàn cọc | 06.1 | Gia sư | [UC_Cap2_06_01_Tien_Coc_Hoan_Coc_Va_Thu_Nhap_Gia_Su.drawio](drawio/use_case/Cap_2_Chi_Tiet/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/UC_Cap2_06_01_Tien_Coc_Hoan_Coc_Va_Thu_Nhap_Gia_Su.drawio) |
| 110 | `UC-06.2.1` | Xem báo cáo tổng hợp doanh thu ký quỹ | 06. Quản lý tài chính, ký quỹ và hoàn cọc | 06.2 | Quản trị viên | [UC_Cap2_06_02_Bao_Cao_Ky_Quy_Va_Tai_Khoan_Nhan_Coc.drawio](drawio/use_case/Cap_2_Chi_Tiet/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/UC_Cap2_06_02_Bao_Cao_Ky_Quy_Va_Tai_Khoan_Nhan_Coc.drawio) |
| 111 | `UC-06.2.2` | Tra cứu sổ chi tiết giao dịch ký quỹ | 06. Quản lý tài chính, ký quỹ và hoàn cọc | 06.2 | Quản trị viên | [UC_Cap2_06_02_Bao_Cao_Ky_Quy_Va_Tai_Khoan_Nhan_Coc.drawio](drawio/use_case/Cap_2_Chi_Tiet/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/UC_Cap2_06_02_Bao_Cao_Ky_Quy_Va_Tai_Khoan_Nhan_Coc.drawio) |
| 112 | `UC-06.2.3` | Xem bảng đối soát học phí tháng theo lớp | 06. Quản lý tài chính, ký quỹ và hoàn cọc | 06.2 | Quản trị viên | [UC_Cap2_06_02_Bao_Cao_Ky_Quy_Va_Tai_Khoan_Nhan_Coc.drawio](drawio/use_case/Cap_2_Chi_Tiet/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/UC_Cap2_06_02_Bao_Cao_Ky_Quy_Va_Tai_Khoan_Nhan_Coc.drawio) |
| 113 | `UC-06.2.4` | Cấu hình tài khoản ngân hàng nhận cọc | 06. Quản lý tài chính, ký quỹ và hoàn cọc | 06.2 | Quản trị viên | [UC_Cap2_06_02_Bao_Cao_Ky_Quy_Va_Tai_Khoan_Nhan_Coc.drawio](drawio/use_case/Cap_2_Chi_Tiet/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/UC_Cap2_06_02_Bao_Cao_Ky_Quy_Va_Tai_Khoan_Nhan_Coc.drawio) |
| 114 | `UC-06.3.1` | Xem danh sách và chi tiết phiếu hoàn cọc | 06. Quản lý tài chính, ký quỹ và hoàn cọc | 06.3 | Quản trị viên | [UC_Cap2_06_03_Quan_Ly_Va_Doi_Soat_Phieu_Hoan_Coc.drawio](drawio/use_case/Cap_2_Chi_Tiet/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/UC_Cap2_06_03_Quan_Ly_Va_Doi_Soat_Phieu_Hoan_Coc.drawio) |
| 115 | `UC-06.3.2` | Xác nhận chuyển khoản hoàn cọc | 06. Quản lý tài chính, ký quỹ và hoàn cọc | 06.3 | Quản trị viên | [UC_Cap2_06_03_Quan_Ly_Va_Doi_Soat_Phieu_Hoan_Coc.drawio](drawio/use_case/Cap_2_Chi_Tiet/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/UC_Cap2_06_03_Quan_Ly_Va_Doi_Soat_Phieu_Hoan_Coc.drawio) |
| 116 | `UC-06.3.3` | Giải quyết khiếu nại hoàn cọc | 06. Quản lý tài chính, ký quỹ và hoàn cọc | 06.3 | Quản trị viên | [UC_Cap2_06_03_Quan_Ly_Va_Doi_Soat_Phieu_Hoan_Coc.drawio](drawio/use_case/Cap_2_Chi_Tiet/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/UC_Cap2_06_03_Quan_Ly_Va_Doi_Soat_Phieu_Hoan_Coc.drawio) |
| 117 | `UC-06.3.4` | Kích hoạt tự động hoàn tất phiếu quá 72 giờ | 06. Quản lý tài chính, ký quỹ và hoàn cọc | 06.3 | Quản trị viên | [UC_Cap2_06_03_Quan_Ly_Va_Doi_Soat_Phieu_Hoan_Coc.drawio](drawio/use_case/Cap_2_Chi_Tiet/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/UC_Cap2_06_03_Quan_Ly_Va_Doi_Soat_Phieu_Hoan_Coc.drawio) |
| 118 | `UC-07.1.1` | Xem chỉ số KPI điều hành tổng quan | 07. Quản lý điều hành và nhật ký hệ thống | 07.1 | Quản trị viên | [UC_Cap2_07_01_Tong_Quan_Dieu_Hanh_Va_Suc_Khoe_Lop.drawio](drawio/use_case/Cap_2_Chi_Tiet/07_Dieu_Hanh_Va_Nhat_Ky/UC_Cap2_07_01_Tong_Quan_Dieu_Hanh_Va_Suc_Khoe_Lop.drawio) |
| 119 | `UC-07.1.2` | Xem biểu đồ xu hướng và phễu ghép lớp | 07. Quản lý điều hành và nhật ký hệ thống | 07.1 | Quản trị viên | [UC_Cap2_07_01_Tong_Quan_Dieu_Hanh_Va_Suc_Khoe_Lop.drawio](drawio/use_case/Cap_2_Chi_Tiet/07_Dieu_Hanh_Va_Nhat_Ky/UC_Cap2_07_01_Tong_Quan_Dieu_Hanh_Va_Suc_Khoe_Lop.drawio) |
| 120 | `UC-07.1.3` | Giám sát cảnh báo sức khỏe lớp học | 07. Quản lý điều hành và nhật ký hệ thống | 07.1 | Quản trị viên | [UC_Cap2_07_01_Tong_Quan_Dieu_Hanh_Va_Suc_Khoe_Lop.drawio](drawio/use_case/Cap_2_Chi_Tiet/07_Dieu_Hanh_Va_Nhat_Ky/UC_Cap2_07_01_Tong_Quan_Dieu_Hanh_Va_Suc_Khoe_Lop.drawio) |
| 121 | `UC-07.2.1` | Xem danh sách nhật ký kiểm toán nghiệp vụ | 07. Quản lý điều hành và nhật ký hệ thống | 07.2 | Quản trị viên | [UC_Cap2_07_02_Tra_Cuu_Nhat_Ky_He_Thong.drawio](drawio/use_case/Cap_2_Chi_Tiet/07_Dieu_Hanh_Va_Nhat_Ky/UC_Cap2_07_02_Tra_Cuu_Nhat_Ky_He_Thong.drawio) |
| 122 | `UC-07.2.2` | Xem chi tiết đối chiếu giá trị trước và sau | 07. Quản lý điều hành và nhật ký hệ thống | 07.2 | Quản trị viên | [UC_Cap2_07_02_Tra_Cuu_Nhat_Ky_He_Thong.drawio](drawio/use_case/Cap_2_Chi_Tiet/07_Dieu_Hanh_Va_Nhat_Ky/UC_Cap2_07_02_Tra_Cuu_Nhat_Ky_He_Thong.drawio) |
