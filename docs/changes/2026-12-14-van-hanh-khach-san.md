# Vận hành khách sạn: phân công lễ tân, buồng phòng, phân phòng, catalog phụ (frontend)

## 1. Thông tin

- Ngày: 14/12/2026
- Loại: chức năng mới
- Repository và nhánh: web-booking, `feature/ops-staff-ui`, tách từ `main`.
- Phụ thuộc: backend `api-booking` `feature/ops-staff-api` (merge backend trước).
- Vai trò: `ADMIN`, `RECEPTIONIST`.

## 2. Kết quả đã thực hiện

- Quầy lễ tân, đối soát dùng danh sách khách sạn được phân công (`/api/v1/staff/hotels`); báo rõ khi lễ tân chưa được phân công.
- `/reception/housekeeping` (menu "Buồng phòng"): phòng của các khách sạn mình phụ trách, khách đang ở/đến/đi hôm nay, đổi Sạch/Cần dọn/Đang dọn, ghi chú; tô màu phòng có khách đến mà chưa sạch.
- Trang xử lý đơn: danh sách phòng của đơn kèm trạng thái buồng phòng, nút "Đổi phòng" chọn phòng trống cùng loại.
- Quản trị:
  - `/admin/amenities`, `/admin/services`, `/admin/suggestions`;
  - nút "Tiện ích" trên mỗi loại phòng, nút "Ảnh" trên mỗi phòng (nhập đường dẫn, xem trước);
  - nút "Khách sạn" trên tài khoản Lễ tân để phân công.

## 3. File chính

| Repository | Đường dẫn file | Loại thay đổi | Vai trò |
| --- | --- | --- | --- |
| web-booking | src/api/staffApi.js, src/api/adminApi.js | Thêm/Sửa | Gọi API mục 16 |
| web-booking | src/features/reception/pages/HousekeepingPage.jsx | Thêm | Buồng phòng |
| web-booking | src/features/reception/components/RoomMoves.jsx, NoHotels.jsx, useStaffHotels.js | Thêm | Đổi phòng, khách sạn của nhân viên |
| web-booking | src/features/reception/pages/ReceptionPage.jsx, StaffBookingPage.jsx | Sửa | Khách sạn được phân công; phòng của đơn |
| web-booking | src/features/admin/pages/AmenitiesAdminPage.jsx, ServicesAdminPage.jsx, SuggestionsAdminPage.jsx | Thêm | Catalog phụ |
| web-booking | src/features/admin/components/HotelRecordsPage.jsx, CheckListPanel.jsx, RoomImagesPanel.jsx | Thêm | Dùng chung cho trang quản trị |
| web-booking | src/features/admin/pages/RoomTypesAdminPage.jsx, RoomsAdminPage.jsx, AccountsAdminPage.jsx | Sửa | Tiện ích, ảnh, phân công |
| web-booking | src/utils/operations.js, src/utils/admin.js, tests/operations.test.js, tests/admin.test.js | Thêm/Sửa | Helper và 3 test mới |
| web-booking | src/constants/navigation.js, src/routes/AppRoutes.jsx, src/index.css | Sửa | Menu, route, kiểu |

## 4. Kiểm tra

- `npm run lint`, `npm test` (42 test), `npm run build`: đạt.
- Trình duyệt: xem mục kiểm tra chung trong PR.
