# ForumFlash IELTS (0 → 9.0+) Full-Stack Platform 🍡⚔️🎓

Website học tiếng Anh & luyện thi IELTS thực chiến lấy cảm hứng từ phương pháp **ForumFlash (Thầy Huy Forum – The Forum Center)**, xây dựng theo kiến trúc **Full-Stack chuẩn doanh nghiệp**:

- **Backend (`backend/`)**: **Java 17 + Spring Boot 3.4** (`Spring Security JWT`, `Spring Data JPA / Hibernate 6`, `BCrypt`, `Validation`, `JavaMail OTP`).
- **Database (`database/`)**: **Microsoft SQL Server 2022** (`ForumFlashDB`, lưu trữ chuẩn Unicode tiếng Việt `NVARCHAR`).
- **Frontend (`frontend/`)**: **React 19 + TypeScript + Vite + TailwindCSS v4** (Giao diện Song ngữ Việt/Anh, Light/Dark Mode, Web Speech TTS US/UK & Chấm phát âm Micro).

---

## 🌟 Tính năng cốt lõi

### 1. Lộ trình 7 Chặng từ Người mới (0) → IELTS 9.0+ chuẩn Huy Forum
1. **Chặng 1 (`Band 0 – 3.5` / A1)**: Khởi tạo Gốc rễ & Phản xạ Âm thanh IPA.
2. **Chặng 2 (`Band 3.5 – 4.5` / A2)**: Xây nền Ngữ cảnh & Chính tả IELTS Listening Part 1.
3. **Chặng 3 (`Band 4.5 – 5.5` / B1)**: Khung Câu phức & Ngôn ngữ Biểu đồ Writing Task 1.
4. **Chặng 4 (`Band 6.0 – 6.5` / B2)**: Bứt phá Academic Collocations & Phá bẫy Distractors.
5. **Chặng 5 (`Band 7.0 – 7.5` / C1)**: Chuỗi Paraphrasing Vàng Huy Forum (`reduce → alleviate → mitigate`) & Mệnh đề Phân từ.
6. **Chặng 6 (`Band 8.0 – 8.5` / C1+)**: Tư duy Phản biện (Hedging & Counter-argument) & Danh từ hóa.
7. **Chặng 7 (`Band 9.0+ Mastery` / C2)**: Tinh hoa Học thuật 9.0+ — Từ vựng trừu tượng đa tầng & Đảo ngữ học thuật.

### 2. Nghiệp vụ Tài khoản thực tế lưu trên SQL Server
- **Đăng ký / Đăng nhập / Đăng xuất** bảo mật bằng **JWT Bearer Token** & mã hóa mật khẩu **BCrypt**.
- **Quên mật khẩu (Forgot Password)**: Sinh mã xác thực **OTP 6 chữ số** lưu bảng `password_reset_tokens` trong SQL Server (hiệu lực 15 phút) để đặt lại mật khẩu mới.
- **Đổi mật khẩu (Change Password)**, cập nhật hồ sơ, mục tiêu Band IELTS và **đồng bộ tự động tiến độ SRS Flashcard, Chuỗi học (Streak), Khu vườn Mochi** vào SQL Server.

### 3. Đấu Trường Đối Kháng PvP 1 vs 1 (Phong cách Kahoot — Tập trung Listening & Writing)
- **3 Chế độ vào trận**:
  - 🔑 **Tạo Phòng 1v1 bằng Mã PIN 6 số** (như Kahoot) để so tài trực tiếp giữa 2 người chơi thật.
  - 🔥 **Ghép trận nhanh trực tuyến (Quick Matchmaking)**.
  - 🤖 **Đấu ngay 1v1 với Đối thủ AI theo cấp Band** (`Band 6.5`, `Band 7.5`, `Band 9.0`).
- **2 Hình thức câu hỏi phát triển chuyên sâu Listening & Writing**:
  - **Trắc nghiệm tốc độ 4 ô màu Kahoot (`▲ ◆ ● ■`)**: Phá bẫy đổi ý phút chót trong IELTS Listening & chọn câu nâng cấp Writing Band 8.5–9.0 chuẩn ngữ cảnh.
  - **Điền từ chính xác vào ô trống (`Fill-in-the-Blank`)**: Nghe băng ghi âm IELTS Listening chép chính tả (Dictation) & điền Academic Collocations cho Writing Task 1/Task 2.
- Tính điểm tốc độ + chuỗi Combo, cập nhật **hệ số ELO** từ `Bronze` lên `Challenger 9.0`.

### 4. Bảng Xếp Hạng Trực Tuyến (Live SQL Server Leaderboards)
- ⚔️ **Bảng xếp hạng Đối kháng PvP 1v1** (ELO Rating & Tỷ lệ thắng).
- 🔥 **Bảng xếp hạng Chuỗi ngày học bền bỉ** (Active Streak & Best Streak).
- ⚡ **Bảng xếp hạng Học lực** (Tổng XP & Số từ vựng thành thạo).

### 5. Cổng Quản Trị Admin (`ROLE_ADMIN`)
- Thống kê tổng quan hệ thống & biểu đồ phân bổ học viên theo Band IELTS.
- Quản lý người dùng: Khóa / Mở khóa tài khoản, Phân quyền `USER` / `ADMIN`, Đặt lại mật khẩu, Xóa tài khoản.
- Quản lý trực tiếp **Bộ chủ đề Từ vựng, Thẻ Flashcard (0 → 9.0+)** và **Ngân hàng Đề PvP Listening & Writing** trên SQL Server.

---

## 🔐 Tài khoản khởi tạo sẵn trong SQL Server

| Vai trò | Email / Username | Mật khẩu | Ghi chú |
| :--- | :--- | :--- | :--- |
| **Quản trị viên (Admin)** | `admin@forumflash.vn` (`admin`) | `Admin@123` | Toàn quyền truy cập tab **Quản trị Admin** |
| **Học viên mẫu** | `hocvien@forumflash.vn` (`hocvien`) | `User@123` | Trải nghiệm học tập & đấu PvP 1v1 |

---

## 🚀 Hướng dẫn khởi chạy dự án

1. **Khởi tạo SQL Server** (chỉ cần chạy 1 lần nếu máy mới clone từ Git):
   - Mở SSMS hoặc dùng `sqlcmd` chạy tệp `database/ForumFlashDB_Setup.sql` trên SQL Server (`localhost:1433`).
2. **Chạy toàn bộ hệ thống (1 cú nhấp chuột trên Windows)**:
   ```bat
   start-all.bat
   ```
   Hoặc chạy riêng từng phần:
   - Backend (`http://localhost:8080`): chạy `start-backend.bat` (hoặc `cd backend && mvn spring-boot:run`)
   - Frontend (`http://localhost:5173`): chạy `start-frontend.bat` (hoặc `cd frontend && npm install && npm run dev`)
