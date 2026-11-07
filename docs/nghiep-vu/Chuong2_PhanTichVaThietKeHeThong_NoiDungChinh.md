# CHƯƠNG 2: PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG

---

## 1. MÔ TẢ BÀI TOÁN

### 1.1. Bối cảnh và thực trạng nghiệp vụ quản lý gia sư
Trong những năm gần đây, nhu cầu tìm kiếm gia sư dạy kèm tại nhà và học kèm trực tuyến của phụ huynh học sinh ngày một gia tăng mạnh mẽ nhằm nâng cao chất lượng học tập, bồi dưỡng học sinh giỏi hoặc bổ trợ kiến thức cho các kỳ thi chuyển cấp quan trọng. Song song đó, lực lượng gia sư – phần lớn là các bạn sinh viên xuất sắc từ các trường đại học hàng đầu và các giáo viên đang công tác tại các cơ sở giáo dục – luôn có nhu cầu tìm kiếm việc làm giảng dạy phù hợp với năng lực chuyên môn và thời gian biểu cá nhân.

Tuy nhiên, tại Việt Nam hiện nay, đa phần các trung tâm gia sư truyền thống vẫn đang tổ chức vận hành theo phương thức thủ công, phân tán và tiềm ẩn nhiều rủi ro nghiêm trọng:
1. **Quản lý dữ liệu thủ công, thiếu tập trung:** Hầu hết các trung tâm quản lý thông tin phụ huynh, danh sách gia sư và thông tin lớp học qua bảng tính Microsoft Excel hoặc Google Sheets, trao đổi thông tin qua ứng dụng tin nhắn Zalo và tuyển mộ gia sư thông qua các hội nhóm mạng xã hội Facebook. Cách làm này dẫn đến việc dữ liệu bị phân mảnh, trùng lặp, dễ thất thoát và hoàn toàn thiếu cơ chế bảo mật thông tin cá nhân.
2. **Nguy cơ lừa đảo tiền cọc và môi giới ảo:** Thực tế thị trường ghi nhận rất nhiều trường hợp gia sư bị các trung tâm môi giới "ma" lừa đảo thu phí nhận lớp từ 30% đến 50% học phí tháng đầu tiên, nhưng sau đó cung cấp địa chỉ lớp học giả mạo hoặc lớp học không có thật. Ngược lại, phụ huynh cũng thường xuyên gặp phải tình trạng trung tâm giới thiệu gia sư không đúng với năng lực cam kết, sai thông tin bằng cấp hoặc bỏ dạy giữa chừng.
3. **Rủi ro phụ huynh và gia sư tự ý thỏa thuận riêng ("đi đêm"):** Khi trung tâm cung cấp số điện thoại liên lạc của phụ huynh cho gia sư mà không có cơ chế ràng buộc trách nhiệm và tiền cọc cam kết, phụ huynh và gia sư có xu hướng tự thỏa thuận học riêng để trốn tránh việc thanh toán phí dịch vụ cho trung tâm. Điều này gây thất thoát doanh thu nghiêm trọng cho đơn vị điều phối.
4. **Quy trình hoàn cọc và giải quyết tranh chấp thiếu minh bạch:** Khi buổi dạy thử không đạt kết quả hoặc phụ huynh thay đổi kế hoạch (giảm số buổi học trong tuần, hủy lớp), việc đối soát xem xét lỗi thuộc về bên nào diễn ra rất phức tạp. Gia sư thường phải chờ đợi nhiều ngày, thậm chí nhiều tuần để được hoàn tiền cọc, dẫn đến tranh chấp, khiếu nại kéo dài và làm suy giảm uy tín của trung tâm.

### 1.2. Mục tiêu và giải pháp của hệ thống CRM Gia sư
Nhằm giải quyết triệt để các tồn tại nêu trên, đề tài tập trung nghiên cứu, phân tích và xây dựng **"Hệ thống Web CRM Quản lý và Điều phối Gia sư"**. Hệ thống hướng tới số hóa toàn diện quy trình kết nối và quản lý vòng đời lớp học với các mục tiêu trọng tâm:
* **Tự động hóa luồng kết nối đa bên (3 Phân hệ liên kết thời gian thực):** Tích hợp thông suốt giữa **Cổng Phụ huynh (Client Portal)**, **Cổng Gia sư (Tutor Portal)** và **Cổng Quản trị Trung tâm (Admin CRM Back-office)**.
* **Cơ chế ẩn danh chống "đi đêm" (Zero-Leak Contact):** Số điện thoại và địa chỉ nhà chính xác của phụ huynh được ẩn danh tuyệt đối trong suốt quá trình đăng tuyển và ứng tuyển. Thông tin liên hệ chỉ được tự động mở khóa cho gia sư sau khi gia sư đã hoàn tất nộp cọc giữ lớp thành công qua cổng thanh toán mã VietQR tự động.
* **Quy trình cam kết chất lượng qua Buổi dạy thử (Trial Session):** Thiết lập quy định dạy thử bắt buộc. Phụ huynh trực tiếp đánh giá năng lực của gia sư sau buổi dạy thử để quyết định: (1) Chốt nhận lớp chính thức, (2) Từ chối do lỗi gia sư, hoặc (3) Hủy lớp/thay đổi do kế hoạch của phụ huynh.
* **Tự động hóa đối soát và xử lý tài chính minh bạch (Escrow & Refund Engine):** Hệ thống tự động phân loại kết quả dạy thử để xử lý cọc:
  - Nếu dạy thử đạt $\rightarrow$ Chuyển tiền cọc thành doanh thu phí dịch vụ của trung tâm.
  - Nếu dạy thử không đạt (không do lỗi gia sư) $\rightarrow$ Tự động sinh phiếu hoàn cọc 100%.
  - Nếu phụ huynh yêu cầu giảm số buổi học/tuần $\rightarrow$ Tự động tính toán số tiền hoàn chênh lệch theo tỷ lệ.
  - Kế toán chuyển khoản hoàn tiền, cập nhật biên lai điện tử và gia sư bấm nút xác nhận hai chiều trên hệ thống, đảm bảo sai sót đối soát bằng 0%.

### 1.3. Mô hình luồng nghiệp vụ tổng quan và các chủ thể (Actors)
Quy trình nghiệp vụ cốt lõi của hệ thống được vận hành khép kín theo chuỗi mắt xích liên tục:

$$\text{Phụ huynh tạo yêu cầu} \longrightarrow \text{Admin thẩm định \& Ghép gia sư (Smart Matching)} \longrightarrow \text{Phụ huynh duyệt hồ sơ} \longrightarrow \text{Gia sư nộp cọc VietQR}$$
$$\downarrow$$
$$\text{Mở khóa thông tin liên hệ} \longrightarrow \text{Tổ chức Dạy thử} \longrightarrow \text{Đánh giá kết quả} \longrightarrow \begin{cases} \text{Đạt:} & \text{Chốt lớp chính thức} \rightarrow \text{Theo dõi lịch \& Nhật ký} \\ \text{Không đạt:} & \text{Xét lỗi} \rightarrow \text{Sinh phiếu hoàn cọc} \rightarrow \text{Ghép gia sư mới} \end{cases}$$

Hệ thống phục vụ ba nhóm chủ thể (Actor) chính:
1. **Phụ huynh (Client / Parent):** Khách hàng sử dụng dịch vụ tìm gia sư cho con em, có nhu cầu đăng ký thông tin học tập, xét duyệt hồ sơ người dạy, đánh giá chất lượng buổi dạy thử và theo dõi nhật ký giảng dạy định kỳ của con.
2. **Gia sư (Tutor):** Đối tác cung cấp dịch vụ giảng dạy, có nhu cầu chứng thực danh tính (KYC), tìm kiếm lớp dạy phù hợp, nộp cọc cam kết nhận lớp, báo lịch dạy, điểm danh ca dạy và theo dõi lịch sử ví tiền cọc/hoàn cọc.
3. **Quản trị viên & Nhân sự nội bộ trung tâm (Administrator / Staff):** Các bộ phận chuyên môn của trung tâm gồm Quản trị viên hệ thống (Admin), Chuyên viên tư vấn (Sales), Chuyên viên quản lý học vụ (Academic) và Kế toán (Accountant). Có trách nhiệm kiểm soát người dùng, thẩm định hồ sơ bằng cấp gia sư, điều phối ghép lớp trên bảng Kanban, phán quyết khiếu nại, đối soát chuyển tiền hoàn cọc và theo dõi các báo cáo thống kê KPI.

---

## 2. YÊU CẦU CHỨC NĂNG (FUNCTIONAL REQUIREMENTS)

### 2.1. Phân hệ Phụ huynh (Parent Subsystem)
Phân hệ Phụ huynh cung cấp giao diện trực tuyến tinh gọn, tối ưu trải nghiệm người dùng, giúp phụ huynh dễ dàng đăng ký, tìm kiếm người dạy và giám sát việc học của con cái:

#### 2.1.1. Quản lý xác thực và tài khoản Phụ huynh
* **Đăng ký tài khoản từ Landing Page:** Phụ huynh truy cập trang chủ, chọn vai trò "Phụ huynh tìm gia sư", cung cấp Họ tên, Số điện thoại và Mật khẩu để khởi tạo tài khoản.
* **Đăng nhập và điều hướng tự động:** Đăng nhập tại giao diện chung `/login` bằng Số điện thoại và Mật khẩu. Sau khi xác thực thành công, hệ thống tự động kiểm tra vai trò `PARENT` và chuyển hướng thẳng vào Cổng Phụ huynh (`/client`).
* **An toàn tài khoản:** Cho phép phụ huynh chủ động đổi mật khẩu định kỳ trong phần Cài đặt cá nhân, sử dụng tính năng "Quên mật khẩu" nhận mã xác thực OTP qua SMS để đặt lại mật khẩu và chức năng Đăng xuất an toàn trên thiết bị.

#### 2.1.2. Quản lý hồ sơ học sinh (Hồ sơ con)
* **Quản lý đa học sinh:** Cho phép một tài khoản phụ huynh tạo và quản lý hồ sơ cho nhiều con khác nhau trong gia đình.
* **Thông tin hồ sơ chi tiết:** Khai báo đầy đủ các trường thông tin nền: Họ và tên con, Giới tính, Ngày sinh, Trường đang theo học, Lớp/Khối, Lực học hiện tại, Đặc điểm tính cách (ví dụ: mất gốc, nhút nhát, hiếu động, lười làm bài tập) và Mục tiêu học tập kỳ vọng.
* **Thao tác hồ sơ:** Hỗ trợ xem danh sách hồ sơ con, chỉnh sửa cập nhật thông tin và xóa hồ sơ con khi không còn nhu cầu.

#### 2.1.3. Quản lý yêu cầu tìm gia sư
* **Khởi tạo yêu cầu tìm gia sư:** Phụ huynh chọn con cần học và điền biểu mẫu yêu cầu: Môn học (Toán, Lý, Hóa, Tiếng Anh,...), Khối lớp, Hình thức học (Học trực tiếp tại nhà hoặc Học online), Số buổi học trên tuần, Thời lượng mỗi ca dạy, Mức học phí đề xuất trên mỗi buổi, Địa chỉ học chi tiết, Yêu cầu đặc thù về gia sư (Giới tính, trình độ là Sinh viên hay Giáo viên sư phạm).
* **Quản lý trạng thái yêu cầu:** Theo dõi tiến trình xử lý yêu cầu tìm gia sư theo thời gian thực (Đang tìm gia sư $\rightarrow$ Đã đề xuất gia sư $\rightarrow$ Chờ gia sư nộp cọc $\rightarrow$ Đang dạy thử $\rightarrow$ Đã chốt lớp / Đã hủy).
* **Chỉnh sửa và hủy yêu cầu:** Cho phép chỉnh sửa thông tin ca học/học phí hoặc hủy yêu cầu khi trung tâm chưa thực hiện điều phối ghép gia sư.

#### 2.1.4. Quản lý xét duyệt gia sư và buổi dạy thử
* **Xem hồ sơ gia sư đề xuất:** Xem hồ sơ năng lực chi tiết của gia sư do trung tâm điều phối (bao gồm: Trường đại học, chuyên ngành, kinh nghiệm giảng dạy, thành tích học tập, video clip giới thiệu, đánh giá sao trung bình từ các phụ huynh khác).
* **Phê duyệt hoặc Từ chối gia sư:**
  - *Chấp thuận gia sư:* Đồng ý chọn gia sư để xếp lịch dạy thử.
  - *Từ chối gia sư:* Bấm từ chối kèm lý do để trung tâm điều phối gia sư khác phù hợp hơn.
* **Đánh giá kết quả buổi dạy thử:** Sau khi gia sư hoàn thành buổi dạy thử quy định, phụ huynh truy cập form đánh giá để chấm điểm và đưa ra 1 trong các quyết định:
  - *Chấp thuận nhận gia sư:* Đồng ý học chính thức với lịch học và số buổi đã thống nhất.
  - *Chấp thuận nhưng giảm số buổi:* Đồng ý học nhưng giảm số buổi/tuần (kích hoạt luồng hoàn cọc chênh lệch cho gia sư).
  - *Từ chối nhận:* Không hài lòng với phương pháp giảng dạy của gia sư; yêu cầu trung tâm hỗ trợ đổi gia sư mới.

#### 2.1.5. Theo dõi lớp học chính thức và đánh giá buổi học
* **Danh sách và chi tiết lớp học:** Xem danh mục các lớp học chính thức đang diễn ra, thông tin gia sư phụ trách, thời khóa biểu các ngày trong tuần và học phí thỏa thuận.
* **Theo dõi nhật ký ca dạy:** Xem chi tiết nhật ký giảng dạy sau mỗi buổi học do gia sư cập nhật (Kiến thức đã học, thái độ học tập của con, điểm số bài kiểm tra nhỏ và bài tập về nhà được giao).
* **Báo nghỉ và dời lịch học:** Cho phép phụ huynh chủ động tạo yêu cầu báo nghỉ buổi học cho con trước giờ học quy định, phối hợp cùng gia sư chọn ngày học bù thích hợp.
* **Chấm điểm và phản hồi gia sư:** Đánh giá độ hài lòng theo thang điểm từ 1 đến 5 sao và để lại nhận xét sau mỗi tuần hoặc mỗi tháng học tập để trung tâm giám sát chất lượng.

#### 2.1.6. Bảng tổng hợp các yêu cầu chức năng Phân hệ Phụ huynh
| Mã yêu cầu | Tên yêu cầu chức năng | Mô tả chi tiết | Mức độ ưu tiên |
| :---: | :--- | :--- | :---: |
| **FR-PAR-01** | Đăng ký tài khoản Phụ huynh | Đăng ký tài khoản bằng SĐT, họ tên, mật khẩu từ Landing Page | Bắt buộc |
| **FR-PAR-02** | Đăng nhập Cổng Phụ huynh | Đăng nhập hệ thống chung `/login` và điều hướng về `/client` | Bắt buộc |
| **FR-PAR-03** | Quản lý hồ sơ con | Thêm, sửa, xóa thông tin học lực, trường, lớp, tính cách của con | Bắt buộc |
| **FR-PAR-04** | Tạo yêu cầu tìm gia sư | Nhập thông tin môn học, số buổi/tuần, học phí, địa chỉ và tiêu chí gia sư | Bắt buộc |
| **FR-PAR-05** | Quản lý trạng thái yêu cầu | Theo dõi trạng thái tìm gia sư, sửa hoặc hủy yêu cầu khi chưa khớp | Bắt buộc |
| **FR-PAR-06** | Xem hồ sơ gia sư được ghép | Xem năng lực, học vấn, kinh nghiệm của gia sư do Admin chỉ định | Bắt buộc |
| **FR-PAR-07** | Phê duyệt/Từ chối gia sư | Chấp thuận xếp lịch dạy thử hoặc từ chối để tìm gia sư khác | Bắt buộc |
| **FR-PAR-08** | Đánh giá buổi dạy thử | Chấm điểm buổi dạy thử, chốt nhận chính thức hoặc yêu cầu đổi người | Bắt buộc |
| **FR-PAR-09** | Theo dõi lớp học chính thức | Xem thông tin lớp học, thời khóa biểu định kỳ và lịch sử ca dạy | Bắt buộc |
| **FR-PAR-10** | Xem nhật ký buổi học | Xem nội dung bài giảng, nhận xét của gia sư và bài tập về nhà của con | Bắt buộc |
| **FR-PAR-11** | Báo nghỉ / dời lịch học | Gửi thông báo nghỉ học đột xuất và đề xuất thời gian học bù | Nâng cao |
| **FR-PAR-12** | Đánh giá gia sư định kỳ | Đánh giá chất lượng giảng dạy theo sao và ghi nhận xét phản hồi | Tiêu chuẩn |

---

### 2.2. Phân hệ Gia sư (Tutor Subsystem)
Phân hệ Gia sư là môi trường làm việc số dành cho các đối tác giảng dạy, hỗ trợ trọn gói từ khâu xác thực năng lực, tiếp cận lớp học cho đến nhận cọc và ghi nhận nhật ký:

#### 2.2.1. Quản lý xác thực và tài khoản Gia sư
* **Đăng ký trở thành gia sư:** Đăng ký trực tiếp từ Landing Page tại tùy chọn "Gia sư nhận lớp", hệ thống tạo tài khoản vai trò `TUTOR` và hồ sơ ở trạng thái Nháp (`DRAFT`).
* **Đăng nhập và phân quyền:** Đăng nhập qua `/login`, hệ thống kiểm tra trạng thái hoạt động, nếu hợp lệ sẽ cấp phiên làm việc và điều hướng về Cổng Gia sư (`/tutor`).
* **Bảo mật:** Cho phép đổi mật khẩu, khôi phục mật khẩu qua OTP SMS và đăng xuất an toàn khỏi hệ thống.

#### 2.2.2. Quản lý hồ sơ năng lực và chứng thực danh tính (KYC)
* **Khai báo thông tin cá nhân & năng lực:** Cập nhật tiểu sử, trường đại học theo học, chuyên ngành, năm tốt nghiệp, danh mục các môn học và khối lớp có khả năng giảng dạy.
* **Thiết lập khu vực và lịch rảnh:** Đăng ký các quận/huyện sẵn sàng di chuyển dạy kèm và tích chọn các khung giờ rảnh trong tuần trên ma trận thời gian biểu.
* **Tải minh chứng xác thực danh tính (KYC Upload):** Tải lên ảnh chụp rõ nét 2 mặt Căn cước công dân (CCCD), Thẻ sinh viên hoặc Bằng cử nhân sư phạm/chứng chỉ sư phạm liên quan.
* **Gửi duyệt hồ sơ:** Bấm gửi hồ sơ năng lực lên ban quản trị trung tâm để thẩm định và chuyển trạng thái sang Chờ duyệt (`PENDING_APPROVAL`).

#### 2.2.3. Sàn lớp tuyển dụng và nộp hồ sơ ứng tuyển
* **Xem danh sách lớp đang tuyển (Sàn lớp):** Duyệt danh sách các yêu cầu tìm gia sư công khai trên sàn việc làm. Hệ thống ẩn thông tin nhạy cảm của phụ huynh (ẩn SĐT và số nhà cụ thể), chỉ hiển thị môn học, lớp, khu vực (quận/huyện), số buổi/tuần, mức học phí và yêu cầu chi tiết.
* **Bộ lọc tìm lớp thông minh:** Tìm kiếm và lọc lớp theo môn dạy, khối lớp, mức lương mong muốn và khoảng cách địa lý.
* **Nộp đơn ứng tuyển nhận lớp:** Gia sư chọn lớp phù hợp và bấm "Ứng tuyển nhận lớp", gửi kèm lời giới thiệu ngắn gọn tới phụ huynh và đội ngũ quản trị.

#### 2.2.4. Quy trình nhận lớp và nộp tiền cọc cam kết (VietQR)
* **Nhận thông báo ghép lớp:** Khi được phụ huynh chấp thuận hoặc được trung tâm chỉ định ghép lớp, gia sư nhận thông báo và xem chi tiết ca dạy thử.
* **Nộp cọc cam kết qua mã VietQR tự động:** Hệ thống hiển thị mã VietQR động chứa chính xác số tiền cọc (thông thường bằng mức học phí của số buổi/tuần hoặc quy định trung tâm) kèm nội dung chuyển khoản được mã hóa riêng cho ca dạy. Sau khi chuyển khoản, hệ thống tự động đối soát xác nhận nộp cọc thành công.
* **Mở khóa thông tin liên hệ phụ huynh:** Ngay khi giao dịch cọc được xác nhận, hệ thống tự động giải mã và mở khóa đầy đủ Số điện thoại, Tên phụ huynh và Địa chỉ nhà chính xác để gia sư chủ động liên hệ hẹn giờ dạy thử.
* **Xác nhận lịch học chính thức:** Sau khi phụ huynh đánh giá đạt sau buổi dạy thử, gia sư bấm nút xác nhận lịch học chính thức để trung tâm tạo lớp học vào danh mục quản lý.

#### 2.2.5. Quản lý lịch giảng dạy, điểm danh và nhật ký ca dạy
* **Thời khóa biểu dạy học:** Xem lịch giảng dạy tổng quan theo dạng tuần/tháng, hiển thị chi tiết các ca dạy sắp tới, thông tin học sinh và địa điểm học.
* **Báo dời lịch / báo bận:** Trường hợp có lịch thi hoặc việc đột xuất, gia sư có quyền gửi thông báo báo dời lịch trước ít nhất 24 giờ, nêu rõ lý do và đề xuất khung giờ dạy bù.
* **Điểm danh và ghi nhật ký ca dạy:** Sau khi hoàn thành buổi dạy, gia sư thực hiện điểm danh ca học và điền nhật ký buổi dạy: nội dung kiến thức truyền đạt, thái độ học tập và bài tập giao về nhà để đồng bộ thông tin tới phụ huynh.

#### 2.2.6. Quản lý tiền cọc và xác nhận hoàn cọc hai chiều
* **Sổ tay theo dõi tiền cọc:** Hiển thị danh mục chi tiết mọi khoản cọc đã nộp, mã giao dịch, lớp học tương ứng và trạng thái hiện tại (Đang giữ / Đã chuyển thành doanh thu / Đang chờ hoàn cọc / Đã hoàn tất).
* **Minh bạch lý do hoàn tiền:** Khi buổi dạy thử không đạt (không do lỗi gia sư) hoặc phụ huynh giảm số buổi, gia sư được xem văn bản lý do xét duyệt hoàn cọc và số tiền được nhận lại.
* **Đối soát hai chiều nhận tiền hoàn cọc:** Xem ảnh chụp biên lai ủy nhiệm chi ngân hàng do Kế toán trung tâm tải lên. Gia sư kiểm tra tài khoản ngân hàng và bấm nút "Xác nhận đã nhận tiền" để kết thúc giao dịch; hoặc bấm "Báo chưa nhận được tiền" để kích hoạt khiếu nại tra soát.

#### 2.2.7. Bảng tổng hợp các yêu cầu chức năng Phân hệ Gia sư
| Mã yêu cầu | Tên yêu cầu chức năng | Mô tả chi tiết | Mức độ ưu tiên |
| :---: | :--- | :--- | :---: |
| **FR-TUT-01** | Đăng ký tài khoản Gia sư | Tạo tài khoản vai trò TUTOR từ Landing Page | Bắt buộc |
| **FR-TUT-02** | Đăng nhập Cổng Gia sư | Xác thực danh tính tại `/login` và điều hướng về `/tutor` | Bắt buộc |
| **FR-TUT-03** | Khai báo hồ sơ năng lực | Nhập học vấn, kinh nghiệm, môn dạy, khối lớp và lịch rảnh | Bắt buộc |
| **FR-TUT-04** | Tải ảnh minh chứng KYC | Tải ảnh 2 mặt CCCD và Thẻ SV/Bằng cấp để thẩm định | Bắt buộc |
| **FR-TUT-05** | Xem sàn lớp tuyển dụng | Xem danh sách các lớp tìm gia sư (thông tin PH được ẩn danh) | Bắt buộc |
| **FR-TUT-06** | Ứng tuyển nhận lớp | Gửi yêu cầu nhận lớp kèm thư ngỏ tới phụ huynh | Bắt buộc |
| **FR-TUT-07** | Nộp cọc qua VietQR tự động | Quét mã QR thanh toán tiền cọc cam kết nhận lớp | Bắt buộc |
| **FR-TUT-08** | Mở khóa thông tin liên hệ | Tự động nhận SĐT và địa chỉ của PH sau khi cọc thành công | Bắt buộc |
| **FR-TUT-09** | Quản lý thời khóa biểu dạy | Theo dõi lịch dạy theo tuần/tháng và các ca dạy sắp diễn ra | Bắt buộc |
| **FR-TUT-10** | Điểm danh & ghi nhật ký ca dạy | Điểm danh buổi học, ghi nhận xét và bài tập về nhà | Bắt buộc |
| **FR-TUT-11** | Báo dời lịch dạy | Gửi thông báo xin dời lịch trước 24h và hẹn giờ dạy bù | Tiêu chuẩn |
| **FR-TUT-12** | Theo dõi ví cọc & xác nhận hoàn | Xem trạng thái cọc, xem biên lai và bấm xác nhận nhận tiền hoàn | Bắt buộc |

---

### 2.3. Phân hệ Quản trị viên (Administrator Subsystem)
Phân hệ Quản trị viên (Admin CRM Back-office) là trung tâm điều hành toàn diện của ban lãnh đạo và cán bộ trung tâm, đóng vai trò "trọng tài" giám sát vận hành, đảm bảo kỷ luật và cân bằng quyền lợi giữa phụ huynh và gia sư:

#### 2.3.1. Quản trị xác thực và phân quyền điều hành (Strict RBAC)
* **Cổng quản trị bảo mật riêng biệt (`/admin`):** Được thiết kế tách biệt hoàn toàn khỏi cổng người dùng thông thường, ngăn chặn việc dò quét trái phép.
* **Cơ chế kiểm soát truy cập nghiêm ngặt (Strict RBAC):** Hệ thống chỉ chấp nhận các tài khoản nội bộ có vai trò được định nghĩa trước (`ADMIN`, `SALES`, `ACADEMIC`, `ACCOUNTANT`). Nếu tài khoản khách hàng (`PARENT`, `TUTOR`) cố tình truy cập vào `/admin`, hệ thống lập tức từ chối với mã lỗi `403 Forbidden` và ghi lại nhật ký cảnh báo an ninh.

#### 2.3.2. Quản lý tài khoản người dùng toàn hệ thống
* **Tra cứu và giám sát người dùng:** Xem danh sách tập trung toàn bộ tài khoản trong hệ thống, tìm kiếm nhanh theo Số điện thoại, Họ tên, Email và bộ lọc theo vai trò.
* **Thêm mới tài khoản nội bộ:** Cấp tài khoản làm việc cho nhân viên mới thuộc các phòng ban và phân quyền chức vụ tương ứng.
* **Khóa / Mở khóa tài khoản có kiểm soát:** Quản trị viên có thẩm quyền khóa tài khoản vi phạm (gia sư bỏ dạy, phụ huynh quỵt tiền, người dùng spam). Bắt buộc phải nhập văn bản "Lý do khóa tài khoản" để lưu vết lịch sử kiểm toán (Audit Trail).

#### 2.3.3. Thẩm định và phê duyệt hồ sơ gia sư (KYC Verification)
* **Hàng đợi duyệt hồ sơ (KYC Queue):** Xem danh sách các hồ sơ gia sư mới đăng ký đang ở trạng thái Chờ duyệt (`PENDING_APPROVAL`).
* **Soi chiếu chứng từ năng lực:** Xem chi tiết hồ sơ cá nhân và công cụ phóng to/thu nhỏ ảnh chụp CCCD, Thẻ sinh viên, Bằng tốt nghiệp đại học, Bảng điểm.
* **Ra quyết định thẩm định 3 trạng thái:**
  - *Phê duyệt (ACTIVE):* Xác nhận hồ sơ hợp lệ, kích hoạt tài khoản gia sư được phép xem sàn lớp và ứng tuyển.
  - *Từ chối (REJECTED):* Từ chối các hồ sơ có dấu hiệu giả mạo giấy tờ hoặc không đạt tiêu chuẩn chuyên môn.
  - *Yêu cầu bổ sung (REQUIRE_UPDATE):* Gửi thông báo kèm lời nhắn cụ thể (ví dụ: ảnh CCCD bị mờ, bằng cấp thiếu công chứng) để gia sư cập nhật lại.

#### 2.3.4. Điều phối ghép lớp thông minh và quản lý tiến trình (Kanban & Smart Matching)
* **Bảng điều phối trực quan (Kanban Board):** Quản lý toàn bộ các yêu cầu tìm gia sư qua các cột trạng thái nghiệp vụ:
  1. *Yêu cầu mới (Open / Pending)*
  2. *Đang đề xuất & Chờ cọc (Assigned / Depositing)*
  3. *Đang dạy thử (Trial Period)*
  4. *Đã thành công / Chốt lớp (Active / Contracted)*
  5. *Thất bại / Cần ghép lại (Failed / Re-matching)*
* **Thuật toán Smart Matching:** Tự động tính toán điểm phù hợp và gợi ý danh sách Top 5 gia sư tối ưu nhất cho từng yêu cầu dựa trên trọng số đa chiều: (1) Trùng khớp môn học & khối lớp, (2) Khoảng cách địa lý di chuyển, (3) Lịch rảnh trùng khớp với yêu cầu phụ huynh, (4) Điểm đánh giá sao tín nhiệm trong quá khứ.
* **Chỉ định gia sư nhận lớp:** Nhân viên tư vấn có thể chọn 1 gia sư phù hợp từ danh sách gợi ý để gán vào yêu cầu và gửi thông báo mời nhận lớp tới gia sư.

#### 2.3.5. Xử lý nghiệp vụ tiền cọc và luồng hoàn cọc tài chính
* **Giám sát giao dịch cọc:** Theo dõi danh sách các giao dịch nộp cọc qua VietQR theo thời gian thực, đối soát mã giao dịch ngân hàng.
* **Xét duyệt kết quả dạy thử & Xử lý cọc:**
  - *Dạy thử đạt:* Kích hoạt xác nhận hoàn tất dịch vụ, tiền cọc của gia sư được chuyển thành doanh thu phí kết nối của trung tâm.
  - *Dạy thử không đạt (do lỗi gia sư - đến trễ, thiếu kiến thức):* Trung tâm bảo lưu hoặc giữ cọc bồi thường theo quy chế.
  - *Dạy thử không đạt (không do lỗi gia sư - phụ huynh hủy/đổi ý):* Hệ thống tự động tạo Phiếu hoàn cọc 100% cho gia sư.
  - *Phụ huynh giảm số buổi học:* Hệ thống tự động áp dụng công thức hoàn cọc chênh lệch:
    $$\text{Tiền hoàn} = \text{Tiền cọc ban đầu} \times \frac{\text{Số buổi giảm}}{\text{Số buổi ban đầu}}$$
* **Thực thi hoàn cọc và tải biên lai ngân hàng:** Kế toán thực hiện chuyển khoản trả lại tiền cho gia sư, tải ảnh chụp biên lai giao dịch thành công lên hệ thống để gia sư đối soát.

#### 2.3.6. Quản lý lớp học chính thức và tra cứu dữ liệu 360 độ
* **Quản trị danh mục lớp học:** Theo dõi toàn bộ các lớp học chính thức đang hoạt động, thông tin hợp đồng, học phí hàng tháng, ngày bắt đầu và kết thúc.
* **Tra cứu dữ liệu 360 độ:** Cho phép xem toàn bộ hồ sơ lịch sử của lớp: thông tin phụ huynh, thông tin gia sư, lịch sử các buổi dạy thử trước đó, lịch sử cọc, danh sách điểm danh từng ca dạy và các nhật ký buổi học.

#### 2.3.7. Quản lý đánh giá chất lượng và xử lý khiếu nại (Disputes)
* **Giám sát đánh giá phụ huynh:** Xem toàn bộ các lượt chấm điểm sao và ý kiến phản hồi của phụ huynh đối với từng gia sư để kịp thời phát hiện các dấu hiệu sa sút chất lượng.
* **Trung tâm phân xử khiếu nại:** Tiếp nhận các báo cáo khiếu nại (gia sư khiếu nại chưa nhận được tiền hoàn cọc, phụ huynh khiếu nại gia sư nghỉ dạy không báo trước). Nhân viên học vụ kiểm tra dữ liệu đối soát và đưa ra quyết định xử lý dứt điểm.

#### 2.3.8. Báo cáo thống kê quản trị và xuất dữ liệu KPI (Excel)
* **Bảng điều khiển số liệu (Dashboard KPI):** Trực quan hóa các chỉ số đo lường hiệu quả hoạt động: Tổng số yêu cầu mới theo tháng, Tỷ lệ ghép lớp thành công (Matching Success Rate), Thời gian trung bình để ghép được lớp, Tổng doanh thu phí môi giới từ cọc và Tổng số tiền cọc đã giải ngân hoàn trả.
* **Xuất báo cáo định dạng Excel:** Hỗ trợ kết xuất các danh sách người dùng, báo cáo lớp học, sổ theo dõi doanh thu cọc ra định dạng file `.xlsx` chuẩn phục vụ công tác lưu trữ và kế toán tài chính.

#### 2.3.9. Bảng tổng hợp các yêu cầu chức năng Phân hệ Quản trị viên
| Mã yêu cầu | Tên yêu cầu chức năng | Mô tả chi tiết | Mức độ ưu tiên |
| :---: | :--- | :--- | :---: |
| **FR-ADM-01** | Đăng nhập Quản trị bảo mật | Đăng nhập tại `/admin` với cơ chế phân quyền bảo mật Strict RBAC | Bắt buộc |
| **FR-ADM-02** | Quản lý người dùng hệ thống | Tra cứu danh sách, tạo tài khoản nội bộ, khóa/mở tài khoản có lý do | Bắt buộc |
| **FR-ADM-03** | Thẩm định hồ sơ gia sư (KYC) | Soi chứng từ CCCD/Bằng cấp, ra quyết định Phê duyệt / Từ chối / Bổ sung | Bắt buộc |
| **FR-ADM-04** | Điều phối ghép lớp trên Kanban | Kéo thả quản lý tiến trình ghép lớp qua các bước trực quan | Bắt buộc |
| **FR-ADM-05** | Gợi ý gia sư thông minh | Thuật toán Smart Matching đề xuất Top 5 gia sư phù hợp nhất | Tiêu chuẩn |
| **FR-ADM-06** | Xử lý hoàn cọc tự động | Phán quyết kết quả dạy thử, sinh phiếu hoàn cọc 100% hoặc hoàn chênh lệch | Bắt buộc |
| **FR-ADM-07** | Xác nhận chuyển khoản hoàn cọc | Kế toán nhập mã giao dịch ngân hàng và tải ảnh biên lai hoàn cọc | Bắt buộc |
| **FR-ADM-08** | Tra cứu lớp học 360 độ | Xem thông tin hợp đồng lớp, lịch sử ghép lớp, điểm danh và nhật ký | Bắt buộc |
| **FR-ADM-09** | Quản lý đánh giá & Khiếu nại | Giám sát chất lượng giảng dạy, tiếp nhận và giải quyết khiếu nại | Bắt buộc |
| **FR-ADM-10** | Báo cáo Dashboard & Xuất Excel | Hiển thị biểu đồ KPI kinh doanh và kết xuất báo cáo dữ liệu Excel | Tiêu chuẩn |

---

## 3. YÊU CẦU PHI CHỨC NĂNG (NON-FUNCTIONAL REQUIREMENTS)

Bên cạnh các yêu cầu nghiệp vụ về mặt chức năng, hệ thống phần mềm cần thỏa mãn đầy đủ các tiêu chuẩn kỹ thuật nghiêm ngặt về chất lượng, hiệu năng và tính an toàn thông tin theo chuẩn quốc tế:

### 3.1. Yêu cầu về hiệu năng hệ thống (Performance)
1. **Thời gian đáp ứng của giao diện (Response Time):**
   - Các thao tác tìm kiếm, lọc dữ liệu trên danh sách, xem chi tiết hồ sơ phải có thời gian phản hồi của API không vượt quá **500 ms** trong điều kiện mạng bình thường.
   - Thuật toán Smart Matching tính toán điểm phù hợp và gợi ý Top 5 gia sư cho một yêu cầu lớp học phải trả về kết quả trong vòng dưới **1.000 ms (1 giây)**.
2. **Tốc độ tải trang ban đầu (Page Load Time):**
   - Áp dụng kỹ thuật tối ưu hóa mã nguồn (Code Splitting, Lazy Loading) trên nền tảng React Vite giúp thời gian tải trang lần đầu của Landing Page và các cổng người dùng dưới **2 giây**.
3. **Khả năng chịu tải đồng thời (Concurrency):**
   - Hệ thống Backend NestJS thiết kế theo kiến trúc phi trạng thái (Stateless Architecture), có khả năng phục vụ ổn định tối thiểu **500 đến 1.000 người dùng truy cập đồng thời (Concurrent Users)** mà không xảy ra tình trạng sụt giảm hiệu năng hoặc treo dịch vụ.

### 3.2. Yêu cầu về an toàn và bảo mật thông tin (Security)
1. **Xác thực và ủy quyền người dùng (Authentication & Authorization):**
   - Cơ chế xác thực định danh người dùng dựa trên chuẩn công nghiệp **JSON Web Token (JWT)** với thuật toán mã hóa khóa đối xứng HMAC-SHA256, thời gian hết hạn phiên làm việc được cấu hình hợp lý (7 ngày trên thiết bị tin cậy).
   - Kiểm soát quyền truy cập theo vai trò (**Role-Based Access Control - RBAC**) bằng các bộ lọc Guard trên từng API Endpoint phía Backend, ngăn ngừa triệt để các hành vi leo thang đặc quyền (Privilege Escalation).
2. **Mã hóa và bảo vệ dữ liệu nhạy cảm (Data Encryption):**
   - Mật khẩu của toàn bộ người dùng (Phụ huynh, Gia sư, Admin) bắt buộc phải được băm an toàn một chiều bằng thuật toán `bcrypt` với hệ số Salt rounds bằng 10 trước khi lưu vào cơ sở dữ liệu. Hệ thống tuyệt đối không lưu trữ mật khẩu ở dạng văn bản rõ (Plaintext).
   - Ảnh chụp minh chứng Căn cước công dân và bằng cấp của gia sư được lưu trữ tại thư mục bảo mật và chỉ được hiển thị cho cán bộ quản trị có thẩm quyền.
3. **Cơ chế ẩn danh chống lộ lọt thông tin (Zero-Leak Contact):**
   - Cơ sở dữ liệu và API phân tầng nghiêm ngặt: Tuyệt đối không trả về trường `phone` và `address` của phụ huynh trên các Endpoint xem danh sách lớp tuyển dụng. Chỉ sau khi bản ghi giao dịch cọc được chuyển sang trạng thái thành công (`DEPOSITED`), API mới cấp quyền truy cập các thông tin liên lạc này cho gia sư phụ trách.
4. **Phòng chống các lỗ hổng bảo mật phổ biến (OWASP Top 10):**
   - *Chống SQL Injection:* Sử dụng cơ chế truy vấn tham số hóa (Parameterized Queries) và ORM hướng đối tượng hiện đại (Prisma ORM) giúp loại bỏ hoàn toàn nguy cơ chèn mã độc vào câu truy vấn cơ sở dữ liệu.
   - *Chống Cross-Site Scripting (XSS):* Khung giao diện React tự động thoát mã (escape) toàn bộ dữ liệu người dùng nhập trước khi hiển thị lên giao diện DOM.
   - *Chống Brute-force & Spam:* Giới hạn số lần thử mật khẩu sai tối đa 5 lần liên tiếp (tạm khóa 15 phút) và giới hạn số lần yêu cầu gửi mã OTP SMS đối với mỗi số điện thoại trong ngày.

### 3.3. Yêu cầu về độ tin cậy và tính sẵn sàng (Reliability & Availability)
1. **Độ sẵn sàng dịch vụ (Service Availability):**
   - Đảm bảo hệ thống hoạt động ổn định và sẵn sàng phục vụ với tỷ lệ Uptime tối thiểu đạt **99.5%**, hỗ trợ người dùng truy cập 24/7.
2. **Tính toàn vẹn dữ liệu giao dịch (ACID Transactions):**
   - Toàn bộ các thao tác xử lý tài chính nhạy cảm liên quan đến tiền cọc (Nộp cọc qua VietQR $\rightarrow$ Mở khóa thông tin liên hệ, Dạy thử đạt $\rightarrow$ Chuyển cọc thành doanh thu, Dạy thử không đạt $\rightarrow$ Khởi tạo phiếu hoàn cọc) đều được thực thi bên trong các giao dịch cơ sở dữ liệu tuần tự (**Database Transactions**). Đảm bảo tính toán vẹn dữ liệu: hoặc toàn bộ các bước thành công hoàn toàn, hoặc hệ thống tự động hoàn nguyên trạng thái (Rollback) nếu xảy ra bất kỳ lỗi kỹ thuật nào giữa chừng.
3. **Sao lưu dữ liệu định kỳ (Data Backup):**
   - Cơ sở dữ liệu PostgreSQL được cấu hình tự động sao lưu định kỳ hàng ngày (Daily Auto-Backup) nhằm sẵn sàng khôi phục dữ liệu nguyên vẹn khi xảy ra sự cố phần cứng hoặc thảm họa máy chủ.

### 3.4. Yêu cầu về tính khả dụng và trải nghiệm người dùng (Usability)
1. **Thiết kế giao diện hiện đại, trực quan (Modern UI/UX):**
   - Giao diện được thiết kế theo xu hướng hiện đại, bố cục khoa học, màu sắc hài hòa theo bộ nhận diện giáo dục chuyên nghiệp, sử dụng font chữ tiếng Việt tiêu chuẩn (Inter / Roboto).
   - Thao tác điều hướng thuận tiện, các nút hành động chính (Đăng ký, Ứng tuyển, Nộp cọc, Đánh giá) nổi bật và dễ nhận biết.
2. **Tương thích đa kích thước màn hình (Responsive Web Design):**
   - Ứng dụng tự động co giãn và hiển thị tối ưu trên toàn bộ các kích thước màn hình khác nhau: Máy tính để bàn (Desktop màn hình rộng), Máy tính xách tay (Laptop), Máy tính bảng (Tablet) và Điện thoại di động (Smartphone).
3. **Phản hồi người dùng thân thiện (User Feedback & Notifications):**
   - Mọi thao tác thêm, sửa, xóa hoặc xử lý nghiệp vụ đều có thông báo phản hồi tức thì (Toast notifications) bằng tiếng Việt rõ ràng, báo lỗi chi tiết khi người dùng nhập sai định dạng và có hộp thoại xác nhận (Modal dialog) đối với các hành động nhạy cảm (như hủy lớp, xóa hồ sơ, khóa tài khoản).

### 3.5. Yêu cầu về tính tương thích và khả năng mở rộng (Compatibility & Scalability)
1. **Tính tương thích trình duyệt (Browser Compatibility):**
   - Hệ thống hoạt động mượt mà và tương thích đồng nhất trên toàn bộ các trình duyệt web phổ biến hiện nay: Google Chrome, Microsoft Edge, Mozilla Firefox, Apple Safari và Cốc Cốc.
2. **Khả năng mở rộng kiến trúc (Architecture Scalability):**
   - Dự án được xây dựng theo mô hình Monorepo module hóa độc lập: Phía Backend chia nhỏ thành các module nghiệp vụ chuyên biệt (`AuthModule`, `ParentModule`, `TutorModule`, `CrmModule`), phía Frontend chia các cổng riêng biệt (`ClientPortal`, `TutorPortal`, `AdminPortal`).
   - Cấu trúc này cho phép hệ thống dễ dàng mở rộng thêm các tính năng nâng cao trong tương lai (ví dụ: tích hợp thanh toán tự động qua Webhook ngân hàng, tích hợp gửi tin nhắn Zalo ZNS / SMS Brandname, mở rộng nền tảng phòng học ảo Video Conference) mà không cần cấu trúc lại toàn bộ hệ thống.

### 3.6. Bảng tổng hợp các yêu cầu phi chức năng hệ thống
| Mã yêu cầu | Nhóm yêu cầu | Tiêu chí kỹ thuật đo lường | Tiêu chuẩn chất lượng cam kết |
| :---: | :--- | :--- | :--- |
| **NFR-01** | **Hiệu năng** | Thời gian phản hồi API thông thường | $\le 500$ ms |
| **NFR-02** | **Hiệu năng** | Thời gian thuật toán Smart Matching | $\le 1.000$ ms |
| **NFR-03** | **Hiệu năng** | Tải trang lần đầu (Initial Page Load) | $\le 2$ giây |
| **NFR-04** | **Hiệu năng** | Khả năng chịu tải đồng thời | $\ge 500$ người dùng đồng thời |
| **NFR-05** | **Bảo mật** | Mã hóa mật khẩu người dùng | Thuật toán `bcrypt` (Salt rounds = 10) |
| **NFR-06** | **Bảo mật** | Xác thực & Phân quyền cổng | Token chuẩn JWT + Phân quyền Strict RBAC |
| **NFR-07** | **Bảo mật** | Cơ chế chống "đi đêm" | Ẩn danh tuyệt đối SĐT & địa chỉ trước khi cọc |
| **NFR-08** | **Bảo mật** | Phòng chống tấn công mạng | Chống SQL Injection, XSS, Brute-force |
| **NFR-09** | **Tin cậy** | Độ sẵn sàng dịch vụ (Uptime) | $\ge 99.5\%$ (Hoạt động 24/7) |
| **NFR-10** | **Tin cậy** | Toàn vẹn dữ liệu giao dịch tài chính | 100% qua Database ACID Transactions |
| **NFR-11** | **Khả dụng** | Thiết kế giao diện đa thiết bị | Chuẩn Responsive Web Design (Desktop/Mobile) |
| **NFR-12** | **Tương thích** | Khả năng tương thích trình duyệt | Chrome, Edge, Safari, Firefox, Cốc Cốc |
