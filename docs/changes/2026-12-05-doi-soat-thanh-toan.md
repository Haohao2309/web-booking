# Đối soát thanh toán và hoàn tiền — lễ tân và quản trị (frontend)

## 1. Thông tin

- Ngày: 05/12/2026
- Loại: chức năng mới (đợt 2)
- Repository và nhánh: web-booking, `feature/payment-staff-ui`, tách từ `feature/payment-customer-ui`.
- Phụ thuộc: backend `api-booking` `feature/payment-staff-api` (merge backend trước).
- Vai trò: `ADMIN` (ghi nhận tiền), `RECEPTIONIST` (chỉ xem).

## 2. Kết quả đã thực hiện

- `/reception/payments` (menu "Đối soát", thay mục dự kiến "Đối soát thanh toán" trong menu quản trị):
  - tab Thanh toán: mặc định chỉ khoản cần xử lý (sai số tiền, tới muộn, thừa); tìm theo mã thanh toán/mã đơn/email; lọc trạng thái;
  - tab Hoàn tiền: mặc định yêu cầu đang hoàn;
  - ADMIN: "Ghi nhận tiền" (mã giao dịch trên sao kê), "Hoàn tiền" (lý do), "Đã chuyển trả" (mã giao dịch chuyển trả); mỗi thao tác mở ô nhập rồi mới gửi;
  - lễ tân thấy dữ liệu nhưng không có nút; server vẫn chặn.
- Trang xử lý đơn của nhân viên hiện mục Thanh toán/Hoàn tiền (dùng chung với khách).
- Bộ lọc nằm trên URL.

## 3. File đã thêm/sửa

| Repository | Đường dẫn file | Loại thay đổi | Vai trò |
| --- | --- | --- | --- |
| web-booking | src/features/reception/pages/PaymentDeskPage.jsx | Thêm | Màn đối soát |
| web-booking | src/utils/paymentDesk.js, tests/paymentDesk.test.js | Thêm | Bộ lọc URL, thao tác theo dòng, định dạng mã giao dịch; 4 test |
| web-booking | src/api/paymentApi.js | Sửa | 5 hàm cho quầy đối soát |
| web-booking | src/constants/navigation.js | Sửa | Menu "Đối soát" cho ADMIN/RECEPTIONIST; bỏ mục dự kiến |
| web-booking | src/routes/AppRoutes.jsx | Sửa | Route `/reception/payments` |
| web-booking | src/index.css | Sửa | Tab, ô thao tác |

## 4. Kiểm tra

- `npm run lint`, `npm test` (36 test), `npm run build`: đạt.
- Trình duyệt với backend + PostgreSQL 18 tạm:
  - đơn hết hạn giữ (job chạy thật) rồi webhook tới muộn → hiện trong "khoản cần xử lý";
  - ADMIN hoàn tiền → khoản rời hàng chờ, sang tab Hoàn tiền;
  - ADMIN ghi nhận đã chuyển trả có mã → khách thấy "Đã hoàn tiền" kèm mã;
  - 375px không cuộn ngang.

## 5. Giới hạn

- Chưa có xuất báo cáo đối soát; chưa đánh dấu hoàn tiền thất bại từ giao diện.
