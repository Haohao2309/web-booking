# Giao diện nhiều khách sạn theo Figma WBO

## 1. Thông tin

- Ngày: 01/12/2026
- Loại: sửa giao diện theo thiết kế (thay bản "một khách sạn" ngày 28/11 chưa phát hành)
- Repository và nhánh: web-booking, `feature/multi-hotel-ui` tách từ `main` (`72fb520`).
- Trạng thái: đã commit, mở PR
- Phụ thuộc: backend api-booking cùng đợt (contract mục 10: `/api/v1/hotels`, `/hotels/{id}`, `/hotels/{id}/room-types`, `/room-types/{id}`, `/destinations`). Merge backend trước.
- Căn cứ: Figma WBO đã sửa cho nhiều khách sạn (Page 1 màn 01, 02, 03, 03b, 04; header khách hàng Page 2).

## 2. Kết quả đã thực hiện

| Màn | Đường dẫn | Nội dung |
| --- | --- | --- |
| Header | – | Khách sạn · Điểm đến · Dịch vụ & tiện ích · Đơn của tôi · Thông báo (đang phát triển) · Lễ tân |
| Trang chủ (01) | `/` | Form điểm đến (gợi ý từ `/destinations`) + ngày (tùy chọn) + khách + phòng; điểm đến phổ biến; khách sạn nổi bật |
| Kết quả (02–03) | `/hotels` | Danh sách khách sạn theo điểm đến và kỳ lưu trú: địa chỉ, giờ nhận/trả, "N / M loại phòng phù hợp", giá từ, tạm tính; đủ trạng thái tải/rỗng/lỗi; phân trang server |
| Chi tiết khách sạn (03b) | `/hotels/:id` | Banner, form ngày/khách/phòng (ghi vào URL), chính sách, liên hệ, tiện ích, loại phòng còn bán cho cả kỳ, dịch vụ của khách sạn, địa điểm gần |
| Chi tiết phòng (04) | `/room-types/:id` | Breadcrumb có tên khách sạn; chính sách lấy theo khách sạn của loại phòng; link so sánh loại phòng cùng khách sạn |
| Điểm đến | `/destinations` | Thành phố, số khách sạn, giá thấp nhất; mở `/hotels?destination=` |
| Dịch vụ & tiện ích | `/services?hotelId=` | Chọn khách sạn; không chọn thì liệt kê dịch vụ mọi khách sạn kèm tên khách sạn |
| Tài khoản | `/account`, `/account/password` | Bỏ tên khách sạn ở dòng phụ, thay bằng "Tài khoản WBO" |

Link cũ `/rooms?…` chuyển sang `/hotels?…`, giữ nguyên tiêu chí; `/rooms/:id` về `/hotels`.

## 3. File đã thêm/sửa/xóa

| Repository | Đường dẫn file | Loại thay đổi | Vai trò |
| --- | --- | --- | --- |
| web-booking | src/features/home/pages/HomePage.jsx | Thêm | Trang chủ nhiều khách sạn |
| web-booking | src/features/catalog/pages/SearchHotelsPage.jsx | Thêm | Kết quả khách sạn |
| web-booking | src/features/catalog/pages/HotelDetailPage.jsx | Thêm | Chi tiết khách sạn + loại phòng |
| web-booking | src/features/catalog/pages/DestinationsPage.jsx | Thêm | Điểm đến |
| web-booking | src/features/catalog/pages/RoomTypeDetailPage.jsx | Thêm | Chi tiết loại phòng theo khách sạn |
| web-booking | src/features/catalog/pages/ServicesPage.jsx | Thêm | Dịch vụ theo khách sạn |
| web-booking | src/features/account/pages/ChangePasswordPage.jsx | Thêm | Đổi mật khẩu (frame 19) |
| web-booking | src/features/catalog/pages/SearchRoomsPage.jsx, RoomDetailPage.jsx, src/features/rooms/pages/RoomListPage.jsx | Xóa | Thay bằng các trang trên |
| web-booking | src/features/account/pages/AccountPage.jsx, src/features/catalog/pages/CatalogListPage.jsx | Sửa | Hồ sơ theo frame 18; chỉ còn địa điểm gần |
| web-booking | src/api/catalogApi.js, src/api/roomApi.js | Sửa | API mới; bỏ `locations` (backend không có) |
| web-booking | src/constants/index.js, src/constants/navigation.js | Sửa | Chính sách hủy, menu mới |
| web-booking | src/routes/AppRoutes.jsx | Sửa | Route mới, chuyển hướng link cũ |
| web-booking | src/utils/stay.js | Sửa | Thêm `destination`, `rooms` |
| web-booking | src/index.css | Sửa | Bảng màu xanh dương; style trang mới; responsive |
| web-booking | tests/navigation.test.js, tests/stay.test.js | Sửa | Menu mới, `destination` |

## 4. Kiểm tra đã thực hiện

| Lệnh hoặc kịch bản | Môi trường | Kết quả | Ghi chú |
| --- | --- | --- | --- |
| `npm test`, `npm run lint`, `npm run build` | Local | Đạt | 21 test |
| Luồng trên trình duyệt | Vite dev + backend nhánh này + PostgreSQL 18 tạm (ICU) nạp `scripts/dev/seed-catalog.sql` | Đạt | Xem bên dưới |

- Trang chủ: 3 điểm đến (Đà Nẵng 2 khách sạn) và 4 khách sạn nổi bật.
- Gõ "đà nẵng" → `/hotels` ra đúng 2 khách sạn Đà Nẵng.
- An Hòa ngày hôm nay+7 → +9, 3 khách: chỉ còn Family và Suite (Deluxe đã bán), tạm tính 2 đêm đúng; dịch vụ riêng của An Hòa.
- Chọn Family → breadcrumb "Trang chủ → Khách sạn → An Hòa → Chi tiết phòng", còn bán 2 phòng, chính sách theo khách sạn.
- Dịch vụ `?hotelId=` Sơn Trà: 3 dịch vụ và tiện ích của Sơn Trà.
- `/rooms?checkIn=…` chuyển sang `/hotels?checkIn=…`.
- 375px: trang chủ, kết quả, chi tiết khách sạn không cuộn ngang.

## 5. Giới hạn và việc còn lại

- Chưa có ảnh khách sạn riêng: ảnh bìa lấy ảnh loại phòng rẻ nhất có ảnh.
- Nút "Chọn phòng → Điền booking" vẫn chờ nhánh booking; màn chọn phương thức/QR (Figma 37a/37b) làm cùng nhánh thanh toán.
- Menu Thông báo, các màn quản trị khách sạn/giá/đối soát và cổng đối tác mới có thiết kế, chưa có API.
- Chưa tìm không dấu.

## 6. Triển khai

Merge sau backend. Rollback bằng revert nhánh này.
