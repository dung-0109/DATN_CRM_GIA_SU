# 📖 ĐẶC TẢ NGHIỆP VỤ HỆ THỐNG CRM GIA SƯ (MASTER BRS)

> **Căn cứ tài liệu:** `UC_CRM_Gia_Su_Phan_ra_va_Dien_giai-1.docx` (Bản Use Case chốt)  
> **Phiên bản:** 2.0 (Chuẩn hóa toàn diện 3 Cổng tương tác & Quy tắc Cọc)  
> **Tác nhân tham gia:** **Client** (Phụ huynh), **Tutor** (Gia sư), **Admin** (Quản trị viên trung tâm)

---

## 📑 MỤC LỤC

1. [PHẦN 1: TỔNG QUAN HỆ THỐNG & LUỒNG CỐT LÕI](#phần-1-tổng-quan-hệ-thống--luồng-cốt-lõi)
2. [PHẦN 2: CHỨC NĂNG DÙNG CHUNG (COMMON MODULES)](#phần-2-chức-năng-dùng-chung-common-modules)
3. [PHẦN 3: CỔNG CLIENT - PHỤ HUYNH](#phần-3-cổng-client---phụ-huynh)
4. [PHẦN 4: CỔNG TUTOR - GIA SƯ](#phần-4-cổng-tutor---gia-sư)
5. [PHẦN 5: CỔNG ADMIN - QUẢN TRỊ VIÊN](#phần-5-cổng-admin---quản-trị-viên)
6. [PHẦN 6: QUY TẮC NGHIỆP VỤ VỀ CỌC & LUỒNG HOÀN TIỀN](#phần-6-quy-tắc-nghiệp-vụ-về-cọc--luồng-hoàn-tiền)
7. [PHẦN 7: BẢNG TRẠNG THÁI VÀ MÔ HÌNH DỮ LIỆU](#phần-7-bảng-trạng-thái-và-mô-hình-dữ-liệu)

---

## PHẦN 1: TỔNG QUAN HỆ THỐNG & LUỒNG CỐT LÕI

### 1.1. Mô hình kết nối và vai trò tác nhân
Hệ thống kết nối **Client** (phụ huynh học sinh) với **Tutor** (gia sư), do **Admin** (trung tâm) làm đầu mối thẩm định và điều phối:
- **Client (Phụ huynh):** Đăng ký/đăng nhập, tạo hồ sơ con, gửi yêu cầu tìm gia sư, duyệt gia sư do Admin ghép, đề xuất lịch dạy thử, đánh giá kết quả dạy thử, chốt lịch học chính thức, theo dõi lớp học, lịch dạy, nhật ký học tập, đánh giá và gửi khiếu nại.
- **Tutor (Gia sư):** Đăng ký/đăng nhập, hoàn thiện hồ sơ năng lực (trình độ, môn dạy, giấy tờ xác thực) gửi Admin duyệt, nhận yêu cầu được trung tâm đề xuất, nộp tiền cọc cam kết để mở khóa thông tin liên hệ phụ huynh, thống nhất lịch dạy thử, thực hiện dạy thử, xác nhận hoàn thành và đánh giá dạy thử, xác nhận lịch học chính thức, quản lý lịch dạy, điểm danh, ghi nhật ký buổi học, báo nghỉ/đổi lịch, theo dõi trạng thái tiền cọc, xác nhận đã nhận hoàn cọc hoặc gửi khiếu nại chưa nhận tiền.
- **Admin (Trung tâm điều phối):** Quản lý tài khoản người dùng (khóa/mở khóa có lý do bắt buộc), duyệt hồ sơ năng lực gia sư, xem danh sách yêu cầu của phụ huynh, tìm kiếm và gợi ý gia sư phù hợp, gán/đề xuất gia sư cho yêu cầu, theo dõi tiến trình (duyệt, nộp cọc, dạy thử), xét kết quả dạy thử (xem đánh giá hai bên, xác định có lỗi gia sư hay không), điều phối ghép lại gia sư khác nếu phụ huynh từ chối hoặc thử không đạt, xét hoàn/giữ cọc, tạo và quản lý phiếu hoàn cọc, xác nhận đã chuyển tiền hoàn kèm mã giao dịch/biên lai, xử lý khiếu nại chưa nhận tiền hoàn, tra cứu lớp học (kho dữ liệu), quản lý đánh giá & khiếu nại, quản lý báo cáo thống kê & doanh thu từ tiền cọc.

### 1.2. Bản chất khoản tiền cọc (Commitment Deposit)
- **Tiền cọc** là phí trung tâm thu khi gia sư nhận lớp nhằm bảo đảm cam kết giảng dạy nghiêm túc và trách nhiệm của gia sư.
- Mức cọc được tính căn cứ theo **số buổi/tuần** mà phụ huynh yêu cầu:
  $$\text{Tiền cọc} = \text{Số buổi/tuần} \times 250,000 \text{ VNĐ}$$
  *(Ví dụ: 2 buổi/tuần = 500,000 đ; 3 buổi/tuần = 750,000 đ).*
- Mỗi gia sư mới khi được ghép vào yêu cầu đều nộp cọc riêng.
- Gia sư chỉ xem được thông tin liên hệ của phụ huynh (Số điện thoại, địa chỉ nhà chi tiết) **sau khi đã nộp cọc thành công**.

### 1.3. Luồng cốt lõi xuyên suốt
```mermaid
sequenceDiagram
    autonumber
    actor PH as Phụ huynh (Client)
    actor AD as Quản trị viên (Admin)
    actor GS as Gia sư (Tutor)

    Note over PH, AD: 1. Tạo yêu cầu & Ghép gia sư
    PH->>AD: Gửi yêu cầu tìm gia sư (Môn, Lịch, Số buổi/tuần)
    AD->>AD: Tìm / Gợi ý gia sư phù hợp
    AD->>PH: Gán / Đề xuất gia sư cho yêu cầu
    
    alt Phụ huynh từ chối gia sư
        PH->>AD: Từ chối gia sư được đề xuất
        AD->>AD: Ghép gia sư khác cho phụ huynh
    else Phụ huynh đồng ý gia sư
        PH->>AD: Duyệt đồng ý gia sư
        AD->>GS: Bắn thông báo mời nhận lớp kèm mức cọc
        
        alt Gia sư từ chối nhận lớp
            GS->>AD: Từ chối nhận lớp
            AD->>AD: Ghép gia sư khác cho phụ huynh
        else Gia sư nhận lớp & Nộp cọc
            GS->>AD: Nhận lớp & Nộp tiền cọc (Quét VietQR)
            AD->>GS: Mở khóa thông tin liên hệ Phụ huynh (SĐT, Địa chỉ)
            
            Note over PH, GS: 2. Chốt lịch dạy thử & Dạy thử
            PH->>GS: Đề xuất lịch dạy thử
            GS->>PH: Phản hồi lịch dạy thử (Đồng ý hoặc Đề xuất lại)
            Note over PH, GS: Gia sư đến dạy thử thực tế tại nhà / online
            GS->>AD: Xác nhận hoàn thành buổi dạy thử & Gửi đánh giá
            PH->>AD: Gửi đánh giá buổi dạy thử
            
            Note over PH, AD: 3. Đánh giá & Xử lý sau dạy thử
            alt Buổi dạy thử ĐẠT
                PH->>AD: Đánh giá ĐẠT & Chốt lịch chính thức
                opt Phụ huynh giảm số buổi/tuần (VD: 2 buổi -> 1 buổi)
                    AD->>AD: Tự động tính hoàn chênh lệch (250k) & Sinh phiếu hoàn cọc
                    AD->>GS: Chuyển khoản hoàn cọc chênh lệch (nhập mã GD & biên lai)
                end
                opt Phụ huynh giữ nguyên số buổi/tuần
                    AD->>AD: Giữ nguyên cọc -> Chuyển thành doanh thu phí dịch vụ trung tâm
                end
                GS->>AD: Xác nhận lịch học chính thức
                AD->>AD: Tạo LỚP HỌC CHÍNH THỨC (Status: TEACHING)
            else Buổi dạy thử KHÔNG ĐẠT
                PH->>AD: Đánh giá KHÔNG ĐẠT (Yêu cầu đổi gia sư)
                AD->>AD: Xét kết quả dạy thử (Đọc đánh giá 2 bên)
                alt Không do lỗi gia sư (Học sinh bận/không hợp tính cách)
                    AD->>AD: Xét duyệt HOÀN CỌC ĐỦ 100% -> Sinh phiếu hoàn cọc
                    AD->>GS: Chuyển khoản hoàn cọc & Nhập biên lai
                    GS->>AD: Xác nhận đã nhận tiền (hoặc báo khiếu nại)
                else Do lỗi gia sư (Trễ giờ, thiếu chuyên môn, tác phong kém)
                    AD->>AD: Xét duyệt KHÔNG HOÀN CỌC (Trung tâm giữ cọc)
                end
                AD->>AD: Ghép lại gia sư mới cho Phụ huynh (Gia sư mới nộp cọc riêng)
            end
        end
    end
```

---

## PHẦN 2: CHỨC NĂNG DÙNG CHUNG (COMMON MODULES)

### 2.1. Đăng ký tài khoản (Register)
- **Tác nhân:** Client, Tutor.
- **Biểu mẫu đăng ký:**
  + Họ và tên, Số điện thoại, Email, Mật khẩu, Xác nhận mật khẩu, Vai trò đăng ký (`PARENT` hoặc `TUTOR`).
- **Quan hệ `include`: Xác thực Email/OTP:**
  + Sau khi gửi form đăng ký, hệ thống gửi mã OTP xác thực (6 chữ số) đến Số điện thoại/Email.
  + Người dùng nhập đúng mã OTP trong vòng 5 phút để kích hoạt tài khoản (`isActive = true`).

### 2.2. Đăng nhập hệ thống (Login)
- **Tác nhân:** Cả 3 tác nhân (Admin, Client, Tutor).
- **Quy trình:**
  + Đăng nhập bằng Số điện thoại (hoặc Email) và Mật khẩu.
  + Hệ thống kiểm tra: Tài khoản có bị khóa không (`isActive = false` thì báo lỗi kèm lý do khóa do Admin nhập).
  + Trả về JWT Token và thông tin Profile tương ứng với quyền hạn (`UserRole`).
- **Quan hệ `extend`: Quên mật khẩu / Đặt lại mật khẩu:**
  + Người dùng bấm "Quên mật khẩu", nhập Số điện thoại đã đăng ký.
  + Nhận mã OTP xác thực để nhập mật khẩu mới.
- **Đổi mật khẩu:**
  + Người dùng đã đăng nhập có thể nhập Mật khẩu hiện tại và Mật khẩu mới để thay đổi.
- **Đăng xuất:**
  + Thu hồi phiên, xóa Token và làm sạch thông tin phiên lưu trữ trên trình duyệt.

---

## PHẦN 3: CỔNG CLIENT - PHỤ HUYNH

### 3.1. UC: Quản lý hồ sơ con
- **Mục tiêu:** Lưu trữ thông tin học tập của các con trong gia đình để làm dữ liệu nền khi đăng ký tìm gia sư.
- **Xem danh sách hồ sơ con:** Hiển thị thẻ thông tin từng người con (Họ tên, khối lớp, trường học, học lực, đặc điểm tính cách).
- **Thêm hồ sơ con:** Biểu mẫu gồm Họ tên, giới tính, ngày sinh, khối lớp (Lớp 1 - Lớp 12, Luyện thi), trường đang học, lực học hiện tại (Yếu, Trung bình, Khá, Giỏi), mục tiêu học tập, ghi chú tính cách/phương pháp tiếp thu.
- **Cập nhật hồ sơ con:** Sửa đổi thông tin lớp, học lực, mục tiêu khi có thay đổi.
- **Xóa hồ sơ con:** Xóa hồ sơ (chỉ cho phép xóa mềm khi học sinh chưa có lớp đang học).

### 3.2. UC: Quản lý yêu cầu tìm gia sư
- **Tạo yêu cầu tìm gia sư:**
  + Chọn học sinh từ danh sách hồ sơ con.
  + Chọn môn học (Toán, Tiếng Việt/Ngữ Văn, Tiếng Anh, Vật Lý, Hóa Học, Sinh Học, Tin Học, Rèn chữ...).
  + Chọn hình thức học: Trực tiếp tại nhà (Offline) hoặc Học trực tuyến (Online).
  + Chọn lịch học mong muốn (Các buổi trong tuần, ca học sáng/chiều/tối).
  + **Chọn số buổi/tuần:** (1 buổi, 2 buổi, 3 buổi, 4 buổi, 5 buổi/tuần). Đây là **căn cứ tính cọc** cho gia sư.
  + Ngân sách dự kiến/buổi (ví dụ 150k, 200k, 250k, 300k, 500k).
  + Yêu cầu về gia sư (Giới tính ưu tiên: Nam/Nữ/Tùy chọn; Đối tượng: Sinh viên / Giáo viên; Yêu cầu cụ thể khác).
- **Xem danh sách / chi tiết / trạng thái yêu cầu:**
  + Theo dõi từng yêu cầu với chuỗi trạng thái trực quan:
    * `NEW`: Yêu cầu mới gửi, chờ trung tâm xử lý.
    * `PROPOSED`: Admin đã đề xuất gia sư, chờ Phụ huynh xem duyệt.
    * `AWAITING_DEPOSIT`: Phụ huynh đã duyệt, chờ gia sư nộp cọc.
    * `TRIAL_SCHEDULING`: Gia sư đã cọc, hai bên đang thống nhất lịch dạy thử.
    * `TRIAL_ONGOING`: Đã chốt lịch thử, đang trong giai đoạn dạy thử.
    * `TRIAL_EVALUATING`: Đã dạy thử xong, chờ Phụ huynh đánh giá kết quả.
    * `OFFICIAL_CLASS`: Dạy thử đạt, đã chuyển thành Lớp học chính thức.
    * `CANCELLED`: Yêu cầu đã hủy.
- **Chỉnh sửa yêu cầu:** Phụ huynh có thể sửa môn, lịch, ngân sách khi yêu cầu còn ở trạng thái `NEW` (chưa ghép gia sư).
- **Hủy yêu cầu:** Hủy yêu cầu khi gia đình không còn nhu cầu tìm gia sư.
- **Duyệt gia sư được ghép:**
  + Xem Profile trích ngang của gia sư do Admin đề xuất: Họ tên, trình độ, trường tốt nghiệp/đang học, kinh nghiệm, chứng chỉ, đánh giá sao.
  + **Hành động 1 - Đồng ý:** Chuyển trạng thái yêu cầu sang chờ gia sư nộp cọc.
  + **Hành động 2 - Từ chối:** Nhập lý do không phù hợp $\rightarrow$ Thông báo cho Admin để Admin tìm kiếm đề xuất gia sư khác.
- **Đề xuất lịch dạy thử:**
  + Sau khi gia sư nộp cọc thành công, Phụ huynh chọn ngày và giờ dự kiến cho buổi dạy thử đầu tiên.
  + Gửi đề xuất sang cho Gia sư phản hồi.
- **Đánh giá buổi dạy thử:**
  + Sau khi gia sư xác nhận hoàn thành buổi thử, Phụ huynh vào đánh giá:
    * **Trường hợp 1 - ĐẠT:** Bấm "Đạt yêu cầu". Hệ thống mở bước Chốt lịch học chính thức.
    * **Trường hợp 2 - KHÔNG ĐẠT:** Bấm "Không đạt" và nhập lý do/nhận xét (Gia sư dạy không đúng kiến thức, trễ giờ, phương pháp không hợp...). Yêu cầu được chuyển về Admin để xét kết quả và đổi gia sư khác.
- **Chốt lịch học chính thức:**
  + Sau khi đánh giá Đạt, Phụ huynh xác nhận thời khóa biểu học chính thức.
  + **Tùy chọn thay đổi số buổi/tuần:**
    * Giữ nguyên số buổi: Lớp chính thức hoạt động theo thỏa thuận ban đầu.
    * Giảm số buổi/tuần (ví dụ từ 2 buổi xuống 1 buổi/tuần): Hệ thống tự động ghi nhận số tiền cọc chênh lệch cần hoàn lại cho gia sư và tự động tạo Phiếu hoàn cọc.

### 3.3. UC: Theo dõi lớp học chính thức
- **Xem danh sách / chi tiết lớp:** Chỉ hiển thị các lớp đã hoàn tất dạy thử và chuyển thành chính thức (`ClassStatus = TEACHING`).
- **Xem thông tin chi tiết lớp:** Gia sư phụ trách, học sinh, số buổi đã học, thời khóa biểu hàng tuần, thông tin liên hệ gia sư.
- **Xem lịch học và nhật ký buổi học:**
  + Xem từng buổi học đã diễn ra: Ngày giờ, trạng thái điểm danh (`ATTENDED`).
  + Đọc nhật ký buổi học do gia sư ghi lại: Nội dung đã dạy, mức độ tiếp thu của con, bài tập về nhà.
- **Gửi đánh giá lớp / gia sư (`extend`):** Đánh giá số sao (1-5 sao) và nhận xét về gia sư định kỳ sau các buổi học chính thức.
- **Gửi khiếu nại (`extend`):** Gửi khiếu nại lên trung tâm nếu gia sư nghỉ không báo trước hoặc vi phạm nội quy.

---

## PHẦN 4: CỔNG TUTOR - GIA SƯ

### 4.1. UC: Quản lý hồ sơ năng lực
- **Cập nhật thông tin cá nhân:** Họ tên, ngày sinh, giới tính, số điện thoại, email, địa chỉ thường trú, ảnh đại diện chân dung.
- **Khai báo trình độ, môn dạy, kinh nghiệm:**
  + Đối tượng: Giáo viên / Sinh viên / Cử nhân.
  + Đơn vị đào tạo / Trường Đại học, chuyên ngành.
  + Danh sách môn học và khối lớp có thể nhận dạy.
  + Kinh nghiệm gia sư thực tế (số năm, thành tích học sinh).
- **Tải lên giấy tờ xác thực (KYC):**
  + Ảnh chụp 2 mặt Căn cước công dân.
  + Thẻ sinh viên (đối với sinh viên) hoặc Bằng tốt nghiệp đại học / Chứng chỉ sư phạm (đối với giáo viên).
  + Các chứng chỉ ngoại ngữ (IELTS, TOEIC), giải thưởng học sinh giỏi (nếu có).
- **Gửi hồ sơ chờ duyệt:** Bấm gửi hồ sơ sau khi hoàn thiện để Admin thẩm định.
- **Xem kết quả duyệt / bổ sung hồ sơ:**
  + Xem trạng thái: Đã duyệt (`APPROVED`), Từ chối (`REJECTED`) hoặc Cần bổ sung (`NEED_UPDATE`).
  + Xem lời nhắn / lý do phản hồi từ Admin để kịp thời cập nhật lại hồ sơ nếu có sai sót.

### 4.2. UC: Quản lý nhận lớp & Dạy thử
- **Xem yêu cầu được đề xuất / thông báo nộp cọc:**
  + Nhận thông báo khi được Admin đề xuất vào một lớp và Phụ huynh đã bấm đồng ý.
  + Xem chi tiết lớp: Môn học, khối lớp, địa bàn quận/huyện, số buổi/tuần, mức học phí, yêu cầu của gia đình.
  + **Bảo mật thông tin:** Tại bước này, hệ thống **chưa hiển thị Số điện thoại và Địa chỉ nhà chi tiết** của Phụ huynh.
- **Nhận lớp:** Bấm "Đồng ý nhận lớp".
- **Nộp cọc (`include` trong Nhận lớp):**
  + Hệ thống hiển thị mã VietQR động chứa đúng số tiền cọc (tính theo số buổi/tuần) và cú pháp nội dung chuyển khoản.
  + Gia sư quét mã thanh toán nộp cọc vào tài khoản trung tâm.
- **Từ chối nhận lớp:** Nếu gia sư bận lịch hoặc không phù hợp, có thể từ chối để Admin chuyển cho ứng viên khác.
- **Xem thông tin liên hệ phụ huynh:**
  + **Ngay sau khi giao dịch nộp cọc được ghi nhận thành công**, hệ thống mở khóa hiển thị đầy đủ Số điện thoại, Tên phụ huynh và Địa chỉ nhà chính xác để hai bên kết nối.
- **Phản hồi lịch dạy thử:**
  + Nhận lịch dạy thử do Phụ huynh đề xuất.
  + Gia sư bấm "Đồng ý" hoặc bấm "Đề xuất lại" nếu bị trùng lịch bận.
- **Xác nhận hoàn thành buổi dạy thử:** Sau khi kết thúc buổi dạy thử tại nhà hoặc online, gia sư bấm nút "Xác nhận đã hoàn thành buổi dạy thử".
- **Đánh giá buổi dạy thử:**
  + Gia sư gửi nhận xét về buổi học: Tinh thần học tập của học sinh, kiến thức nền tảng, giáo trình dự kiến.
  + Nhận xét này là căn cứ khách quan để Admin đối chiếu và xét lỗi nếu phát sinh tranh chấp.
- **Xác nhận lịch học chính thức:** Khi Phụ huynh đánh giá Đạt và chốt lại lịch/số buổi, Gia sư bấm xác nhận đồng thuận thời khóa biểu để bước vào giảng dạy chính thức.

### 4.3. UC: Quản lý lịch dạy (chỉ cho lớp chính thức)
- **Xem lịch dạy:** Bảng thời khóa biểu tuần/tháng các buổi học chính thức.
- **Xác nhận / Điểm danh buổi dạy:** Sau mỗi buổi dạy, gia sư check-in hoàn thành ca học.
- **Ghi nhật ký buổi học:**
  + Nhập nội dung bài giảng vừa hoàn thành.
  + Nhận xét ý thức và mức độ tiếp thu bài của học sinh.
  + Giao bài tập về nhà.
- **Báo nghỉ / đổi lịch buổi dạy (`extend`):**
  + Nếu có việc bận đột xuất, gia sư gửi yêu cầu xin dời lịch buổi dạy trước tối thiểu 12-24h và đề xuất buổi dạy bù.

### 4.4. UC: Quản lý tiền cọc
- **Xem trạng thái và lịch sử cọc:**
  + Thống kê các khoản cọc theo từng lớp:
    * `Đã nộp`: Cọc đang được giữ trong giai đoạn nhận lớp & dạy thử.
    * `Hoàn đủ 100%`: Cọc được hoàn do dạy thử không đạt mà không có lỗi của gia sư.
    * `Hoàn một phần`: Cọc được hoàn phần chênh lệch khi phụ huynh giảm số buổi/tuần.
    * `Trung tâm giữ`: Cọc chuyển thành doanh thu trung tâm (khi lớp thành công) hoặc trung tâm giữ cọc do gia sư vi phạm lỗi.
- **Xem chi tiết lý do hoàn / không hoàn:** Minh bạch rõ ràng lý do được phê duyệt bởi Admin hoặc lý do tự động tính toán từ hệ thống.
- **Xác nhận đã nhận tiền hoàn:**
  + Khi Admin đã thực hiện lệnh chuyển tiền hoàn và đăng tải biên lai lên hệ thống, gia sư nhận thông báo.
  + Gia sư kiểm tra tài khoản ngân hàng và bấm "Xác nhận đã nhận được tiền" $\rightarrow$ Phiếu hoàn cọc chuyển sang trạng thái `COMPLETED` (Hoàn tất).
- **Báo chưa nhận tiền hoàn:**
  + Nếu sau khi Admin báo đã chuyển mà tài khoản gia sư chưa nhận được tiền, gia sư bấm "Báo chưa nhận tiền hoàn" và nhập phản ánh.
  + Hệ thống gửi cảnh báo khẩn đến Admin để tra soát lại với ngân hàng.

---

## PHẦN 5: CỔNG ADMIN - QUẢN TRỊ VIÊN

### 5.1. UC: Quản lý người dùng
- **Xem / tìm kiếm danh sách tài khoản:**
  + Quản lý toàn bộ tài khoản Client (Phụ huynh) và Tutor (Gia sư).
  + Bộ lọc đa tiêu chí: Theo vai trò (`PARENT` / `TUTOR`), trạng thái (`Đang hoạt động` / `Bị khóa`), từ khóa tìm kiếm (Họ tên, SĐT, Email).
- **Xem chi tiết tài khoản:** Xem hồ sơ người dùng, các yêu cầu/lớp học liên quan, lịch sử nộp cọc, đánh giá phản hồi.
- **Cập nhật thông tin tài khoản:** Hỗ trợ cập nhật số điện thoại, sửa email hoặc đặt lại thông tin theo yêu cầu hỗ trợ của khách hàng.
- **Khóa / mở khóa tài khoản:**
  + **Quy tắc bắt buộc:** Khi bấm "Khóa tài khoản", hệ thống yêu cầu Admin **bắt buộc phải nhập Lý do khóa** (ví dụ: Gian lận thông tin, vi phạm hợp đồng, khiếu nại nhiều lần...).
  + Lý do này sẽ hiển thị trực tiếp cho người dùng khi họ cố gắng đăng nhập.

### 5.2. UC: Quản lý duyệt hồ sơ gia sư
- **Xem danh sách hồ sơ chờ duyệt:** Bảng danh sách các gia sư ở trạng thái `PENDING_REVIEW` mới nộp hồ sơ.
- **Xem chi tiết hồ sơ:**
  + Xem toàn bộ thông tin cá nhân, trường học, chuyên môn.
  + Xem tài liệu đính kèm: Ảnh phóng to CCCD, thẻ sinh viên, bằng tốt nghiệp, chứng chỉ.
- **Ra quyết định kiểm duyệt:**
  + `Duyệt (APPROVE)`: Kích hoạt hồ sơ gia sư thành công (`status = ACTIVE`), gia sư đủ điều kiện để được ghép lớp.
  + `Từ chối (REJECT)`: Từ chối hồ sơ không đạt tiêu chuẩn kèm ghi chú lý do.
  + `Yêu cầu bổ sung (NEED_UPDATE)`: Gửi yêu cầu gia sư chụp lại ảnh giấy tờ rõ nét hoặc cập nhật thêm bằng cấp còn thiếu.

### 5.3. UC: Điều phối ghép lớp & Xử lý cọc
- **Xem danh sách yêu cầu của Client:** Bảng điều hành tổng hợp các yêu cầu tìm gia sư với đầy đủ thông tin môn, lớp, địa bàn, lịch học.
- **Tìm / gợi ý gia sư phù hợp:**
  + Bộ lọc thông minh tìm kiếm gia sư có môn dạy, khối lớp, khu vực sinh sống và lịch rảnh trùng khớp với yêu cầu của phụ huynh.
- **Gán / đề xuất gia sư cho yêu cầu:**
  + Chọn gia sư phù hợp nhất và bấm "Đề xuất cho Phụ huynh".
  + Yêu cầu chuyển sang trạng thái `PROPOSED` để phụ huynh xem xét hồ sơ gia sư.
- **Theo dõi tiến trình:**
  + Theo dõi từng bước theo thời gian thực: Phụ huynh duyệt $\rightarrow$ Gia sư nhận được thông báo $\rightarrow$ Gia sư nộp cọc $\rightarrow$ Hai bên thống nhất lịch thử $\rightarrow$ Buổi dạy thử hoàn thành $\rightarrow$ Đánh giá gửi về.
- **Xét kết quả dạy thử:**
  + Khi phụ huynh đánh giá "Không đạt", Admin truy cập màn hình đối soát:
    * Đọc nhận xét đánh giá từ phía Phụ huynh.
    * Đọc nhật ký và nhận xét từ phía Gia sư.
    * Xem xét các yếu tố khách quan và đưa ra phán quyết: Có lỗi của gia sư hay Không có lỗi của gia sư.
- **Ghép lại gia sư (`extend`):** Sau khi xử lý xong kết quả thử không đạt hoặc khi phụ huynh từ chối đề xuất ban đầu, Admin bấm "Ghép lại" để chọn gia sư khác cho phụ huynh.
- **Xét hoàn / giữ cọc:**
  + Không do lỗi gia sư $\rightarrow$ Chọn "Hoàn cọc đủ 100%".
  + Do lỗi gia sư $\rightarrow$ Chọn "Giữ cọc (Không hoàn)".
  + Thử đạt nhưng giảm số buổi $\rightarrow$ Hệ thống tự động tính số tiền hoàn chênh lệch.
- **Tạo phiếu hoàn cọc (Refund Slip):**
  + Tự động sinh phiếu hoàn tiền ở trạng thái `PENDING_TRANSFER` (Chờ chuyển khoản) chứa: Tên gia sư, STK, Ngân hàng, Số tiền cần hoàn, Lý do hoàn.
- **Xác nhận đã chuyển tiền hoàn:**
  + Admin thực hiện lệnh chuyển khoản qua Internet Banking ngoài đời thực.
  + Quay lại hệ thống bấm "Xác nhận đã chuyển tiền", nhập **Mã giao dịch ngân hàng** và **Tải ảnh biên lai chuyển tiền**.
  + Phiếu hoàn cọc chuyển sang trạng thái `TRANSFERRED` (Đã chuyển, chờ gia sư xác nhận).
- **Xử lý khiếu nại chưa nhận tiền hoàn:**
  + Nếu gia sư báo chưa nhận được tiền, hệ thống gắn cờ `DISPUTED` cho phiếu hoàn. Admin tiến hành tra soát ngân hàng, cập nhật lại biên lai hoặc liên hệ gia sư hỗ trợ.

### 5.4. UC: Tra cứu lớp học (Kho dữ liệu)
- **Xem / tìm kiếm danh sách lớp:** Tra cứu tất cả các lớp học trong hệ thống theo trạng thái (Đang dạy, Đã hoàn thành, Đã đóng), môn học, tên gia sư, tên phụ huynh.
- **Xem chi tiết lớp học:**
  + Toàn bộ thông tin hợp đồng lớp học.
  + Thông tin các bên: Phụ huynh, học sinh, gia sư phụ trách.
  + Thời khóa biểu hàng tuần và lịch sử các buổi xin dời lịch.
  + Lịch sử nhật ký từng buổi dạy và điểm danh.
  + Toàn bộ đánh giá, nhận xét của phụ huynh.
  + Lịch sử giao dịch tiền cọc của lớp.
  + Lịch sử ghép gia sư trước khi lớp trở thành chính thức.

### 5.5. UC: Quản lý đánh giá & Khiếu nại
- **Xem danh sách / chi tiết đánh giá:** Xem tất cả đánh giá của phụ huynh về gia sư và lớp học.
- **Xử lý khiếu nại:** Tiếp nhận khiếu nại về chất lượng hoặc thái độ giảng dạy, liên hệ 2 bên hòa giải.
- **Ẩn / phản hồi đánh giá:** Ẩn các đánh giá có từ ngữ không phù hợp, nhập phản hồi chính thức từ trung tâm dưới từng đánh giá.

### 5.6. UC: Quản lý báo cáo thống kê
- **Báo cáo lớp học / gia sư / phụ huynh / đánh giá:**
  + Biểu đồ số lượng yêu cầu mới, tỷ lệ ghép lớp thành công, số lượng lớp đang hoạt động.
  + Thống kê đánh giá trung bình của đội ngũ gia sư.
- **Báo cáo doanh thu từ cọc:**
  + Thống kê tổng tiền cọc đã thu.
  + Tổng tiền cọc đã giữ (chuyển thành doanh thu phí dịch vụ khi lớp thành công hoặc khi gia sư vi phạm).
  + Tổng tiền cọc đã hoàn trả lại cho gia sư.
- **Xuất báo cáo (`extend`):** Hỗ trợ xuất dữ liệu ra file Excel hoặc PDF để lưu trữ và báo cáo định kỳ.

---

## PHẦN 6: QUY TẮC NGHIỆP VỤ VỀ CỌC & LUỒNG HOÀN TIỀN

### 6.1. Bảng quy tắc xử lý cọc
| Tình huống thực tế | Xử lý tiền cọc | Người quyết định | Căn cứ & Cách tính toán |
| :--- | :--- | :--- | :--- |
| **Dạy thử không đạt, không do lỗi gia sư** | **Hoàn cọc đủ 100%** | **Admin xét** | Học sinh đổi ý, gia đình bận việc đột xuất, phong cách dạy chưa phù hợp nhu cầu riêng biệt nhưng gia sư thực hiện đúng giờ và đầy đủ trách nhiệm. |
| **Dạy thử không đạt, do lỗi gia sư** | **Không hoàn (Trung tâm giữ cọc)** | **Admin xét** | Gia sư đến trễ không báo trước, kiến thức chuyên môn sai lệch, tác phong sư phạm không chuẩn mực, tự ý bỏ buổi dạy. |
| **Dạy thử đạt, giữ nguyên số buổi/tuần** | **Giữ cọc (Doanh thu trung tâm)** | **Tự động** | Tiền cọc được chuyển thành Doanh thu phí môi giới/quản lý của trung tâm gia sư. |
| **Dạy thử đạt, giảm số buổi/tuần** | **Hoàn phần chênh lệch** | **Tự động tính, Admin chuyển** | $\text{Tiền hoàn} = \text{Tiền cọc ban đầu} \times \frac{\text{Số buổi giảm}}{\text{Số buổi ban đầu}}$<br>*Ví dụ: Yêu cầu 2 buổi (cọc 500k), sau thử chốt 1 buổi $\rightarrow$ Hoàn $500k \times \frac{1}{2} = 250k$.* |
| **Gia sư mới sau khi thử không đạt** | **Nộp cọc mới riêng** | **Tự động** | Khi Admin điều phối một gia sư mới cho yêu cầu, gia sư mới nộp một khoản cọc độc lập mới. |

### 6.2. Quy trình đối soát & Luồng hoàn tiền chi tiết
```mermaid
stateDiagram-v2
    [*] --> Xét_Hoàn_Cọc: Admin ra quyết định hoặc Hệ thống tự tính giảm buổi
    Xét_Hoàn_Cọc --> PENDING_TRANSFER: Tự động sinh Phiếu hoàn cọc (Chờ chuyển tiền)
    PENDING_TRANSFER --> TRANSFERRED: Admin chuyển khoản qua ngân hàng & Tải ảnh biên lai lên hệ thống
    
    TRANSFERRED --> COMPLETED: Gia sư bấm 'Đã nhận được tiền'
    TRANSFERRED --> DISPUTED: Gia sư bấm 'Chưa nhận được tiền' (Có khiếu nại)
    TRANSFERRED --> COMPLETED: Tự động Hoàn tất sau 72h nếu gia sư không phản hồi
    
    DISPUTED --> PENDING_TRANSFER: Admin tra soát lại tài khoản ngân hàng & Chuyển lại nếu có sai sót
    COMPLETED --> [*]
```

- **Thời hạn tự động hoàn tất:** Sau 72 giờ kể từ khi Admin cập nhật biên lai chuyển tiền (`TRANSFERRED`), nếu gia sư không bấm xác nhận và cũng không khiếu nại, hệ thống sẽ tự động chuyển trạng thái phiếu hoàn cọc sang `COMPLETED` (Hoàn tất).

---

## PHẦN 7: BẢNG TRẠNG THÁI VÀ MÔ HÌNH DỮ LIỆU

### 7.1. Bảng trạng thái yêu cầu tìm gia sư (`RequestStatus`)
- `NEW`: Phụ huynh mới tạo yêu cầu, chờ trung tâm xử lý.
- `PROPOSED`: Admin đã đề xuất gia sư cho yêu cầu, chờ phụ huynh duyệt.
- `AWAITING_DEPOSIT`: Phụ huynh đã duyệt gia sư, chờ gia sư thanh toán cọc.
- `TRIAL_SCHEDULING`: Gia sư đã nộp cọc, đang thống nhất lịch dạy thử.
- `TRIAL_ONGOING`: Đã chốt lịch, đang tiến hành dạy thử.
- `TRIAL_EVALUATING`: Dạy thử xong, chờ phụ huynh đánh giá kết quả.
- `MATCHED`: Dạy thử đạt, đã hình thành Lớp học chính thức.
- `CANCELLED`: Yêu cầu đã hủy.

### 7.2. Bảng trạng thái phiếu hoàn cọc (`RefundSlipStatus`)
- `PENDING_TRANSFER`: Chờ Admin chuyển khoản.
- `TRANSFERRED`: Admin đã chuyển khoản và đăng tải mã giao dịch/biên lai, chờ gia sư xác nhận.
- `COMPLETED`: Đã hoàn tất đối soát thành công.
- `DISPUTED`: Gia sư khiếu nại chưa nhận được tiền, chờ Admin xử lý.
