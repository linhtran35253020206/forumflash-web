# Quy Tắc Vận Hành Tự Động & Duy Trì Tiến Độ (Auto-Resume Protocol)

1. **Khởi động phiên (Bắt buộc):**
   - Trước khi viết code hay chạy lệnh, luôn đọc tệp `PROGRESS.md` ở thư mục gốc dự án để nắm rõ kiến trúc, các file đã sửa và xác định đúng đầu việc đang ở trạng thái `[/]` (đang làm dở) hoặc `[ ]` (chưa làm đầu tiên).

2. **Cập nhật liên tục (Checkpoint theo từng bước nhỏ):**
   - Không chờ làm xong toàn bộ tính năng lớn mới cập nhật. Ngay sau khi hoàn thành một file hoặc một chức năng con, phải cập nhật ngay tệp `PROGRESS.md`:
     - Đổi `[ ]` thành `[x]` cho việc đã xong, hoặc đánh dấu `[/]` nếu đang làm dở.
     - Cập nhật mục **Nhật ký bàn giao phiên** (ghi rõ tên file vừa sửa và bước tiếp theo cần làm) để phòng trường hợp hết quota đột ngột giữa chừng.

3. **Chế độ chạy tự động (Autonomous Mode):**
   - Khi được kích hoạt từ tính năng **Tự động hoá (Automation)**, tự động thực hiện tiếp công việc dựa trên `PROGRESS.md` mà không dừng lại hỏi xác nhận các bước trung gian.
   - Trong mỗi lượt chạy tự động, hoàn thành trọn vẹn 1–2 tác vụ nhỏ, kiểm tra đảm bảo không có lỗi cú pháp hoặc lỗi build, lưu trạng thái vào `PROGRESS.md` rồi kết thúc lượt chạy gọn gàng để tiết kiệm quota.