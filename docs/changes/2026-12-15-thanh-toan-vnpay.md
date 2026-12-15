# Thanh toán qua cổng VNPAY — giao diện khách hàng

Cần backend `api-booking` `feature/vnpay-api` (contract §18). Merge backend trước.

## Thay đổi
- Trang thanh toán (`/bookings/:id/pay`): chọn phương thức theo `payment.paymentMethods` của server — VNPAY (thẻ ATM / Visa / Mastercard / QR ngân hàng) và VietQR khi đã cấu hình; MoMo vẫn "Chưa hỗ trợ". Áp dụng cho toàn bộ, đặt cọc và phần còn lại.
- Chọn VNPAY → gọi `POST /bookings/{id}/payments` `{option, method:"VNPAY"}` → chuyển trình duyệt sang `payUrl`.
- Trang mới `/payments/vnpay/return` (public): chuyển nguyên query string VNPAY cho server kiểm tra chữ ký; thành công → chi tiết đơn ("Đã nhận thanh toán"); thất bại → lý do theo mã VNPAY và nút "Thanh toán lại".
- Chi tiết đơn: danh sách "Giao dịch thanh toán" ghi phương thức; "Mở lại mã QR" chỉ cho yêu cầu VietQR.

## File
| File | Loại |
| --- | --- |
| `src/api/paymentApi.js` | Sửa: `method`, `vnpayReturn` |
| `src/utils/payment.js` | Sửa: `methodChoices`, `vnpayMessage`, `vnpayPhase`, `METHOD_LABELS`; `openPayment` bỏ VNPAY |
| `src/features/booking/pages/PaymentPage.jsx` | Sửa: chọn phương thức, chuyển sang VNPAY |
| `src/features/booking/pages/VnpayReturnPage.jsx` | Thêm |
| `src/features/booking/components/PaymentSummary.jsx`, `ChangeDatesBox.jsx` | Sửa chữ |
| `src/routes/AppRoutes.jsx` | Sửa: route `payments/vnpay/return` |
| `tests/payment.test.js` | Thêm test VNPAY |

## Cấu hình
`VNPAY_RETURN_URL` ở backend phải trỏ về `<origin frontend>/payments/vnpay/return`.

## Kiểm tra
- `npm run lint`, `npm test` (45/45), `npm run build` đạt.
- Chạy thật với VNPAY sandbox: trả 250.000 ₫ bằng thẻ test NCB → về chi tiết đơn đã xác nhận; bấm hủy trên VNPAY → "Bạn đã hủy giao dịch", có nút thanh toán lại.
