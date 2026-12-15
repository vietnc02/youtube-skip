# YouTube Skip ⏭

Tiện ích nhỏ cho Chrome / Edge / Cốc Cốc: khi YouTube đang chiếu quảng cáo, nó đợi nút **"Bỏ qua"** hiện ra (sau khi đếm ngược xong) rồi tự bấm, kèm thông báo nhỏ "⏭ Đã bỏ qua quảng cáo" trên video.

- Quảng cáo không có nút bỏ qua thì vẫn phải xem như bình thường (tiện ích không chặn quảng cáo).
- Chỉ chạy trên youtube.com, không gửi dữ liệu đi đâu.

## Cài đặt

Bấm đúp `Cai-dat.bat` (hoặc tự mở `chrome://extensions`) → bật **Chế độ dành cho nhà phát triển** (góc phải trên) → **Tải tiện ích đã giải nén** → chọn thư mục này.

Sửa file trong thư mục thì bấm nút ↻ của tiện ích trong `chrome://extensions` để nạp lại.

## Cách nó bỏ qua quảng cáo (bản 1.4.1)

Khi nút "Bỏ qua" hiện ra, tiện ích dùng `chrome.debugger` để bấm một cú chuột thật vào đúng nút đó, rồi gỡ ra ngay. Với YouTube, cú bấm này giống hệt bạn tự bấm. Trong tích tắc đó, Chrome hiện thanh thông báo kiểu *"YouTube Skip đã bắt đầu gỡ lỗi trình duyệt này"*. Đây là thông báo bình thường của Chrome: tiện ích chỉ bấm một cú vào nút, không đọc hay gửi dữ liệu gì.

Khi bạn đang ở tab khác hoặc cửa sổ Chrome bị che, Chrome không nhận cú bấm chuột vào tab ẩn. Lúc đó tiện ích đặt focus vào nút "Bỏ qua" rồi nhấn phím Enter thật, nên quảng cáo vẫn được bỏ qua mà không cần quay lại tab.

Vì sao không bấm bằng JavaScript hay tua quảng cáo: YouTube phân biệt được cú bấm do script tạo ra (`isTrusted = false`) và việc tua quảng cáo tới cuối, rồi coi đó là trình chặn quảng cáo và hiện cảnh báo *"Trình chặn quảng cáo vi phạm Điều khoản dịch vụ của YouTube"*. Bản 1.3.0 dùng hai cách này nên bị cảnh báo; bản 1.4.0 đã bỏ hẳn.

Tiện ích không đụng vào video chính và không chặn quảng cáo không có nút "Bỏ qua".

Biểu tượng tiện ích (ghim lên thanh công cụ bằng nút hình mảnh ghép 🧩 → 📌):
- **ON** màu xanh: tiện ích đang canh quảng cáo trên tab này.
- **Số**: số quảng cáo đã bỏ qua ở tab này.
- Không có gì trên tab YouTube: tiện ích chưa chạy, hãy tải lại tab (F5).
