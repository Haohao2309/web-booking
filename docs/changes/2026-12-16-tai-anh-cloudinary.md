# Tải ảnh lên Cloudinary

Cần backend có `POST /api/v1/admin/images/upload-ticket` (API contract mục 19).

## Thay đổi
- **Ảnh phòng:** nút "Tải ảnh lên" (chọn nhiều ảnh), đặt ảnh đại diện, bỏ từng ảnh. Vẫn sửa được danh sách đường dẫn.
- **Dịch vụ, gợi ý:** nút tải ảnh và xem trước cạnh ô đường dẫn.
- Không bấm lưu được khi ảnh đang tải. Tải xong vẫn phải bấm lưu.

## File
- Thêm: `src/utils/imageUpload.js`, `src/features/admin/components/ImageUploadButton.jsx`, `tests/imageUpload.test.js`.
- Sửa: `RoomImagesPanel.jsx`, `RecordForm.jsx`, `src/api/adminApi.js`, `src/utils/admin.js`, `src/utils/operations.js`, `src/index.css`.

## Kiểm tra
- `npm run lint` sạch, `npm test` 48/48 đạt, `npm run build` thành công.
- Trình duyệt: lỗi từ Cloudinary thật (khóa giả) hiện đúng; tài khoản thật tải và lưu được ảnh phòng, ảnh gợi ý, ảnh phòng hiện ở trang khách sạn. Tải nhiều ảnh cùng lúc và form dịch vụ chỉ thử bằng phản hồi giả lập.
