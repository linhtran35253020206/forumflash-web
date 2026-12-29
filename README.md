# LexiArena — Học Viện Từ Vựng Học Thuật IELTS (0 → 9.0+) & Đấu Trường 1v1

**LexiArena** là nền tảng học tiếng Anh học thuật và luyện thi IELTS toàn diện từ trình độ nền tảng (`Band 0 – 3.5` / CEFR `A1`) đến tinh thông (`Band 9.0+` / CEFR `C2`), kết hợp phương pháp lặp lại ngắt quãng 3D (**Spaced Repetition — SRS**), chuỗi Paraphrasing nâng Band và **Đấu trường Đối kháng 1 vs 1 thời gian thực** chuyên sâu hai kỹ năng **Listening & Writing**.

---

## Kiến trúc Hệ thống

- **Frontend (`frontend/`)**: **React 19 + TypeScript + Vite 8 + TailwindCSS v4**
  - Giao diện song ngữ **Việt / Anh (VI/EN)** chuyển đổi tức thì, hỗ trợ **Light / Dark Mode**, tùy chỉnh cỡ chữ và giọng đọc chuẩn **US / UK Accent** kèm luyện phát âm qua Micro.
  - Kiến trúc **Offline-first + Cloud Sync**: Học viên có thể học Flashcard, Ngữ pháp, chăm sóc Vườn Mochi và đấu thử 1v1 với Đối thủ AI ngay lập tức không cần đăng nhập; hoặc đăng nhập để đồng bộ đa thiết bị và đua Bảng xếp hạng ELO trực tuyến.
- **Cloud Serverless & Database (`supabase/`)**: **Supabase PostgreSQL (`ap-southeast-1`) + Edge Functions (`lexiarena-api`)**
  - Tối ưu hóa Bộ nhớ đệm tại Edge (**In-Isolate Hot Cache + CDN `stale-while-revalidate`**) và bật **Row Level Security (RLS)** trên toàn bộ bảng dữ liệu.
- **Enterprise Backend (`backend/`)**: **Java 17 + Spring Boot 3.4**
  - Hỗ trợ chạy độc lập với **SQL Server** hoặc kết nối qua **Supabase Transaction Pooler (`:6543` + HikariCP)**, xác thực **JWT HS256** và mã hóa mật khẩu **BCrypt**.

---

## Tính năng Cốt lõi

### 1. Lộ trình 7 Chặng IELTS 0 → 9.0+ (14 Bộ Chủ đề • 112+ Thẻ Học thuật • 7 Chuyên đề Ngữ pháp)
1. **Chặng 1 (`Band 0 – 3.5` / A1)**: Khởi tạo Gốc rễ, Phát âm IPA & Khung câu đơn.
2. **Chặng 2 (`Band 3.5 – 4.5` / A2)**: Xây nền Ngữ cảnh & Chính tả IELTS Listening Part 1.
3. **Chặng 3 (`Band 4.5 – 5.5` / B1)**: Khung Câu phức, Câu điều kiện & Ngôn ngữ Biểu đồ Writing Task 1.
4. **Chặng 4 (`Band 6.0 – 6.5` / B2)**: Academic Collocations, Bị động Khách quan & Phá bẫy Distractors.
5. **Chặng 5 (`Band 7.0 – 7.5` / C1)**: Chuỗi Paraphrasing Học thuật Vàng & Mệnh đề Phân từ rút gọn.
6. **Chặng 6 (`Band 8.0 – 8.5` / C1+)**: Danh từ hóa (Nominalization) & Ngôn ngữ Khách quan (Academic Hedging).
7. **Chặng 7 (`Band 9.0+` / C2)**: Tinh hoa Học thuật — Từ vựng C2 đa tầng nghĩa, Đảo ngữ & Câu chẻ nhấn mạnh.

### 2. Kho Từ Vựng Thông Minh 4 Chế Độ & Thuật Toán SRS Chuẩn Hóa
- **Flashcard 3D**: Lật thẻ xem phiên âm IPA, nghĩa song ngữ, câu ví dụ, Collocations và chuỗi Paraphrasing. Hệ thống 4 mốc đánh giá trí nhớ xuất hiện sau khi lật thẻ (**Quên: 10 phút • Hơi khó: 1 ngày • Nhớ tốt: 3 ngày • Rất dễ: 7 ngày**).
- **Trắc nghiệm (Quiz)**, **Ghép thẻ tốc độ (Match)**, **Nghe – Điền chính tả (Spell)** và **Tạo / Nhập bộ thẻ cá nhân**.

### 3. Đấu Trường Đối Kháng 1 vs 1 (Chuyên sâu Listening & Writing)
- **Đấu ngay với Đối thủ AI** (`Band 6.5`, `Band 7.5`, `Band 9.0`): Hỗ trợ chơi thử ngay không cần đăng nhập hoặc đấu tính điểm ELO khi đã đăng nhập.
- **Phòng đấu Mã PIN 6 chữ số (2 Người chơi)** & **Ghép trận nhanh trực tuyến (Quick Matchmaking)**.
- Kết hợp **Trắc nghiệm tốc độ 4 ô** và **Nghe / Viết điền từ học thuật vào chỗ trống**, kèm bảng giải thích chi tiết từng câu sau trận đấu.

### 4. Bảng Xếp Hạng Trực Tuyến & Khu Vườn Tri Thức Mochi
- Vinh danh Top Học viên theo **Hệ số ELO Đối kháng 1v1**, **Chuỗi ngày học liên tiếp (Streak)** và **Tổng điểm Học lực (XP)** (tự động tách biệt tài khoản quản trị khỏi bảng xếp hạng học viên).
- Nhận Hạt giống & Giọt sương sau mỗi phiên học để gieo trồng 6 giống cây trong **Vườn Mochi**.

### 5. Cổng Quản Trị & Giám Sát Lưu Lượng Độc Lập (`/admin`)
- Truy cập qua đường dẫn riêng biệt `/admin` với cổng xác thực độc lập dành riêng cho `ROLE_ADMIN`.
- **Giám sát Lưu lượng Truy cập Thực tế (Real-Time Traffic Analytics)**: Theo dõi số người đang online (5 phút gần nhất), khách duy nhất (Unique Visitors), tổng lượt xem trang (Pageviews), biểu đồ lưu lượng 14 ngày, phân hệ được xem nhiều nhất, thống kê Thiết bị / Trình duyệt và nhật ký phiên truy cập trực tiếp.
- Quản trị danh sách người dùng, biên soạn Bộ từ vựng / Thẻ Flashcard và Ngân hàng câu hỏi Đấu trường 1v1.

---

## Cấu hình Biến Môi Trường & Bảo Mật

Dự án **tuyệt đối không lưu trữ cứng (hardcode)** thông tin tài khoản hay mật khẩu Quản trị viên trong mã nguồn hoặc tài liệu. Khi triển khai môi trường mới, hãy cấu hình thông qua biến môi trường hệ thống (Environment Variables):

| Biến môi trường | Mô tả |
| :--- | :--- |
| `DB_URL` | Chuỗi kết nối JDBC tới cơ sở dữ liệu (SQL Server hoặc PostgreSQL Pooler) |
| `DB_USERNAME` | Tên người dùng cơ sở dữ liệu |
| `DB_PASSWORD` | Mật khẩu cơ sở dữ liệu |
| `JWT_SECRET` | Khóa bí mật ký xác thực JWT HS256 (tối thiểu 32 ký tự ngẫu nhiên) |
| `ADMIN_EMAIL` | *(Tùy chọn khi khởi tạo lần đầu)* Email tài khoản Quản trị viên |
| `ADMIN_PASSWORD` | *(Tùy chọn khi khởi tạo lần đầu)* Mật khẩu Quản trị viên (tối thiểu 8 ký tự mạnh) |
| `ADMIN_USERNAME` | *(Tùy chọn)* Định danh Quản trị viên khi khởi tạo lần đầu |

---

## Hướng dẫn Khởi chạy Cục bộ (Local Development)

### 1. Chạy Giao diện Frontend (`http://localhost:5173`)
```bash
cd frontend
npm install
npm run dev
```

### 2. Chạy Máy chủ Backend Java Spring Boot (`http://localhost:8080`)
Cấu hình các biến môi trường `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET` (hoặc dùng profile `supabase`), sau đó khởi chạy:
```bash
cd backend
mvn spring-boot:run
```

Hoặc trên Windows có thể sử dụng tệp `start-all.bat` tại thư mục gốc để khởi động nhanh cả hai dịch vụ.
