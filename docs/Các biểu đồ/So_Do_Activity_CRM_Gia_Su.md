# BỘ SƠ ĐỒ HOẠT ĐỘNG (ACTIVITY DIAGRAM — SWIMLANE) HỆ THỐNG CRM GIA SƯ
## 16 LUỒNG NGHIỆP VỤ CHÍNH ĐỒNG BỘ 7 PHÂN HỆ (CHUẨN UML 2.0 ĐEN TRẮNG)

> **Nguồn sự thật:** Phân tích ngược 100% từ mã nguồn `crm-gia-su` và đồng bộ chặt với [Dac_Ta_Chi_Tiet_Use_Case_CRM_Gia_Su.md](Dac_Ta_Chi_Tiet_Use_Case_CRM_Gia_Su.md) và [So_Do_Sequence_CRM_Gia_Su.md](So_Do_Sequence_CRM_Gia_Su.md).  
> **File tổng hợp draw.io (16 trang Swimlane đen trắng):** [CRM_Activity_16_Luong_Chinh.drawio](drawio/activity/CRM_Activity_16_Luong_Chinh.drawio)

---

## BẢNG TỔNG HỢP 16 LUỒNG HOẠT ĐỘNG CHÍNH

| STT | Mã Luồng | Tên Sơ đồ Hoạt động | Phân hệ | Làn phân vai (Swimlanes) | File draw.io |
| :-: | :---: | :--- | :--- | :--- | :--- |
| 1 | `ACT-01-01` | ĐĂNG KÝ TÀI KHOẢN VÀ XÁC THỰC OTP EMAIL | 01. Quản lý xác thực và tài khoản | Khách vãng lai \| Hệ thống CRM \| Email SMTP | [ACT_01_01_Dang_Ky_Tai_Khoan_Va_Xac_Thuc_OTP.drawio](drawio/activity/01_Xac_Thuc_Va_Tai_Khoan/ACT_01_01_Dang_Ky_Tai_Khoan_Va_Xac_Thuc_OTP.drawio) |
| 2 | `ACT-01-02` | ĐĂNG NHẬP PHÂN CỔNG VÀ KHÔI PHỤC MẬT KHẨU | 01. Quản lý xác thực và tài khoản | Người dùng (PH / GS / Admin) \| Hệ thống CRM \| Email SMTP | [ACT_01_02_Dang_Nhap_Phan_Cong_Va_Khoi_Phuc_Mat_Khau.drawio](drawio/activity/01_Xac_Thuc_Va_Tai_Khoan/ACT_01_02_Dang_Nhap_Phan_Cong_Va_Khoi_Phuc_Mat_Khau.drawio) |
| 3 | `ACT-02-01` | QUẢN LÝ HỒ SƠ CON (XÓA MỀM) VÀ KHÓA TÀI KHOẢN | 02. Quản lý hồ sơ người dùng và KYC | Phụ huynh \| Hệ thống CRM \| Quản trị viên | [ACT_02_01_Quan_Ly_Ho_So_Con_Va_Khoa_Mo_Tai_Khoan.drawio](drawio/activity/02_Ho_So_Nguoi_Dung_Va_KYC/ACT_02_01_Quan_Ly_Ho_So_Con_Va_Khoa_Mo_Tai_Khoan.drawio) |
| 4 | `ACT-02-02` | NỘP HỒ SƠ VÀ THẨM ĐỊNH KYC GIA SƯ LẦN ĐẦU | 02. Quản lý hồ sơ người dùng và KYC | Gia sư \| Hệ thống CRM \| Quản trị viên | [ACT_02_02_Nop_Ho_So_Va_Tham_Dinh_KYC_Lan_Dau.drawio](drawio/activity/02_Ho_So_Nguoi_Dung_Va_KYC/ACT_02_02_Nop_Ho_So_Va_Tham_Dinh_KYC_Lan_Dau.drawio) |
| 5 | `ACT-02-03` | CẬP NHẬT HỒ SƠ HẬU KYC (MAKER-CHECKER) | 02. Quản lý hồ sơ người dùng và KYC | Gia sư (Maker) \| Hệ thống CRM \| Quản trị viên (Checker) | [ACT_02_03_Cap_Nhat_Ho_So_Hau_KYC_Maker_Checker.drawio](drawio/activity/02_Ho_So_Nguoi_Dung_Va_KYC/ACT_02_03_Cap_Nhat_Ho_So_Hau_KYC_Maker_Checker.drawio) |
| 6 | `ACT-03-01` | ĐĂNG YÊU CẦU TÌM GIA SƯ VÀ KIỂM DUYỆT ĐĂNG TIN | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | Phụ huynh \| Hệ thống CRM \| Quản trị viên | [ACT_03_01_Dang_Yeu_Cau_Tim_Gia_Su_Va_Kiem_Duyet_Tin.drawio](drawio/activity/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/ACT_03_01_Dang_Yeu_Cau_Tim_Gia_Su_Va_Kiem_Duyet_Tin.drawio) |
| 7 | `ACT-03-02` | ỨNG TUYỂN, SMART MATCHING 5 TIÊU CHÍ VÀ PHỤ HUYNH DUYỆT | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | Gia sư \| Hệ thống CRM \| Quản trị viên \| Phụ huynh | [ACT_03_02_Ung_Tuyen_Smart_Matching_Va_Phu_Huynh_Duyet.drawio](drawio/activity/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/ACT_03_02_Ung_Tuyen_Smart_Matching_Va_Phu_Huynh_Duyet.drawio) |
| 8 | `ACT-03-03` | NỘP CỌC VIETQR 40% VÀ ĐỐI SOÁT MỞ KHÓA LIÊN HỆ | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | Gia sư \| Hệ thống CRM & VietQR \| Quản trị viên | [ACT_03_03_Nop_Coc_VietQR_Va_Doi_Soat_Mo_Khoa_Lien_He.drawio](drawio/activity/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/ACT_03_03_Nop_Coc_VietQR_Va_Doi_Soat_Mo_Khoa_Lien_He.drawio) |
| 9 | `ACT-03-04` | DẠY THỬ, CHỐT LỚP 2 CHIỀU VÀ PHÂN XỬ DẠY THỬ | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | Phụ huynh \| Gia sư \| Hệ thống CRM \| Quản trị viên | [ACT_03_04_Thoa_Thuan_Day_Thu_Chot_Lop_Va_Phan_Xu.drawio](drawio/activity/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/ACT_03_04_Thoa_Thuan_Day_Thu_Chot_Lop_Va_Phan_Xu.drawio) |
| 10 | `ACT-04-01` | THIẾT LẬP TKB, SINH LỊCH, ĐIỂM DANH VÀ SLA 48 GIỜ | 04. Quản lý lớp học, điểm danh và nghỉ bù | Quản trị viên \| Gia sư \| Hệ thống CRM \| Phụ huynh | [ACT_04_01_TKB_Sinh_Lich_Diem_Danh_Va_SLA_48h.drawio](drawio/activity/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/ACT_04_01_TKB_Sinh_Lich_Diem_Danh_Va_SLA_48h.drawio) |
| 11 | `ACT-04-02` | BÁO NGHỈ VÀ DUYỆT LỊCH HỌC BÙ / DẠY BÙ 2 CHIỀU | 04. Quản lý lớp học, điểm danh và nghỉ bù | Người gửi đơn (PH / GS) \| Hệ thống CRM \| Người duyệt đơn (GS / PH) | [ACT_04_02_Quy_Trinh_Bao_Nghi_Va_Duyet_Lich_Hoc_Bu.drawio](drawio/activity/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/ACT_04_02_Quy_Trinh_Bao_Nghi_Va_Duyet_Lich_Hoc_Bu.drawio) |
| 12 | `ACT-05-01` | BẢO HÀNH ĐỔI GIA SƯ VÀ ĐÓNG LỚP ĐỐI CHỨNG 3 BƯỚC | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | Phụ huynh \| Gia sư \| Hệ thống CRM \| Quản trị viên | [ACT_05_01_Bao_Hanh_Doi_Gia_Su_Va_Dong_Lop_3_Buoc.drawio](drawio/activity/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/ACT_05_01_Bao_Hanh_Doi_Gia_Su_Va_Dong_Lop_3_Buoc.drawio) |
| 13 | `ACT-05-02` | ĐÁNH GIÁ CHẤT LƯỢNG, KIỂM DUYỆT VÀ KHIẾU NẠI CA DẠY | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | Phụ huynh \| Hệ thống CRM \| Quản trị viên \| Gia sư | [ACT_05_02_Danh_Gia_Kiem_Duyet_Va_Khieu_Nai_Ca_Day.drawio](drawio/activity/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/ACT_05_02_Danh_Gia_Kiem_Duyet_Va_Khieu_Nai_Ca_Day.drawio) |
| 14 | `ACT-06-01` | XỬ LÝ PHIẾU HOÀN CỌC VIETQR, KHIẾU NẠI VÀ SLA 72 GIỜ | 06. Quản lý tài chính, ký quỹ và hoàn cọc | Hệ thống CRM & VietQR \| Quản trị viên \| Gia sư | [ACT_06_01_Xu_Ly_Phieu_Hoan_Coc_VietQR_Va_SLA_72h.drawio](drawio/activity/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/ACT_06_01_Xu_Ly_Phieu_Hoan_Coc_VietQR_Va_SLA_72h.drawio) |
| 15 | `ACT-06-02` | CẤU HÌNH VIETQR, ĐỐI SOÁT THÁNG VÀ XUẤT BÁO CÁO CSV | 06. Quản lý tài chính, ký quỹ và hoàn cọc | Quản trị viên \| Hệ thống CRM & VietQR \| Phụ huynh / Gia sư | [ACT_06_02_Cau_Hinh_VietQR_Doi_Soat_Thang_Va_Bao_Cao_CSV.drawio](drawio/activity/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/ACT_06_02_Cau_Hinh_VietQR_Doi_Soat_Thang_Va_Bao_Cao_CSV.drawio) |
| 16 | `ACT-07-01` | GIÁM SÁT KPI, SỨC KHỎE LỚP HỌC VÀ NHẬT KÝ AUDIT LOG | 07. Quản lý điều hành và nhật ký hệ thống | Quản trị viên \| Hệ thống CRM | [ACT_07_01_Giam_Sat_KPI_Suc_Khoe_Lop_Va_Audit_Log.drawio](drawio/activity/07_Dieu_Hanh_Va_Nhat_Ky/ACT_07_01_Giam_Sat_KPI_Suc_Khoe_Lop_Va_Audit_Log.drawio) |

---

# PHẦN 1: PHÂN HỆ 01. QUẢN LÝ XÁC THỰC VÀ TÀI KHOẢN

## 1. SƠ ĐỒ HOẠT ĐỘNG (ACT-01.1): ĐĂNG KÝ TÀI KHOẢN VÀ XÁC THỰC OTP EMAIL

- **File draw.io (Swimlane UML 2.0):** [ACT_01_01_Dang_Ky_Tai_Khoan_Va_Xac_Thuc_OTP.drawio](drawio/activity/01_Xac_Thuc_Va_Tai_Khoan/ACT_01_01_Dang_Ky_Tai_Khoan_Va_Xac_Thuc_OTP.drawio)
- **Các làn phân vai:** Khách vãng lai | Hệ thống CRM | Email SMTP

```mermaid
flowchart TD
    subgraph L0["Khách vãng lai"]
        n0(("Bắt đầu"))
        n1["Chọn vai trò (Phụ huynh / Gia sư), nhập thông tin & bấm Gửi OTP"]
        n3["Xem cảnh báo lỗi & sửa thông tin"]
        n6["Nhập mã OTP 6 chữ số & bấm Xác nhận đăng ký"]
        n10["Nhận thông báo đăng ký thành công & vào Cổng tương ứng"]
        n11((("Kết thúc")))
    end
    subgraph L1["Hệ thống CRM"]
        n2{"Email chưa tồn tại & dữ liệu hợp lệ?"}
        n4["Sinh mã OTP 6 chữ số (hạn 5 phút, chờ gửi lại 60s)"]
        n7{"OTP đúng, còn hạn 5p & sai ≤ 5 lần?"}
        n8["Hủy OTP (nếu hết hạn/quá 5 lần) & báo lỗi OTP"]
        n9["Tạo Tài khoản & Hồ sơ (Gia sư khởi điểm Karma = 100)"]
    end
    subgraph L2["Email SMTP"]
        n5["Gửi email chứa mã OTP tới hộp thư"]
    end
    n0 --> n1
    n1 --> n2
    n2 -->|"[Không]"| n3
    n3 -->|"Nhập lại"| n1
    n2 -->|"[Hợp lệ]"| n4
    n4 --> n5
    n5 --> n6
    n6 --> n7
    n7 -->|"[Sai / Quá hạn]"| n8
    n8 -->|"Gửi lại OTP (sau 60s)"| n4
    n7 -->|"[Hợp lệ]"| n9
    n9 --> n10
    n10 --> n11
    classDef term fill:#000000,stroke:#000000,color:#ffffff;
    classDef act fill:#ffffff,stroke:#000000,color:#000000;
    class n0,n11 term;
    class n1,n2,n3,n4,n5,n6,n7,n8,n9,n10 act;
```

## 2. SƠ ĐỒ HOẠT ĐỘNG (ACT-01.2): ĐĂNG NHẬP PHÂN CỔNG VÀ KHÔI PHỤC MẬT KHẨU

- **File draw.io (Swimlane UML 2.0):** [ACT_01_02_Dang_Nhap_Phan_Cong_Va_Khoi_Phuc_Mat_Khau.drawio](drawio/activity/01_Xac_Thuc_Va_Tai_Khoan/ACT_01_02_Dang_Nhap_Phan_Cong_Va_Khoi_Phuc_Mat_Khau.drawio)
- **Các làn phân vai:** Người dùng (PH / GS / Admin) | Hệ thống CRM | Email SMTP

```mermaid
flowchart TD
    subgraph L0["Người dùng (PH / GS / Admin)"]
        n0(("Bắt đầu"))
        n1{"Chọn Đăng nhập hay Quên mật khẩu?"}
        n2["Nhập Email & Mật khẩu tại đúng Cổng (Người dùng / Quản trị)"]
        n5["Truy cập bảng điều khiển làm việc"]
        n8["Nhập OTP, mật khẩu mới & xác nhận đặt lại"]
        n11((("Kết thúc")))
    end
    subgraph L1["Hệ thống CRM"]
        n3{"Đúng MK, đúng Cổng & TK không bị khóa?"}
        n4["Cấp phiên đăng nhập & điều hướng đúng Cổng vai trò"]
        n6["Kiểm tra Email & sinh mã OTP khôi phục (hạn 5 phút)"]
        n9{"OTP hợp lệ & 2 ô MK khớp?"}
        n10["Cập nhật mật khẩu mã hóa & hủy mã OTP đã dùng"]
    end
    subgraph L2["Email SMTP"]
        n7["Gửi email OTP khôi phục mật khẩu"]
    end
    n0 --> n1
    n1 -->|"[Đăng nhập]"| n2
    n1 -->|"[Quên mật khẩu]"| n6
    n2 --> n3
    n3 -->|"[Sai / Sai cổng / Bị khóa]"| n2
    n3 -->|"[Hợp lệ]"| n4
    n4 --> n5
    n5 --> n11
    n6 --> n7
    n7 --> n8
    n8 --> n9
    n9 -->|"[OTP sai / hết hạn]"| n8
    n9 -->|"[Hợp lệ]"| n10
    n10 --> n11
    classDef term fill:#000000,stroke:#000000,color:#ffffff;
    classDef act fill:#ffffff,stroke:#000000,color:#000000;
    class n0,n11 term;
    class n1,n2,n3,n4,n5,n6,n7,n8,n9,n10 act;
```


---

# PHẦN 2: PHÂN HỆ 02. QUẢN LÝ HỒ SƠ NGƯỜI DÙNG VÀ KYC

## 3. SƠ ĐỒ HOẠT ĐỘNG (ACT-02.1): QUẢN LÝ HỒ SƠ CON (XÓA MỀM) VÀ KHÓA TÀI KHOẢN

- **File draw.io (Swimlane UML 2.0):** [ACT_02_01_Quan_Ly_Ho_So_Con_Va_Khoa_Mo_Tai_Khoan.drawio](drawio/activity/02_Ho_So_Nguoi_Dung_Va_KYC/ACT_02_01_Quan_Ly_Ho_So_Con_Va_Khoa_Mo_Tai_Khoan.drawio)
- **Các làn phân vai:** Phụ huynh | Hệ thống CRM | Quản trị viên

```mermaid
flowchart TD
    subgraph L0["Phụ huynh"]
        n0(("Bắt đầu"))
        n1["Thêm / Sửa thông tin con (Tên, Ngày sinh, Khối, Học lực)"]
        n4["Chọn Xóa mềm hồ sơ con không còn nhu cầu"]
    end
    subgraph L1["Hệ thống CRM"]
        n2{"Tên ≤ 100 ký tự & Tuổi từ 4–25?"}
        n3["Lưu hồ sơ học sinh thành công"]
        n5{"Không còn lớp & yêu cầu hoạt động?"}
        n6["Đánh dấu xóa mềm (deletedAt) & ẩn khỏi danh sách"]
        n8{"Không tự khóa mình & có lý do khóa?"}
        n9["Khóa TK, đồng bộ khóa Gia sư (nếu là GS) & ghi Audit Log"]
        n10((("Kết thúc")))
    end
    subgraph L2["Quản trị viên"]
        n7["Chọn Khóa tài khoản vi phạm & nhập lý do khóa"]
    end
    n0 --> n1
    n1 --> n2
    n2 -->|"[Không hợp lệ]"| n1
    n2 -->|"[Hợp lệ]"| n3
    n3 --> n4
    n4 --> n5
    n5 -->|"[Còn lớp / YC mở]"| n4
    n5 -->|"[Đủ điều kiện]"| n6
    n6 --> n10
    n7 --> n8
    n8 -->|"[Thiếu lý do]"| n7
    n8 -->|"[Hợp lệ]"| n9
    n9 --> n10
    classDef term fill:#000000,stroke:#000000,color:#ffffff;
    classDef act fill:#ffffff,stroke:#000000,color:#000000;
    class n0,n10 term;
    class n1,n2,n3,n4,n5,n6,n7,n8,n9 act;
```

## 4. SƠ ĐỒ HOẠT ĐỘNG (ACT-02.2): NỘP HỒ SƠ VÀ THẨM ĐỊNH KYC GIA SƯ LẦN ĐẦU

- **File draw.io (Swimlane UML 2.0):** [ACT_02_02_Nop_Ho_So_Va_Tham_Dinh_KYC_Lan_Dau.drawio](drawio/activity/02_Ho_So_Nguoi_Dung_Va_KYC/ACT_02_02_Nop_Ho_So_Va_Tham_Dinh_KYC_Lan_Dau.drawio)
- **Các làn phân vai:** Gia sư | Hệ thống CRM | Quản trị viên

```mermaid
flowchart TD
    subgraph L0["Gia sư"]
        n0(("Bắt đầu"))
        n1["Khai báo Cá nhân, Môn dạy, Lịch rảnh, Ảnh KYC & TK Ngân hàng"]
        n2["Bấm Gửi yêu cầu duyệt hồ sơ KYC"]
    end
    subgraph L1["Hệ thống CRM"]
        n3{"Đủ cả 3 phân mục KYC bắt buộc?"}
        n4["Chuyển trạng thái Chờ duyệt KYC & gửi thông báo Admin"]
        n7["Cập nhật Cần bổ sung, mở khóa sửa & gửi hướng dẫn cho GS"]
        n8["Cập nhật Đã duyệt KYC, kích hoạt Hoạt động & ghi Audit Log"]
        n9["Cập nhật Bị từ chối kèm lý do, thông báo GS & ghi Audit Log"]
        n10((("Kết thúc")))
    end
    subgraph L2["Quản trị viên"]
        n5["Mở chi tiết 3 phân mục & kiểm tra ảnh CCCD / Bằng cấp"]
        n6{"Kết quả thẩm định hồ sơ?"}
    end
    n0 --> n1
    n1 --> n2
    n2 --> n3
    n3 -->|"[Thiếu mục KYC]"| n1
    n3 -->|"[Đủ 3 mục]"| n4
    n4 --> n5
    n5 --> n6
    n6 -->|"[Yêu cầu bổ sung]"| n7
    n7 -->|"Sửa & nộp lại"| n1
    n6 -->|"[Phê duyệt]"| n8
    n6 -->|"[Từ chối kèm lý do]"| n9
    n9 --> n10
    n8 --> n10
    classDef term fill:#000000,stroke:#000000,color:#ffffff;
    classDef act fill:#ffffff,stroke:#000000,color:#000000;
    class n0,n10 term;
    class n1,n2,n3,n4,n5,n6,n7,n8,n9 act;
```

## 5. SƠ ĐỒ HOẠT ĐỘNG (ACT-02.3): CẬP NHẬT HỒ SƠ HẬU KYC (MAKER-CHECKER)

- **File draw.io (Swimlane UML 2.0):** [ACT_02_03_Cap_Nhat_Ho_So_Hau_KYC_Maker_Checker.drawio](drawio/activity/02_Ho_So_Nguoi_Dung_Va_KYC/ACT_02_03_Cap_Nhat_Ho_So_Hau_KYC_Maker_Checker.drawio)
- **Các làn phân vai:** Gia sư (Maker) | Hệ thống CRM | Quản trị viên (Checker)

```mermaid
flowchart TD
    subgraph L0["Gia sư (Maker)"]
        n0(("Bắt đầu"))
        n1["Chỉnh sửa thông tin cá nhân, môn dạy, lịch rảnh hoặc ảnh KYC"]
        n3{"Gửi duyệt hay Hủy bản nháp?"}
    end
    subgraph L1["Hệ thống CRM"]
        n2["Lưu Bản nháp thay đổi (giữ nguyên hồ sơ chính đang hoạt động)"]
        n4["Chuyển yêu cầu Chờ duyệt, khóa sửa tạm & thông báo Admin"]
        n5["Xóa bản nháp & bảo toàn hồ sơ đã duyệt hiện hành"]
        n8["Áp dụng đồng bộ Hồ sơ + Môn + Lịch trong 1 giao dịch & ghi Audit Log"]
        n9["Đánh dấu Từ chối kèm lý do, giữ nguyên bản cũ & ghi Audit Log"]
        n10((("Kết thúc")))
    end
    subgraph L2["Quản trị viên (Checker)"]
        n6["Đối chiếu chi tiết bản cũ – bản mới từng trường thay đổi"]
        n7{"Phê duyệt hay Từ chối?"}
    end
    n0 --> n1
    n1 --> n2
    n2 --> n3
    n3 -->|"[Gửi duyệt]"| n4
    n3 -->|"[Hủy nháp / Rút lại]"| n5
    n5 --> n10
    n4 --> n6
    n6 --> n7
    n7 -->|"[Phê duyệt]"| n8
    n7 -->|"[Từ chối]"| n9
    n8 --> n10
    n9 --> n10
    classDef term fill:#000000,stroke:#000000,color:#ffffff;
    classDef act fill:#ffffff,stroke:#000000,color:#000000;
    class n0,n10 term;
    class n1,n2,n3,n4,n5,n6,n7,n8,n9 act;
```


---

# PHẦN 3: PHÂN HỆ 03. QUẢN LÝ TUYỂN CHỌN, GHÉP LỚP VÀ DẠY THỬ

## 6. SƠ ĐỒ HOẠT ĐỘNG (ACT-03.1): ĐĂNG YÊU CẦU TÌM GIA SƯ VÀ KIỂM DUYỆT ĐĂNG TIN

- **File draw.io (Swimlane UML 2.0):** [ACT_03_01_Dang_Yeu_Cau_Tim_Gia_Su_Va_Kiem_Duyet_Tin.drawio](drawio/activity/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/ACT_03_01_Dang_Yeu_Cau_Tim_Gia_Su_Va_Kiem_Duyet_Tin.drawio)
- **Các làn phân vai:** Phụ huynh | Hệ thống CRM | Quản trị viên

```mermaid
flowchart TD
    subgraph L0["Phụ huynh"]
        n0(("Bắt đầu"))
        n1["Chọn hồ sơ con, nhập Môn, Khối, Lịch, Học phí & Yêu cầu GS"]
        n2{"Lưu bản nháp hay Gửi duyệt?"}
    end
    subgraph L1["Hệ thống CRM"]
        n3["Lưu trạng thái Bản nháp (có thể chỉnh sửa tiếp)"]
        n4{"Không trùng môn & lịch con?"}
        n5["Tính cọc 40%, chuyển Chờ duyệt & thông báo Admin"]
        n8["Công khai lên Bảng tin tuyển GS & ghi Audit Log"]
        n9["Đóng Từ chối kèm lý do (tự lập phiếu hoàn cọc nếu đã cọc)"]
        n10((("Kết thúc")))
    end
    subgraph L2["Quản trị viên"]
        n6["Kiểm tra tính đầy đủ & khả thi của yêu cầu"]
        n7{"Duyệt đăng tin hay Từ chối?"}
    end
    n0 --> n1
    n1 --> n2
    n2 -->|"[Lưu nháp]"| n3
    n3 -->|"Mở sửa & gửi"| n1
    n2 -->|"[Gửi duyệt]"| n4
    n4 -->|"[Trùng môn / lịch]"| n1
    n4 -->|"[Hợp lệ]"| n5
    n5 --> n6
    n6 --> n7
    n7 -->|"[Duyệt đăng tin]"| n8
    n7 -->|"[Từ chối]"| n9
    n9 --> n10
    n8 --> n10
    classDef term fill:#000000,stroke:#000000,color:#ffffff;
    classDef act fill:#ffffff,stroke:#000000,color:#000000;
    class n0,n10 term;
    class n1,n2,n3,n4,n5,n6,n7,n8,n9 act;
```

## 7. SƠ ĐỒ HOẠT ĐỘNG (ACT-03.2): ỨNG TUYỂN, SMART MATCHING 5 TIÊU CHÍ VÀ PHỤ HUYNH DUYỆT

- **File draw.io (Swimlane UML 2.0):** [ACT_03_02_Ung_Tuyen_Smart_Matching_Va_Phu_Huynh_Duyet.drawio](drawio/activity/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/ACT_03_02_Ung_Tuyen_Smart_Matching_Va_Phu_Huynh_Duyet.drawio)
- **Các làn phân vai:** Gia sư | Hệ thống CRM | Quản trị viên | Phụ huynh

```mermaid
flowchart TD
    subgraph L0["Gia sư"]
        n0(("Bắt đầu"))
        n1["Xem Bảng tin lớp tuyển & bấm Nộp đơn ứng tuyển"]
    end
    subgraph L1["Hệ thống CRM"]
        n2{"KYC + Hoạt động + Karma ≥ 40 + Không trùng lịch?"}
        n3["Lưu đơn ứng tuyển & thông báo Quản trị viên"]
        n6["Gán gia sư đề xuất, ẩn SĐT & gửi hồ sơ cho Phụ huynh"]
        n9["Gỡ gia sư đề xuất, lưu lý do & thông báo Admin Rematch"]
        n10["Chuyển sang Chờ gia sư nộp cọc 40% & gửi hướng dẫn VietQR"]
        n11((("Kết thúc")))
    end
    subgraph L2["Quản trị viên"]
        n4["Chạy gợi ý Smart Matching (5 tiêu chí / thang 100đ)"]
        n5["Chọn gia sư phù hợp & bấm Đề xuất gán cho yêu cầu"]
    end
    subgraph L3["Phụ huynh"]
        n7["Xem hồ sơ năng lực gia sư đề xuất"]
        n8{"Phụ huynh đồng ý chọn gia sư?"}
    end
    n0 --> n1
    n1 --> n2
    n2 -->|"[Không đạt điều kiện]"| n1
    n2 -->|"[Đạt điều kiện]"| n3
    n3 --> n4
    n4 --> n5
    n5 --> n6
    n6 --> n7
    n7 --> n8
    n8 -->|"[Từ chối kèm lý do]"| n9
    n9 -->|"Rematch GS khác"| n4
    n8 -->|"[Đồng ý chọn]"| n10
    n10 --> n11
    classDef term fill:#000000,stroke:#000000,color:#ffffff;
    classDef act fill:#ffffff,stroke:#000000,color:#000000;
    class n0,n11 term;
    class n1,n2,n3,n4,n5,n6,n7,n8,n9,n10 act;
```

## 8. SƠ ĐỒ HOẠT ĐỘNG (ACT-03.3): NỘP CỌC VIETQR 40% VÀ ĐỐI SOÁT MỞ KHÓA LIÊN HỆ

- **File draw.io (Swimlane UML 2.0):** [ACT_03_03_Nop_Coc_VietQR_Va_Doi_Soat_Mo_Khoa_Lien_He.drawio](drawio/activity/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/ACT_03_03_Nop_Coc_VietQR_Va_Doi_Soat_Mo_Khoa_Lien_He.drawio)
- **Các làn phân vai:** Gia sư | Hệ thống CRM & VietQR | Quản trị viên

```mermaid
flowchart TD
    subgraph L0["Gia sư"]
        n0(("Bắt đầu"))
        n1{"Đồng ý nhận lớp & nộp cọc?"}
        n4["Quét VietQR chuyển khoản, tải ảnh biên lai & bấm Xác nhận"]
    end
    subgraph L1["Hệ thống CRM & VietQR"]
        n2["Giải phóng lớp cho Admin & trừ -10 Karma (sau khi PH đã duyệt)"]
        n3["Sinh mã VietQR thu cọc 40% theo TK ngân hàng trung tâm"]
        n5["Lưu biên lai, chuyển Chờ đối soát cọc & thông báo Admin"]
        n8["Từ chối biên lai kèm lý do & mở lại quyền tải biên lai cho GS"]
        n9["Ghi sổ ký quỹ, Mở khóa SĐT/địa chỉ PH & chuyển giai đoạn Dạy thử"]
        n10((("Kết thúc")))
    end
    subgraph L2["Quản trị viên"]
        n6["Phóng to ảnh biên lai & đối chiếu sao kê ngân hàng thực tế"]
        n7{"Đã nhận đủ tiền cọc hợp lệ?"}
    end
    n0 --> n1
    n1 -->|"[Từ chối nhận lớp]"| n2
    n2 --> n10
    n1 -->|"[Nhận lớp]"| n3
    n3 --> n4
    n4 --> n5
    n5 --> n6
    n6 --> n7
    n7 -->|"[Từ chối biên lai]"| n8
    n8 -->|"Tải lại biên lai mới"| n4
    n7 -->|"[Xác nhận đã nhận cọc]"| n9
    n9 --> n10
    classDef term fill:#000000,stroke:#000000,color:#ffffff;
    classDef act fill:#ffffff,stroke:#000000,color:#000000;
    class n0,n10 term;
    class n1,n2,n3,n4,n5,n6,n7,n8,n9 act;
```

## 9. SƠ ĐỒ HOẠT ĐỘNG (ACT-03.4): DẠY THỬ, CHỐT LỚP 2 CHIỀU VÀ PHÂN XỬ DẠY THỬ

- **File draw.io (Swimlane UML 2.0):** [ACT_03_04_Thoa_Thuan_Day_Thu_Chot_Lop_Va_Phan_Xu.drawio](drawio/activity/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/ACT_03_04_Thoa_Thuan_Day_Thu_Chot_Lop_Va_Phan_Xu.drawio)
- **Các làn phân vai:** Phụ huynh | Gia sư | Hệ thống CRM | Quản trị viên

```mermaid
flowchart TD
    subgraph L0["Phụ huynh"]
        n0(("Bắt đầu"))
        n1["Đề xuất ngày giờ buổi dạy thử"]
        n4{"Phụ huynh đánh giá buổi thử?"}
        n5["Đề xuất thời khóa biểu cố định chính thức"]
    end
    subgraph L1["Gia sư"]
        n2{"Đồng ý lịch dạy thử?"}
        n3["Thực hiện dạy thử & gửi xác nhận kèm nhận xét buổi thử"]
        n6["Kiểm tra không trùng lịch & xác nhận mở lớp 2 chiều"]
    end
    subgraph L2["Hệ thống CRM"]
        n7["Tạo Lớp ACTIVE, +5 Karma (& lập phiếu hoàn cọc nếu giảm buổi)"]
        n10["Hoàn cọc 100% (giữ Karma) & mở lại bảng tin tuyển"]
        n11["Tịch thu cọc, trừ -15 Karma & mở lại bảng tin tuyển"]
        n12((("Kết thúc")))
    end
    subgraph L3["Quản trị viên"]
        n8["Đọc tường trình 2 bên & phân xử nguyên nhân thất bại"]
        n9{"Có phải lỗi từ phía Gia sư?"}
    end
    n0 --> n1
    n1 --> n2
    n2 -->|"[Đề xuất đổi giờ]"| n1
    n2 -->|"[Đồng ý chốt lịch]"| n3
    n3 --> n4
    n4 -->|"[ĐẠT]"| n5
    n5 --> n6
    n6 --> n7
    n7 --> n12
    n4 -->|"[KHÔNG ĐẠT kèm lý do]"| n8
    n8 --> n9
    n9 -->|"[Không lỗi GS]"| n10
    n9 -->|"[Lỗi GS]"| n11
    n10 --> n12
    n11 --> n12
    classDef term fill:#000000,stroke:#000000,color:#ffffff;
    classDef act fill:#ffffff,stroke:#000000,color:#000000;
    class n0,n12 term;
    class n1,n2,n3,n4,n5,n6,n7,n8,n9,n10,n11 act;
```


---

# PHẦN 4: PHÂN HỆ 04. QUẢN LÝ LỚP HỌC, ĐIỂM DANH VÀ NGHỈ BÙ

## 10. SƠ ĐỒ HOẠT ĐỘNG (ACT-04.1): THIẾT LẬP TKB, SINH LỊCH, ĐIỂM DANH VÀ SLA 48 GIỜ

- **File draw.io (Swimlane UML 2.0):** [ACT_04_01_TKB_Sinh_Lich_Diem_Danh_Va_SLA_48h.drawio](drawio/activity/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/ACT_04_01_TKB_Sinh_Lich_Diem_Danh_Va_SLA_48h.drawio)
- **Các làn phân vai:** Quản trị viên | Gia sư | Hệ thống CRM | Phụ huynh

```mermaid
flowchart TD
    subgraph L0["Quản trị viên"]
        n0(("Bắt đầu"))
        n1["Thiết lập / Điều chỉnh TKB cố định của lớp"]
    end
    subgraph L1["Gia sư"]
        n4["Thực hiện buổi dạy, điểm danh & ghi nhật ký bài học"]
    end
    subgraph L2["Hệ thống CRM"]
        n2{"Không trùng lịch HS & GS?"}
        n3["Lưu TKB & Sinh lịch buổi học theo tháng (chống trùng)"]
        n5{"Thời lượng 30–360p & bổ sung ≤ 48h?"}
        n6["Chuyển Chờ xác nhận, mở SLA 48h & thông báo PH"]
        n8["Chuyển Đã xác nhận & cộng vào bảng đối soát học phí tháng"]
        n9["Chuyển Đang khiếu nại (dừng SLA 48h) & cảnh báo Admin phân xử"]
        n10((("Kết thúc")))
    end
    subgraph L3["Phụ huynh"]
        n7{"Phản hồi của Phụ huynh trong 48h?"}
    end
    n0 --> n1
    n1 --> n2
    n2 -->|"[Trùng lịch]"| n1
    n2 -->|"[Hợp lệ]"| n3
    n3 --> n4
    n4 --> n5
    n5 -->|"[Sai khung giờ]"| n4
    n5 -->|"[Hợp lệ]"| n6
    n6 --> n7
    n7 -->|"[Xác nhận / Quá 48h]"| n8
    n7 -->|"[Gửi khiếu nại]"| n9
    n8 --> n10
    n9 --> n10
    classDef term fill:#000000,stroke:#000000,color:#ffffff;
    classDef act fill:#ffffff,stroke:#000000,color:#000000;
    class n0,n10 term;
    class n1,n2,n3,n4,n5,n6,n7,n8,n9 act;
```

## 11. SƠ ĐỒ HOẠT ĐỘNG (ACT-04.2): BÁO NGHỈ VÀ DUYỆT LỊCH HỌC BÙ / DẠY BÙ 2 CHIỀU

- **File draw.io (Swimlane UML 2.0):** [ACT_04_02_Quy_Trinh_Bao_Nghi_Va_Duyet_Lich_Hoc_Bu.drawio](drawio/activity/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/ACT_04_02_Quy_Trinh_Bao_Nghi_Va_Duyet_Lich_Hoc_Bu.drawio)
- **Các làn phân vai:** Người gửi đơn (PH / GS) | Hệ thống CRM | Người duyệt đơn (GS / PH)

```mermaid
flowchart TD
    subgraph L0["Người gửi đơn (PH / GS)"]
        n0(("Bắt đầu"))
        n1["Chọn buổi sắp tới, nhập lý do nghỉ & đề xuất giờ bù (tùy chọn)"]
    end
    subgraph L1["Hệ thống CRM"]
        n2{"Buổi Đã lên lịch tương lai & giờ bù không trùng?"}
        n3["Lưu đơn Chờ duyệt, gắn cờ báo muộn (<24h GS / <4h PH) & thông báo"]
        n6["Cập nhật Từ chối, giữ nguyên buổi học gốc & thông báo người gửi"]
        n7["Cập nhật Đã duyệt, hủy/dời buổi gốc (& tự tạo buổi bù nếu có)"]
        n8{"Gia sư báo nghỉ muộn < 24 giờ?"}
        n9["Tự động trừ -5 điểm Karma & ghi KarmaLog cho Gia sư"]
        n10((("Kết thúc")))
    end
    subgraph L2["Người duyệt đơn (GS / PH)"]
        n4["Xem lý do nghỉ & kiểm tra lịch học/dạy bù đề xuất"]
        n5{"Phê duyệt đơn báo nghỉ?"}
    end
    n0 --> n1
    n1 --> n2
    n2 -->|"[Không hợp lệ / Trùng]"| n1
    n2 -->|"[Hợp lệ]"| n3
    n3 --> n4
    n4 --> n5
    n5 -->|"[Từ chối]"| n6
    n6 --> n10
    n5 -->|"[Phê duyệt]"| n7
    n7 --> n8
    n8 -->|"[Đúng]"| n9
    n8 -->|"[Không]"| n10
    n9 --> n10
    classDef term fill:#000000,stroke:#000000,color:#ffffff;
    classDef act fill:#ffffff,stroke:#000000,color:#000000;
    class n0,n10 term;
    class n1,n2,n3,n4,n5,n6,n7,n8,n9 act;
```


---

# PHẦN 5: PHÂN HỆ 05. QUẢN LÝ BẢO HÀNH LỚP, ĐÁNH GIÁ VÀ KHIẾU NẠI

## 12. SƠ ĐỒ HOẠT ĐỘNG (ACT-05.1): BẢO HÀNH ĐỔI GIA SƯ VÀ ĐÓNG LỚP ĐỐI CHỨNG 3 BƯỚC

- **File draw.io (Swimlane UML 2.0):** [ACT_05_01_Bao_Hanh_Doi_Gia_Su_Va_Dong_Lop_3_Buoc.drawio](drawio/activity/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/ACT_05_01_Bao_Hanh_Doi_Gia_Su_Va_Dong_Lop_3_Buoc.drawio)
- **Các làn phân vai:** Phụ huynh | Gia sư | Hệ thống CRM | Quản trị viên

```mermaid
flowchart TD
    subgraph L0["Phụ huynh"]
        n0(("Bắt đầu"))
        n1["Bước 1: Gửi yêu cầu Đổi gia sư hoặc Hủy lớp kèm lý do"]
        n2{"Phụ huynh rút lại yêu cầu?"}
    end
    subgraph L1["Gia sư"]
        n4["Bước 2: Xem yêu cầu & chọn Đồng ý hoặc Phản đối (+ giải trình)"]
    end
    subgraph L2["Hệ thống CRM"]
        n3["Đóng đơn Đã rút (DISMISSED) & giữ lớp hoạt động bình thường"]
        n5["Lưu ý kiến đối chứng GS & tính mức hoàn cọc gợi ý theo buổi chưa dạy"]
        n8["Đóng đơn hòa giải & giữ lớp tiếp tục hoạt động"]
        n9["Đóng lớp CLOSED, hủy mềm buổi tương lai (+ mở YC tuyển mới nếu Đổi GS)"]
        n10["Trừ Karma (nếu lỗi GS) hoặc lập Phiếu hoàn cọc tỷ lệ (≤ cọc gốc) & ghi Audit Log"]
        n11((("Kết thúc")))
    end
    subgraph L3["Quản trị viên"]
        n6["Bước 3: Xem đối soát buổi học & phản hồi 2 bên"]
        n7{"Quyết định phân xử của Admin?"}
    end
    n0 --> n1
    n1 --> n2
    n2 -->|"[Rút lại]"| n3
    n3 --> n11
    n1 -->|"Chờ đối chứng"| n4
    n4 --> n5
    n5 --> n6
    n6 --> n7
    n7 -->|"[Hòa giải giữ lớp]"| n8
    n8 --> n11
    n7 -->|"[Duyệt đổi GS / Đóng lớp]"| n9
    n9 --> n10
    n10 --> n11
    classDef term fill:#000000,stroke:#000000,color:#ffffff;
    classDef act fill:#ffffff,stroke:#000000,color:#000000;
    class n0,n11 term;
    class n1,n2,n3,n4,n5,n6,n7,n8,n9,n10 act;
```

## 13. SƠ ĐỒ HOẠT ĐỘNG (ACT-05.2): ĐÁNH GIÁ CHẤT LƯỢNG, KIỂM DUYỆT VÀ KHIẾU NẠI CA DẠY

- **File draw.io (Swimlane UML 2.0):** [ACT_05_02_Danh_Gia_Kiem_Duyet_Va_Khieu_Nai_Ca_Day.drawio](drawio/activity/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/ACT_05_02_Danh_Gia_Kiem_Duyet_Va_Khieu_Nai_Ca_Day.drawio)
- **Các làn phân vai:** Phụ huynh | Hệ thống CRM | Quản trị viên | Gia sư

```mermaid
flowchart TD
    subgraph L0["Phụ huynh"]
        n0(("Bắt đầu"))
        n1{"Gửi Đánh giá GS hay Khiếu nại ca dạy?"}
        n2["Chấm 1–5 sao & viết nhận xét chất lượng gia sư"]
        n6["Gửi khiếu nại buổi học kèm lý do sai lệch"]
    end
    subgraph L1["Hệ thống CRM"]
        n3["Lưu đánh giá, tính lại sao TB (+2 Karma nếu 5★ lần đầu/lớp)"]
        n7["Đánh dấu buổi Đang khiếu nại & tạm dừng SLA 48h"]
        n10["Công nhận buổi Đã xác nhận (tính học phí tháng, giữ Karma)"]
        n11["Hủy buổi học (không tính phí), trừ -10 Karma & ghi Audit Log"]
        n12((("Kết thúc")))
    end
    subgraph L2["Quản trị viên"]
        n4["Kiểm duyệt: Ẩn/Hiện (tính lại sao), Ghim trang chủ & Phản hồi"]
        n8["Đối chiếu giờ điểm danh, nhật ký bài học & lý do khiếu nại"]
        n9{"Buổi dạy hợp lệ hay lỗi Gia sư?"}
    end
    subgraph L3["Gia sư"]
        n5["Xem đánh giá công khai & điểm sao trung bình mới"]
    end
    n0 --> n1
    n1 -->|"[Đánh giá GS]"| n2
    n2 --> n3
    n3 --> n4
    n4 --> n5
    n5 --> n12
    n1 -->|"[Khiếu nại ca dạy]"| n6
    n6 --> n7
    n7 --> n8
    n8 --> n9
    n9 -->|"[Hợp lệ]"| n10
    n9 -->|"[Lỗi Gia sư]"| n11
    n10 --> n12
    n11 --> n12
    classDef term fill:#000000,stroke:#000000,color:#ffffff;
    classDef act fill:#ffffff,stroke:#000000,color:#000000;
    class n0,n12 term;
    class n1,n2,n3,n4,n5,n6,n7,n8,n9,n10,n11 act;
```


---

# PHẦN 6: PHÂN HỆ 06. QUẢN LÝ TÀI CHÍNH, KÝ QUỸ VÀ HOÀN CỌC

## 14. SƠ ĐỒ HOẠT ĐỘNG (ACT-06.1): XỬ LÝ PHIẾU HOÀN CỌC VIETQR, KHIẾU NẠI VÀ SLA 72 GIỜ

- **File draw.io (Swimlane UML 2.0):** [ACT_06_01_Xu_Ly_Phieu_Hoan_Coc_VietQR_Va_SLA_72h.drawio](drawio/activity/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/ACT_06_01_Xu_Ly_Phieu_Hoan_Coc_VietQR_Va_SLA_72h.drawio)
- **Các làn phân vai:** Hệ thống CRM & VietQR | Quản trị viên | Gia sư

```mermaid
flowchart TD
    subgraph L0["Hệ thống CRM & VietQR"]
        n0(("Bắt đầu"))
        n1["Khởi tạo Phiếu hoàn cọc (Chờ chuyển khoản) & giải mã STK mặc định GS"]
        n2["Sinh mã VietQR hoàn tiền điền sẵn STK, số tiền & nội dung"]
        n4["Chuyển sang Đã chuyển khoản, mở đồng hồ SLA 72h & thông báo GS"]
        n6["Chuyển phiếu sang Hoàn tất & ghi Audit Log"]
        n7["Chuyển Đang khiếu nại (tạm dừng SLA 72h) & cảnh báo khẩn Admin"]
        n10((("Kết thúc")))
    end
    subgraph L1["Quản trị viên"]
        n3["Quét VietQR chuyển khoản, tải biên lai & Xác nhận đã chuyển"]
        n8["Đối chiếu sao kê ngân hàng & xử lý khiếu nại hoàn cọc"]
        n9{"Đã chuyển đúng & đủ tiền?"}
    end
    subgraph L2["Gia sư"]
        n5{"Phản hồi của Gia sư trong 72 giờ?"}
    end
    n0 --> n1
    n1 --> n2
    n2 --> n3
    n3 --> n4
    n4 --> n5
    n5 -->|"[Xác nhận / Quá 72h]"| n6
    n6 --> n10
    n5 -->|"[Khiếu nại chưa nhận]"| n7
    n7 --> n8
    n8 --> n9
    n9 -->|"[Đúng — Chốt Hoàn tất]"| n6
    n9 -->|"[Lỗi — Mở lại Chờ CK]"| n3
    classDef term fill:#000000,stroke:#000000,color:#ffffff;
    classDef act fill:#ffffff,stroke:#000000,color:#000000;
    class n0,n10 term;
    class n1,n2,n3,n4,n5,n6,n7,n8,n9 act;
```

## 15. SƠ ĐỒ HOẠT ĐỘNG (ACT-06.2): CẤU HÌNH VIETQR, ĐỐI SOÁT THÁNG VÀ XUẤT BÁO CÁO CSV

- **File draw.io (Swimlane UML 2.0):** [ACT_06_02_Cau_Hinh_VietQR_Doi_Soat_Thang_Va_Bao_Cao_CSV.drawio](drawio/activity/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/ACT_06_02_Cau_Hinh_VietQR_Doi_Soat_Thang_Va_Bao_Cao_CSV.drawio)
- **Các làn phân vai:** Quản trị viên | Hệ thống CRM & VietQR | Phụ huynh / Gia sư

```mermaid
flowchart TD
    subgraph L0["Quản trị viên"]
        n0(("Bắt đầu"))
        n1["Nhập thông tin Ngân hàng, STK, Chủ TK nhận cọc trung tâm"]
        n5["Mở Báo cáo & Ký quỹ, chọn kỳ lọc doanh thu cọc & sổ giao dịch"]
        n7{"Cần xuất tệp báo cáo CSV?"}
    end
    subgraph L1["Hệ thống CRM & VietQR"]
        n2["Sinh mã VietQR xem trước, lưu SystemSetting & ghi Audit Log"]
        n4["Tổng hợp buổi Đã xác nhận (khớp 3 bên) để PH trả trực tiếp cho GS"]
        n6["Tính tổng thu cọc, hoàn cọc, tịch thu & doanh thu ký quỹ ròng"]
        n8["Kết xuất dữ liệu giao dịch tài chính định dạng CSV tải xuống"]
        n9((("Kết thúc")))
    end
    subgraph L2["Phụ huynh / Gia sư"]
        n3["Chọn Tháng/Năm tra cứu Bảng đối soát học phí / thu nhập tháng"]
    end
    n0 --> n1
    n1 --> n2
    n2 --> n3
    n3 --> n4
    n4 --> n5
    n5 --> n6
    n6 --> n7
    n7 -->|"[Có — Xuất CSV]"| n8
    n7 -->|"[Không]"| n9
    n8 --> n9
    classDef term fill:#000000,stroke:#000000,color:#ffffff;
    classDef act fill:#ffffff,stroke:#000000,color:#000000;
    class n0,n9 term;
    class n1,n2,n3,n4,n5,n6,n7,n8 act;
```


---

# PHẦN 7: PHÂN HỆ 07. QUẢN LÝ ĐIỀU HÀNH VÀ NHẬT KÝ HỆ THỐNG

## 16. SƠ ĐỒ HOẠT ĐỘNG (ACT-07.1): GIÁM SÁT KPI, SỨC KHỎE LỚP HỌC VÀ NHẬT KÝ AUDIT LOG

- **File draw.io (Swimlane UML 2.0):** [ACT_07_01_Giam_Sat_KPI_Suc_Khoe_Lop_Va_Audit_Log.drawio](drawio/activity/07_Dieu_Hanh_Va_Nhat_Ky/ACT_07_01_Giam_Sat_KPI_Suc_Khoe_Lop_Va_Audit_Log.drawio)
- **Các làn phân vai:** Quản trị viên | Hệ thống CRM

```mermaid
flowchart TD
    subgraph L0["Quản trị viên"]
        n0(("Bắt đầu"))
        n1["Mở màn hình Tổng quan điều hành"]
        n4{"Có lớp cảnh báo Đỏ / Vàng cần can thiệp?"}
        n5["Mở Hồ sơ lớp 360 độ can thiệp sớm & hỗ trợ 2 bên"]
        n6["Mở Nhật ký hệ thống (Audit Log), lọc theo phân hệ / thời gian"]
        n8["Mở chi tiết đối chiếu giá trị trước – sau (hoặc Xuất CSV)"]
        n9((("Kết thúc")))
    end
    subgraph L1["Hệ thống CRM"]
        n2["Tổng hợp KPI thời gian thực, biểu đồ xu hướng & phễu ghép lớp"]
        n3["Phân loại Sức khỏe lớp học: Xanh (Ổn định), Vàng (Lưu ý), Đỏ (Rủi ro cao)"]
        n7["Truy vấn bản ghi kiểm toán bất biến (đã ẩn mật khẩu & STK)"]
    end
    n0 --> n1
    n1 --> n2
    n2 --> n3
    n3 --> n4
    n4 -->|"[Có cảnh báo]"| n5
    n5 --> n6
    n4 -->|"[Đều mức Xanh]"| n6
    n6 --> n7
    n7 --> n8
    n8 --> n9
    classDef term fill:#000000,stroke:#000000,color:#ffffff;
    classDef act fill:#ffffff,stroke:#000000,color:#000000;
    class n0,n9 term;
    class n1,n2,n3,n4,n5,n6,n7,n8 act;
```
