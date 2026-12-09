# Đặt phòng — khách hàng (giao diện)

## 1. Thông tin

- Ngày: 04/12/2026
- Loại: chức năng mới
- Repository và nhánh: web-booking, `feature/booking-customer-ui`, tách từ `feature/multi-hotel-ui` (PR #12). Merge sau PR #12.
- Phụ thuộc: api-booking `feature/booking-customer-api` (contract mục 11). Merge backend trước.
- Vai trò: CUSTOMER. Giao diện lễ tân nằm ở nhánh `feature/booking-staff-ui`, tách từ nhánh này.

## 2. Kết quả đã thực hiện

| Màn | Đường dẫn | Nội dung |
| --- | --- | --- |
| Chi tiết loại phòng | `/room-types/:id` | Nút "Chọn phòng → Điền thông tin" bật khi đủ ngày, đủ phòng, không vượt sức chứa |
| Điền thông tin đặt phòng | `/book/:roomTypeId?checkIn&checkOut&guests&rooms` | Kỳ lưu trú, giờ nhận/trả, liên hệ lấy từ tài khoản, dịch vụ thêm của khách sạn, ghi chú, tạm tính, chính sách hủy |
| Đơn của tôi (Figma 44) | `/bookings` | Phân trang server, lọc trạng thái trên URL |
| Chi tiết đơn | `/bookings/:id` | Trạng thái màu, chi tiết giá theo phòng và dịch vụ, mốc thời gian, hạn hủy miễn phí theo giờ khách sạn, hủy hai bước có lý do |

- Gửi đơn kèm `Idempotency-Key`: bấm lại hoặc thử lại cùng nội dung dùng lại khóa cũ nên không tạo đơn trùng; đổi nội dung thì tạo khóa mới.
- Chưa đăng nhập: chuyển tới đăng nhập rồi quay lại đúng trang đặt phòng, giữ ngày và số khách (PrivateRoute giữ cả query).
- Menu Lễ tân tạm về "đang phát triển" vì trang lễ tân cũ gọi API không tồn tại; nhánh lễ tân bật lại.

## 3. File đã thêm/sửa

| Repository | Đường dẫn file | Loại thay đổi | Vai trò |
| --- | --- | --- | --- |
| web-booking | src/features/booking/pages/BookingFormPage.jsx | Thêm | Điền thông tin và gửi đơn |
| web-booking | src/utils/booking.js | Thêm | Tạm tính, body request, khóa chống gửi lặp, kiểm tra form |
| web-booking | tests/booking.test.js | Thêm | 4 test cho các hàm trên |
| web-booking | src/features/booking/pages/BookingListPage.jsx, BookingDetailPage.jsx, components/BookingCard.jsx | Sửa | Viết lại theo API mới |
| web-booking | src/api/bookingApi.js | Sửa | `/v1/bookings` |
| web-booking | src/features/catalog/pages/RoomTypeDetailPage.jsx | Sửa | Bật nút đặt phòng |
| web-booking | src/routes/AppRoutes.jsx, PrivateRoute.jsx | Sửa | Route `/book/:roomTypeId`; giữ query khi chuyển đăng nhập |
| web-booking | src/constants/index.js, navigation.js | Sửa | Nhãn trạng thái mới; Lễ tân tạm "đang phát triển" |
| web-booking | src/utils/formatDate.js | Sửa | `formatDateTime`, `formatTime` theo múi giờ |
| web-booking | src/index.css | Sửa | Style form, thẻ đơn, trạng thái, hủy |

## 4. Kiểm tra đã thực hiện

| Lệnh hoặc kịch bản | Môi trường | Kết quả |
| --- | --- | --- |
| `npm run lint`, `npm test`, `npm run build` | Local | Đạt, 25 test |
| Luồng trên trình duyệt | Vite + backend nhánh đặt phòng + PostgreSQL 18 tạm (đã chạy V15) | Đạt |

Kịch bản trên trình duyệt:

- chưa đăng nhập bấm "Chọn phòng" → đăng nhập → quay lại đúng form;
- An Hòa Family 2 đêm, 3 khách, 3 suất bữa sáng → đơn "Chờ xác nhận", tổng 4.450.000 ₫, phòng THU-AH-301 do server chọn;
- Đơn của tôi hiện đơn;
- hủy có lý do → "Đã hủy", hiện lý do và mốc hủy;
- 375px: form, danh sách, chi tiết không cuộn ngang.

## 5. Giới hạn

- Chưa có thanh toán (Figma 37a/37b) và hoàn tiền; chưa có thông báo.
- Tài khoản nhân viên mở `/book/...` sẽ nhận trang 403 (chỉ khách hàng đặt phòng).

## 6. Triển khai

Merge sau backend `feature/booking-customer-api` và PR #12 của repo này. Rollback: revert nhánh.
