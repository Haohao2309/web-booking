# Hiệu ứng hover

Chỉ sửa `src/index.css`; không đổi API, route hay nghiệp vụ. Nhánh nối tiếp `fix/ui-layout`.

## Thay đổi
| Thành phần | Khi rê chuột |
| --- | --- |
| Nút chính, nút đỏ | Đậm màu, nhích lên 1px, có bóng; nhấn xuống thì về chỗ cũ |
| Nút phụ | Nền xanh nhạt, viền và chữ xanh (trước đây đổi hẳn sang xanh đậm) |
| "Đăng nhập" / "Đăng xuất" trên header | Nền xanh nhạt, chữ xanh (trước đây chữ đen trên nền xanh đậm, khó đọc) |
| Menu | Gạch chân chạy từ trái sang; mục đang mở luôn có gạch chân |
| Thẻ bấm được: khách sạn, loại phòng, điểm đến, đơn của tôi | Nổi lên 3px, viền xanh, bóng, tiêu đề xanh |
| Dòng trong bảng lễ tân / quản trị | Tô nền xanh nhạt; dòng cần chú ý tô cam đậm hơn |
| Ô nhập, lựa chọn thanh toán, danh sách tick, thông báo | Viền hoặc chữ xanh |

- Thẻ kết quả tìm kiếm, thẻ loại phòng và thẻ đơn giờ bấm được ở mọi vị trí, không chỉ ở nút/link.
- Thẻ chỉ để đọc (dịch vụ, tiện ích, gợi ý) không nổi lên, để không gây hiểu nhầm là bấm được.
- Màn hình cảm ứng không áp dụng (`@media (hover: hover)`); người bật "giảm chuyển động" không thấy chuyển động (`prefers-reduced-motion`).

## Kiểm tra
- Rê và bấm chuột thật trên trình duyệt với dữ liệu seed: header, menu, trang chủ, chi tiết khách sạn, bảng Phòng (quản trị), Đơn của tôi.
- `npm run lint`, `npm test` (45/45), `npm run build` đạt.
