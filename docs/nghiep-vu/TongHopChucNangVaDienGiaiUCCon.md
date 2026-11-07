# 📑 TỔNG HỢP CHỨC NĂNG VÀ DIỄN GIẢI USE CASE CON (BẢN CHUẨN HÓA MỚI)
## HỆ THỐNG CRM QUẢN LÝ VÀ ĐIỀU PHỐI GIA SƯ (TUTORING CRM SYSTEM)

> **Căn cứ yêu cầu:** Bản cập nhật chức năng cha và chức năng con 3 phân hệ ngày 23/10/2026.  
> **Tác nhân tham gia (Actors):**  
> * **Admin:** Quản trị viên điều hành trung tâm gia sư  
> * **Phụ huynh (Client):** Người dùng có nhu cầu tìm gia sư cho con  
> * **Gia sư (Tutor):** Người dạy đăng ký nhận lớp và giảng dạy  
> 🔗 **Tài liệu biểu đồ và đặc tả chi tiết liên kết:**
> * [BieuDoVaDacTaChiTietUseCase_3Cong.md](bieu-do/BieuDoVaDacTaChiTietUseCase_3Cong.md)
> * [BieuDoSequence_CRMGiaSu.md](bieu-do/BieuDoSequence_CRMGiaSu.md)
> * [PhanTichVaBieuDoLop_ClassDiagram.md](bieu-do/PhanTichVaBieuDoLop_ClassDiagram.md)

---

## 1. TỔNG QUAN HỆ THỐNG & LUỒNG CỐT LÕI

Hệ thống đóng vai trò trung gian kết nối và đảm bảo an toàn giao dịch giữa **Phụ huynh** và **Gia sư**, dưới sự điều phối, thẩm định và giám sát của **Admin**:

### 🔄 Luồng nghiệp vụ xuyên suốt:
$$\text{Phụ huynh đăng yêu cầu} \longrightarrow \text{Admin ghép lớp / Gia sư ứng tuyển} \longrightarrow \text{Phụ huynh duyệt hồ sơ & Chốt dạy thử} \longrightarrow \text{Gia sư nộp cọc}$$
$$\longrightarrow \text{Tiến hành Dạy thử} \longrightarrow \text{Phụ huynh đánh giá dạy thử} \longrightarrow \begin{cases} \text{ĐẠT} \longrightarrow \text{Chốt lịch chính thức} \longrightarrow \text{Gia sư xác nhận} \longrightarrow \text{Vận hành lớp học} \\ \text{KHÔNG ĐẠT} \longrightarrow \text{Admin xét xử lý hoàn cọc} \longrightarrow \text{Tìm gia sư mới} \end{cases}$$

### 💰 Quy tắc Tiền cọc (Commitment Deposit):
* **Bản chất:** Khoản phí trung tâm thu khi gia sư nhận lớp để bảo đảm cam kết giảng dạy nghiêm túc.
* **Mức cọc:** Tính theo số buổi/tuần mà phụ huynh yêu cầu:
  $$\text{Tiền cọc} = \text{Số buổi/tuần} \times 250,000 \text{ VNĐ}$$
* **Quy tắc hoàn/giữ cọc:**
  1. *Dạy thử không đạt (không do lỗi gia sư):* Hoàn trả 100% cọc cho gia sư.
  2. *Dạy thử không đạt (do lỗi gia sư - đến muộn, bỏ buổi, kiến thức yếu):* Giữ cọc làm phí vi phạm.
  3. *Dạy thử đạt, chốt đủ số buổi:* Giữ cọc làm doanh thu dịch vụ môi giới thành công.
  4. *Dạy thử đạt, giảm số buổi:* Hoàn phần cọc chênh lệch tương ứng cho gia sư.

---

## 2. DANH MỤC PHÂN HỆ VÀ USE CASE CHI TIẾT 3 CỔNG

### A. CỔNG ADMIN (QUẢN TRỊ VIÊN) - 6 PHÂN HỆ (18 USE CASES)

| Phân hệ cha | Use Case con | Mã UC | Diễn giải nghiệp vụ chi tiết |
| :--- | :--- | :---: | :--- |
| **1. Quản lý người dùng** | Xem danh sách người dùng | `UC-ADM-01` | Xem toàn bộ tài khoản Phụ huynh, Gia sư, hiển thị trạng thái hoạt động / bị khóa. |
| | Tìm kiếm người dùng | `UC-ADM-02` | Tìm kiếm theo Họ tên, Số điện thoại, Email, vai trò hoặc trạng thái tài khoản. |
| | Thêm tài khoản | `UC-ADM-03` | Tạo mới tài khoản nội bộ hoặc hỗ trợ tạo tài khoản người dùng trực tiếp. |
| | Sửa tài khoản | `UC-ADM-04` | Cập nhật thông tin định danh, số điện thoại, điều chỉnh thông tin sai lệch của tài khoản. |
| | Khóa tài khoản | `UC-ADM-05` | Khóa tài khoản vi phạm chính sách (bắt buộc nhập lý do khóa hiển thị cho người dùng). |
| **2. Duyệt hồ sơ gia sư** | Xem danh sách hồ sơ | `UC-ADM-06` | Xem danh sách các gia sư đã gửi yêu cầu duyệt hồ sơ năng lực (chờ duyệt, đã duyệt, từ chối). |
| | Xem chi tiết hồ sơ | `UC-ADM-07` | Xem chi tiết lý lịch, ảnh CCCD 2 mặt, ảnh bằng cấp/thẻ SV, danh sách môn học đăng ký dạy. |
| | Phê duyệt hồ sơ | `UC-ADM-08` | Chấp thuận hồ sơ hợp lệ, cấp tích xanh xác thực KYC để gia sư được phép nhận lớp dạy. |
| | Từ chối hồ sơ | `UC-ADM-09` | Từ chối hồ sơ không đạt chuẩn, ghi rõ lý do vi phạm hoặc giả mạo giấy tờ. |
| | Yêu cầu bổ sung hồ sơ | `UC-ADM-10` | Gửi thông báo kèm lời nhắn chi tiết yêu cầu gia sư chụp lại giấy tờ bị mờ hoặc thiếu thông tin. |
| **3. Điều phối ghép lớp** | Xem danh sách yêu cầu ghép lớp | `UC-ADM-11` | Tra cứu danh sách các lớp phụ huynh đăng tuyển hoặc đang chờ ghép gia sư. |
| | Ghép lớp | `UC-ADM-12` | Chọn gia sư phù hợp năng lực, môn học, khu vực để gửi đề xuất cho phụ huynh xem xét. |
| | Xử lý hoàn cọc | `UC-ADM-13` | Xét hoàn cọc khi 2 bên dạy thử xong không đi đến học chính thức (không do lỗi gia sư) hoặc khi phụ huynh chốt giảm số buổi dạy; thực hiện chuyển tiền và tải biên lai xác nhận. |
| **4. Quản lý lớp học** | Xem danh sách lớp học | `UC-ADM-14` | Theo dõi toàn bộ các lớp học trong hệ thống (Đang dạy thử, Đang học chính thức, Đã kết thúc). |
| | Xem chi tiết lớp học | `UC-ADM-15` | Xem hồ sơ 360° của lớp: Phụ huynh, Gia sư, học sinh, thời khóa biểu, lịch sử điểm danh, tiền cọc. |
| **5. Quản lý đánh giá** | Xem danh sách đánh giá của phụ huynh | `UC-ADM-16` | Theo dõi danh sách đánh giá chất lượng (số sao, nhận xét) do phụ huynh gửi sau các buổi học chính thức; kiểm duyệt nội dung phản cảm hoặc hỗ trợ xử lý khiếu nại. |
| **6. Báo cáo thống kê** | Xem Báo cáo | `UC-ADM-17` | Xem bảng điều khiển thống kê: tổng số lớp, tỷ lệ ghép thành công, tổng tiền cọc đã thu, tổng tiền giữ và tổng tiền hoàn trả. |
| | Xuất báo cáo (Excel) | `UC-ADM-18` | Xuất dữ liệu thống kê ra file bảng tính Excel hỗ trợ tiếng Việt có dấu để báo cáo định kỳ. |

---

### B. CỔNG PHỤ HUYNH (CLIENT PORTAL) - 3 PHÂN HỆ (16 USE CASES)

| Phân hệ cha | Use Case con | Mã UC | Diễn giải nghiệp vụ chi tiết |
| :--- | :--- | :---: | :--- |
| **1. Quản lý hồ sơ con** | Xem danh sách | `UC-CLI-01` | Xem danh sách các hồ sơ con (thẻ học sinh) cùng thông tin khối lớp, trường học, học lực. |
| | Thêm hồ sơ con | `UC-CLI-02` | Nhập thông tin con: Họ tên, ngày sinh, giới tính, trường, khối lớp, học lực, mục tiêu phấn đấu. |
| | Sửa hồ sơ con | `UC-CLI-03` | Cập nhật lại khối lớp, trường học, học lực khi con lên lớp mới hoặc thay đổi nhu cầu. |
| | Xóa hồ sơ con | `UC-CLI-04` | Xóa hồ sơ con không còn nhu cầu tìm gia sư (ràng buộc kiểm tra con không có lớp đang hoạt động). |
| **2. Yêu cầu tìm gia sư** | Xem danh sách yêu cầu tìm gia sư | `UC-CLI-05` | Xem các yêu cầu tìm gia sư đã tạo cùng trạng thái: Đang tìm, Đã đề xuất, Đang dạy thử, Đã chốt. |
| | Tạo yêu cầu tìm gia sư | `UC-CLI-06` | Đăng yêu cầu mới: chọn con, môn học, lịch rảnh trong tuần, số buổi/tuần và mức học phí mong muốn. |
| | Sửa yêu cầu tìm gia sư | `UC-CLI-07` | Chỉnh sửa môn học, thời gian, yêu cầu đặc biệt khi yêu cầu chưa có gia sư ứng tuyển/chưa ghép. |
| | Hủy yêu cầu tìm gia sư | `UC-CLI-08` | Hủy yêu cầu khi gia đình đổi ý hoặc đã tìm được gia sư qua kênh khác (khi chưa chốt ghép). |
| | Xem hồ sơ gia sư đề xuất ghép lớp | `UC-CLI-09` | Xem lý lịch, trường đại học, kinh nghiệm, bằng cấp và điểm đánh giá của gia sư được đề xuất. |
| | Chấp thuận gia sư | `UC-CLI-10` | Phụ huynh đồng ý gia sư được đề xuất và chốt ngày giờ buổi dạy thử đầu tiên. |
| | Từ chối gia sư | `UC-CLI-11` | Từ chối gia sư chưa phù hợp kèm lý do để trung tâm điều phối gia sư khác. |
| | Đánh giá dạy thử | `UC-CLI-12` | Sau buổi dạy thử: Nếu **Đạt** thì chốt lịch học chính thức gửi gia sư; Nếu **Không đạt** thì gửi phản hồi để trung tâm ghép gia sư mới. |
| **3. Theo dõi lớp học** | Xem danh sách lớp học | `UC-CLI-13` | Xem danh sách các lớp học chính thức đang diễn ra của các con. |
| | Xem chi tiết lớp học | `UC-CLI-14` | Xem thời khóa biểu, thông tin liên lạc gia sư, lịch sử điểm danh và nhận xét từng buổi học. |
| | Tạo yêu cầu báo nghỉ dời lịch | `UC-CLI-15` | Gửi yêu cầu xin nghỉ buổi học có phép trước giờ dạy và đề xuất lịch học bù thay thế. |
| | Đánh giá gia sư qua từng buổi học | `UC-CLI-16` | Chấm điểm số sao (1-5 sao) và để lại phản hồi chất lượng giảng dạy sau mỗi buổi học chính thức. |

---

### C. CỔNG GIA SƯ (TUTOR PORTAL) - 5 PHÂN HỆ (14 USE CASES)

| Phân hệ cha | Use Case con | Mã UC | Diễn giải nghiệp vụ chi tiết |
| :--- | :--- | :---: | :--- |
| **1. Quản lý hồ sơ** | Xem hồ sơ | `UC-TUT-01` | Xem toàn bộ hồ sơ năng lực cá nhân, thông tin liên hệ, STK ngân hàng, trạng thái duyệt KYC. |
| | Thêm thông tin hồ sơ | `UC-TUT-02` | Khai báo bổ sung thông tin giới thiệu, trường đào tạo, kinh nghiệm gia sư, tải ảnh bằng cấp / CCCD. |
| | Sửa thông tin hồ sơ | `UC-TUT-03` | Cập nhật số điện thoại, địa chỉ cư trú, số tài khoản ngân hàng nhận tiền hoàn cọc. |
| | Xóa thông tin hồ sơ | `UC-TUT-04` | Xóa bớt môn học đã đăng ký hoặc xóa ảnh bằng cấp cũ để tải lại bản rõ nét hơn. |
| | Gửi yêu cầu duyệt hồ sơ | `UC-TUT-05` | Sau khi cập nhật đủ thông tin và giấy tờ KYC, bấm gửi yêu cầu lên Admin duyệt để được cấp quyền nhận lớp. |
| **2. Danh sách lớp tuyển gia sư** | Xem danh sách | `UC-TUT-06` | Tra cứu danh sách các lớp học trung tâm đang tuyển gia sư (môn học, khối lớp, khu vực, học phí, số buổi/tuần). |
| | Ứng tuyển | `UC-TUT-07` | Bấm nộp đơn ứng tuyển vào lớp dạy phù hợp với lịch rảnh và chuyên môn của mình. |
| **3. Quản lý yêu cầu ứng tuyển** | Xem danh sách yêu cầu | `UC-TUT-08` | Theo dõi tiến độ các lớp đã ứng tuyển hoặc được Admin ghép lớp (Chờ phụ huynh duyệt, Chờ nộp cọc, Chờ dạy thử). |
| | Nộp cọc | `UC-TUT-09` | Thực hiện thanh toán tiền cọc cam kết nhận lớp qua VietQR để mở khóa địa chỉ và SĐT phụ huynh. |
| | Xác nhận lịch học chính thức | `UC-TUT-10` | Xác nhận đồng ý thời khóa biểu học chính thức do phụ huynh chốt sau buổi dạy thử đạt để bắt đầu dạy. |
| **4. Quản lý lịch dạy** | Xem lịch dạy | `UC-TUT-11` | Xem lịch giảng dạy tuần/tháng dưới dạng thời khóa biểu trực quan, phân biệt rõ các ca dạy. |
| | Báo dời lịch | `UC-TUT-12` | Gửi yêu cầu xin dời ca dạy khi có việc bận đột xuất trước giờ quy định và thống nhất buổi bù. |
| **5. Quản lý tiền cọc** | Xem lịch sử cọc | `UC-TUT-13` | Theo dõi toàn bộ lịch sử các khoản tiền cọc đã nộp cho từng lớp cùng trạng thái: Đã giữ, Đang xét hoàn, Đã hoàn trả. |
| | Xác nhận tiền hoàn cọc | `UC-TUT-14` | Sau khi Admin chuyển khoản và tải biên lai, gia sư kiểm tra tài khoản và bấm "Xác nhận đã nhận tiền". |

---

### D. CHỨC NĂNG DÙNG CHUNG (XÁC THỰC & TÀI KHOẢN) - 5 USE CASES

| Use Case con | Mã UC | Tác nhân | Diễn giải nghiệp vụ |
| :--- | :---: | :---: | :--- |
| **Đăng ký tài khoản** | `UC-COM-01` | Phụ huynh, Gia sư | Điền thông tin cá nhân cơ bản và xác thực kích hoạt tài khoản bằng mã OTP SMS. |
| **Đăng nhập hệ thống** | `UC-COM-02` | Cả 3 vai trò | Đăng nhập bằng Số điện thoại/Tên đăng nhập và Mật khẩu; hệ thống tự điều hướng vào đúng Cổng. |
| **Đổi mật khẩu** | `UC-COM-03` | Cả 3 vai trò | Chủ động thay đổi mật khẩu định kỳ trong mục cài đặt bảo mật tài khoản. |
| **Quên mật khẩu** | `UC-COM-04` | Phụ huynh, Gia sư | Xác thực số điện thoại qua OTP SMS để thiết lập mật khẩu truy cập mới. |
| **Đăng xuất an toàn** | `UC-COM-05` | Cả 3 vai trò | Thoát khỏi phiên làm việc an toàn trên trình duyệt thiết bị. |

---

## 3. TỔNG KẾT SỐ LƯỢNG USE CASE HỆ THỐNG

| Phân hệ / Cổng | Số phân hệ cha | Số Use Case con nguyên tử |
| :--- | :---: | :---: |
| **A. Cổng Admin (Quản trị viên CRM)** | 6 phân hệ | **18 UCs** |
| **B. Cổng Phụ huynh (Client Portal)** | 3 phân hệ | **16 UCs** |
| **C. Cổng Gia sư (Tutor Portal)** | 5 phân hệ | **14 UCs** |
| **D. Chức năng dùng chung (Authentication)** | 1 phân hệ | **5 UCs** |
| **TỔNG TOÀN HỆ THỐNG** | **15 phân hệ** | **53 Use Cases** |
