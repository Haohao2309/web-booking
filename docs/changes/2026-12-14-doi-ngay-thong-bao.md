# Đổi ngày lưu trú, thanh toán phần còn lại, thông báo, phiếu xác nhận (frontend)

## 1. Thông tin

- Ngày: 14/12/2026
- Loại: chức năng mới
- Repository và nhánh: web-booking, `feature/stay-customer-ui`, tách từ `feature/ops-staff-ui`. Merge sau PR vận hành khách sạn.
- Phụ thuộc: backend `api-booking` `feature/stay-customer-api` (merge backend trước).
- Vai trò: `CUSTOMER` (ô đổi ngày cũng có ở trang xử lý đơn của lễ tân).

## 2. Kết quả đã thực hiện

- Chi tiết đơn:
  - "Đổi ngày lưu trú": chọn ngày, xem giá mới theo giá hiện tại và phần hoàn/thu thêm, rồi xác nhận;
  - "Thanh toán phần còn lại" khi còn phải trả;
  - "In phiếu xác nhận".
- Trang thanh toán: chế độ trả phần còn lại (`BALANCE`) bằng mã QR.
- `/notifications` (menu "Thông báo" kèm số chưa đọc): danh sách, chỉ chưa đọc, đánh dấu đã đọc từng cái hoặc tất cả.
- `/bookings/:id/receipt`: phiếu xác nhận/biên nhận (khách, lưu trú, giá, thanh toán, hoàn tiền, chính sách); nút "In / Lưu PDF" dùng hộp thoại in của trình duyệt, khi in ẩn menu và nút.

## 3. File chính

| Repository | Đường dẫn file | Loại thay đổi | Vai trò |
| --- | --- | --- | --- |
| web-booking | src/features/booking/components/ChangeDatesBox.jsx | Thêm | Đổi ngày |
| web-booking | src/features/booking/pages/ReceiptPage.jsx | Thêm | Phiếu xác nhận |
| web-booking | src/features/notifications/pages/NotificationsPage.jsx, src/api/notificationApi.js | Thêm | Thông báo |
| web-booking | src/features/booking/pages/BookingDetailPage.jsx, PaymentPage.jsx | Sửa | Đổi ngày, phần còn lại, liên kết phiếu |
| web-booking | src/features/reception/pages/StaffBookingPage.jsx | Sửa | Đổi ngày cho lễ tân |
| web-booking | src/components/layout/Header.jsx, src/constants/navigation.js | Sửa | Số thông báo chưa đọc; menu Thông báo |
| web-booking | src/api/bookingApi.js, src/routes/AppRoutes.jsx, src/index.css | Sửa | API, route, kiểu in |
| web-booking | src/utils/stayChange.js, tests/stayChange.test.js, tests/navigation.test.js | Thêm/Sửa | Kiểm tra ngày, 2 test |

## 4. Kiểm tra

- `npm run lint`, `npm test` (44 test), `npm run build`: đạt.
- Trình duyệt với backend `feature/stay-customer-api` + PostgreSQL 18 tạm (dữ liệu seed, V18–V19 chạy thành công): xem mục kiểm tra trong PR.
