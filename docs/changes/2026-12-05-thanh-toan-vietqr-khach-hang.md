# Thanh toán chuyển khoản VietQR và theo dõi hoàn tiền — khách hàng (frontend)

## 1. Thông tin

- Ngày: 05/12/2026
- Loại: chức năng mới (đợt 2: thanh toán, hoàn tiền, thông báo)
- Repository và nhánh: web-booking, `feature/payment-customer-ui`, tách từ `feature/booking-staff-ui`.
- Phụ thuộc: backend `api-booking` `feature/payment-customer-api` (merge backend trước).
- Vai trò: `CUSTOMER`. Giao diện đối soát của nhân viên ở PR `feature/payment-staff-ui`.
- Căn cứ: Figma 37a (chọn hình thức thanh toán), 37b (chuyển khoản qua mã QR), thiết kế 06 (hết hạn giữ, chờ đối soát), 13 (hoàn tiền đang xử lý).

## 2. Kết quả đã thực hiện

- Form đặt phòng: nút "Giữ phòng và thanh toán →"; tạo đơn xong chuyển tới bước thanh toán.
- `/bookings/:id/pay` (37a):
  - đếm ngược thời gian giữ phòng;
  - chọn thanh toán toàn bộ hoặc cọc 30% (số tiền từ server);
  - VietQR là phương thức duy nhất; VNPAY/MoMo/thẻ hiện "chưa hỗ trợ";
  - gửi kèm `Idempotency-Key`, bấm lặp không tạo yêu cầu mới; mở lại yêu cầu đang dở.
- `/bookings/:id/pay?payment=…` (37b):
  - vẽ mã VietQR từ chuỗi server trả về (thư viện `qrcode`), thông tin ngân hàng, nút chép;
  - hỏi server mỗi 5 giây; khi tiền về và đơn được xác nhận thì chuyển sang chi tiết đơn;
  - báo hết hạn, sai số tiền, tiền tới muộn; không bao giờ tự báo "đã thanh toán" từ trình duyệt.
- Chi tiết đơn: mục "Thanh toán" (đã trả, còn phải trả, giao dịch, hoàn tiền), nút "Thanh toán ngay" kèm thời gian giữ còn lại; thông báo sau khi trả tiền và sau khi hủy có hoàn tiền.

## 3. File đã thêm/sửa

| Repository | Đường dẫn file | Loại thay đổi | Vai trò |
| --- | --- | --- | --- |
| web-booking | src/features/booking/pages/PaymentPage.jsx | Thêm | Màn 37a và 37b |
| web-booking | src/features/booking/components/PaymentSummary.jsx | Thêm | Mục thanh toán/hoàn tiền trong chi tiết đơn (dùng chung với nhân viên) |
| web-booking | src/api/paymentApi.js | Thêm | Gọi API thanh toán |
| web-booking | src/utils/payment.js, tests/payment.test.js | Thêm | Đếm ngược, lựa chọn, trạng thái; 4 test |
| web-booking | src/hooks/useNow.js | Thêm | Đồng hồ cho đếm ngược |
| web-booking | src/features/booking/pages/BookingDetailPage.jsx | Sửa | Mục thanh toán, nút thanh toán, thông báo |
| web-booking | src/features/booking/pages/BookingFormPage.jsx | Sửa | Chuyển tới bước thanh toán |
| web-booking | src/routes/AppRoutes.jsx | Sửa | Route `/bookings/:id/pay` (CUSTOMER) |
| web-booking | src/index.css | Sửa | Kiểu cho màn thanh toán |
| web-booking | package.json, package-lock.json | Sửa | Thêm `qrcode` |

## 4. Kiểm tra

- `npm run lint`, `npm test` (32 test), `npm run build`: đạt.
- Trình duyệt với backend `feature/payment-staff-api` + PostgreSQL 18 tạm (V16, V17 chạy thành công):
  - đặt Deluxe 2 đêm 3.200.000 ₫ → chọn cọc 30% = 960.000 ₫ → mã QR và thông tin chuyển khoản đúng;
  - gửi webhook giả lập đúng mã và số tiền → trang tự chuyển sang chi tiết, đơn "Đã xác nhận", còn phải trả 2.240.000 ₫;
  - hủy đơn → hoàn tiền 960.000 ₫ "Đang hoàn tiền";
  - mở lại trang QR của đơn đã hủy không báo nhầm "đã xác nhận";
  - 375px không cuộn ngang.

## 5. Giới hạn

- Mã QR chỉ quét được khi backend cấu hình tài khoản nhận thật; tự xác nhận cần webhook SePay.
- Chưa có cổng VNPAY/MoMo/thẻ, hóa đơn, gửi lại email.
