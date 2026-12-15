# Sửa lỗi lệch nút và bố cục

Chỉ sửa giao diện; không đổi API, route hay nghiệp vụ. Không cần thay đổi backend.

## Lỗi và cách sửa
| Lỗi | Nguyên nhân | Sửa |
| --- | --- | --- |
| Nút trong bảng (Lễ tân, Buồng phòng, Đối soát, Quản trị) lệch hàng, đường kẻ gãy, hàng cao gấp đôi | `display: grid` đặt trên thẻ `<td>` | Nút nằm trong `<div class="row-buttons">` (một hàng, cỡ nhỏ) |
| Nút "Giữ phòng và thanh toán" đè lên chữ; giá dịch vụ đè tên | `.hint` có margin âm | Bỏ margin âm; chỉ ghi chú ngay dưới ô nhập mới sát lại |
| "In phiếu xác nhận" dính "Hủy đơn" | Thiếu khoảng cách giữa các nút trong khung bên phải | Khoảng cách chung cho nút trong `.stay-card`; nút cùng bề rộng |
| Nút "Tìm", "Làm mới" cao hơn ô nhập bên cạnh | Chiều cao khác nhau | Nút, ô nhập, ô chọn cùng `min-height: 46px` |
| Trang quản trị trống nửa phải; mở form thì cột nút bị khuất | Lưới luôn chia 2 cột | Chia 2 cột chỉ khi có form; dưới 1200px form nằm trên bảng |
| Bấm "Khách sạn" / "Sửa" như không có gì xảy ra | Bảng chọn mở cuối trang | Mở cạnh bảng và cuộn tới (`useReveal`) |
| Header rớt dòng lệch ở tablet, điện thoại; menu Quản trị tràn màn hình | Thiếu bố cục cho màn hình hẹp | Logo và tài khoản một hàng, menu hàng dưới |
| Nhãn trạng thái bị kéo giãn hoặc xuống dòng; tiêu đề dính sát thẻ; tiêu đề nhóm thanh toán vắt qua viền; chân trang hở | CSS thiếu | Sửa trong `index.css` |
| Trang đăng nhập có 2 link "Quên mật khẩu?" | Lặp | Giữ một |

## File
`src/index.css`, `src/hooks/useReveal.js` (mới), các trang trong `features/admin`, `features/reception`, `LoginPage.jsx`, `SearchHotelsPage.jsx` (nút "Tìm khách sạn →").

## Kiểm tra
- Dò tự động (nút lệch, đè nhau, tràn khung, xuống dòng) các trang khách hàng, lễ tân, quản trị ở 1440, 1280, 1024, 768 và 375px với dữ liệu seed, và xem ảnh chụp các trang chính.
- `npm run lint`, `npm test` (45/45), `npm run build` đạt.
