# YouTube Skip ⏭

Tiện ích nhỏ cho Chrome / Edge / Cốc Cốc: khi YouTube đang chiếu quảng cáo, nó đợi nút **"Bỏ qua"** hiện ra (sau khi đếm ngược xong) rồi tự bấm, kèm thông báo nhỏ "⏭ Đã bỏ qua quảng cáo" trên video.

- Quảng cáo không có nút bỏ qua thì vẫn phải xem như bình thường (tiện ích không chặn quảng cáo).
- Chỉ chạy trên youtube.com, không gửi dữ liệu đi đâu.

## Cài đặt

Bấm đúp `Cai-dat.bat` (hoặc tự mở `chrome://extensions`) → bật **Chế độ dành cho nhà phát triển** (góc phải trên) → **Tải tiện ích đã giải nén** → chọn thư mục này.

Sửa file trong thư mục thì bấm nút ↻ của tiện ích trong `chrome://extensions` để nạp lại.

## Cách nó bỏ qua quảng cáo (bản 1.3.0)

YouTube chỉ nhận cú bấm chuột thật, không nhận cú bấm do tiện ích tạo ra. Vì vậy khi nút "Bỏ qua" hiện ra, tiện ích thử lần lượt ba cách:

1. Bấm nút như bình thường.
2. Nếu quảng cáo vẫn còn, tua quảng cáo tới cuối. Cách này hiệu quả khi quảng cáo đang phát, chỉ mất chưa tới nửa giây.
3. Nếu vẫn còn (ví dụ quảng cáo đang bị dừng hoặc đứng ở màn hình chờ), tiện ích dùng `chrome.debugger` để bấm thật vào đúng nút "Bỏ qua", rồi gỡ ra ngay. Trong tích tắc đó, Chrome hiện thanh thông báo kiểu *"YouTube Skip đã bắt đầu gỡ lỗi trình duyệt này"*. Đây là thông báo bình thường của Chrome: tiện ích chỉ bấm một cú vào nút, không đọc hay gửi dữ liệu gì.

Tiện ích không đụng vào video chính và không chặn quảng cáo không có nút "Bỏ qua".

Biểu tượng tiện ích (ghim lên thanh công cụ bằng nút hình mảnh ghép 🧩 → 📌):
- **ON** màu xanh: tiện ích đang canh quảng cáo trên tab này.
- **Số**: số quảng cáo đã bỏ qua ở tab này.
- Không có gì trên tab YouTube: tiện ích chưa chạy, hãy tải lại tab (F5).
