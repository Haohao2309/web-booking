# Quầy lễ tân — lễ tân và quản trị (giao diện)

## 1. Thông tin

- Ngày: 04/12/2026
- Loại: chức năng mới
- Repository và nhánh: web-booking, `feature/booking-staff-ui`, tách từ `feature/booking-customer-ui`. Merge sau PR giao diện đặt phòng khách hàng.
- Phụ thuộc: api-booking `feature/booking-staff-api` (contract mục 12). Merge backend trước.
- Vai trò: ADMIN, RECEPTIONIST.

## 2. Kết quả đã thực hiện

| Màn | Đường dẫn | Nội dung |
| --- | --- | --- |
| Quầy lễ tân | `/reception` | Bảng đơn của mọi khách sạn; tìm theo mã đơn/email; lọc trạng thái, khách sạn; sắp theo ngày nhận gần nhất hoặc đơn mới nhất; phân trang server; bộ lọc nằm trên URL |
| Xử lý đơn | `/reception/bookings/:id` | Chi tiết đơn (dùng chung khối hiển thị với khách), nút Xác nhận / Nhận phòng / Trả phòng theo `actions` server trả về, hủy hai bước bắt buộc lý do |

- Menu "Lễ tân" bật lại (nhánh khách hàng tạm để "đang phát triển").
- Sau mỗi thao tác hiển thị đơn server trả về; nếu người khác vừa đổi đơn (409) thì báo lỗi và tải lại.

## 3. File đã thêm/sửa

| Repository | Đường dẫn file | Loại thay đổi | Vai trò |
| --- | --- | --- | --- |
| web-booking | src/features/reception/pages/ReceptionPage.jsx | Thêm | Danh sách và bộ lọc |
| web-booking | src/features/reception/pages/StaffBookingPage.jsx | Thêm | Xử lý một đơn |
| web-booking | src/utils/reception.js | Thêm | Đọc/ghi bộ lọc URL, nút theo `actions` |
| web-booking | tests/reception.test.js | Thêm | 3 test |
| web-booking | src/api/bookingApi.js | Sửa | `list`, `confirm`, `checkIn`, `checkOut` |
| web-booking | src/routes/AppRoutes.jsx, src/constants/navigation.js | Sửa | Route lễ tân, bật menu |
| web-booking | src/index.css | Sửa | Bảng lễ tân |

## 4. Kiểm tra đã thực hiện

| Lệnh hoặc kịch bản | Môi trường | Kết quả |
| --- | --- | --- |
| `npm run lint`, `npm test`, `npm run build` | Local | Đạt, 28 test |
| Luồng trên trình duyệt | Vite + backend `feature/booking-staff-api` + PostgreSQL 18 tạm | Đạt |

Kịch bản trên trình duyệt:

- khách đặt An Hòa Standard nhận phòng hôm nay;
- lễ tân đăng nhập vào thẳng `/reception`, thấy 3 đơn;
- xác nhận → nhận phòng → trả phòng; mốc thời gian đủ 4 bước;
- trong database, các đêm được trả lại và `audit_events` có đủ 4 thao tác;
- hủy đơn bởi lễ tân: nút khóa khi chưa có lý do; hủy xong hiện lý do;
- 375px không cuộn ngang trang (bảng cuộn trong khung riêng).

## 5. Giới hạn

- Lễ tân thấy mọi khách sạn (chưa có phân công nhân viên–khách sạn ở backend).
- Chưa có thu tiền tại quầy, in hóa đơn, đổi phòng khi nhận phòng.

## 6. Triển khai

Merge sau backend `feature/booking-staff-api` và PR giao diện khách hàng. Rollback: revert nhánh.
