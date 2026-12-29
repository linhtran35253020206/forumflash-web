# LexiArena — Học Viện Từ Vựng Học Thuật IELTS (0 → 9.0+) & Đấu Trường 1v1

**LexiArena** là nền tảng học tiếng Anh học thuật và luyện thi IELTS toàn diện từ trình độ nền tảng (`Band 0 – 3.5` / CEFR `A1`) đến tinh thông (`Band 9.0+` / CEFR `C2`) mang ngôn ngữ thiết kế **Cyber-Tech**, kết hợp phương pháp lặp lại ngắt quãng 3D (**Spaced Repetition — SRS**), chuỗi Paraphrasing nâng Band và **Đấu trường Kahoot 1 vs 1 thời gian thực** với **Kho đề Kahoot vô hạn ∞** sinh tự động từ kiến thức đã học (`10 / 15 / 30 / 50` câu mỗi đề) cùng **3 bản nhạc nền chiến đấu tổng hợp trực tiếp**.

---

## Kiến trúc Hệ thống

- **Frontend (`frontend/`) & Cyber-Tech Design System (`design-system/lexiarena/`)**: **React 19 + TypeScript + Vite 8 + TailwindCSS v4**
  - Giao diện **Cyber-Tech** hiện đại (mặc định **Dark Navy Tech `#050a18`** kèm chế độ Light Tech-Grid, lưới neon `.tech-grid-bg`, bảng điều khiển kính mờ `.glass-panel`, phông `Space Grotesk` / `Orbitron` cho HUD và `Be Vietnam Pro` cho tiếng Việt).
  - **Cổng Xác Thực Cyber Auth Portal**: Giao diện 2 cột Neural Terminal tích hợp log khởi tạo trực quan, radar vector, chỉ báo độ mạnh mật khẩu 4 mức, cảnh báo Caps Lock và nút ẩn/hiện mật khẩu.
  - Giao diện song ngữ **Việt / Anh (VI/EN)** chuyển đổi tức thì, tùy chỉnh cỡ chữ và giọng đọc chuẩn **US / UK Accent** kèm luyện phát âm qua Micro.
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

### 3. Lò Rèn Đề Kahoot Vô Hạn ∞ & Nhạc Nền Chiến Đấu 1v1 (Band 0 → 9.0+)
- **Kho đề Kahoot vô hạn ∞ sinh tự động từ kiến thức đã học**: Trộn thông minh từ những chặng lộ trình và từ vựng học viên đã ôn luyện (hoặc chọn chuyên sâu từng chặng `Chặng 1 → Chặng 7`), hỗ trợ **Mã đề (`LX-XXXXXX`)** có thể chia sẻ cho bạn bè thi cùng một đề.
- **4 Mức Độ Dài Mỗi Đề**: Tùy chọn thi **`10` câu** (Tốc chiến), **`15` câu** (Tiêu chuẩn), **`30` câu** (Chuyên sâu) hoặc **`50` câu** (Đại chiến).
- **3 Mẫu Nhạc Nền Chiến Đấu Căng Thẳng (Web Audio Synthesizer)**: **`Cyber Clash` (138 BPM)**, **`Neon Siege` (96 BPM)** và **`Overdrive` (165 BPM)** chạy song song suốt trận đấu, tự động dồn nhịp kịch tính khi đồng hồ còn `≤ 5` giây và tự hạ âm lượng (auto-ducking) khi phát câu nghe IELTS Listening.
- **Bao phủ 4 Kỹ năng & Tổ hợp**: **Từ vựng (`VOCABULARY`)**, **Ngữ pháp (`GRAMMAR`)**, **Nghe hiểu (`LISTENING`)**, **Viết học thuật (`WRITING`)** và **Tổng hợp (`MIXED`)**.
- **5 Cơ chế Câu hỏi Tương tác Đa dạng**:
  1. **Trắc nghiệm 4 ô Kahoot (`MCQ`)**: Thẻ hình học 3D `▲ ◆ ● ■` hỗ trợ phím tắt `1–4`.
  2. **Phán đoán Tốc độ Đúng / Sai (`TRUE_FALSE`)**: Bắt lỗi ngữ pháp hoặc mệnh đề học thuật nhanh.
  3. **Sắp xếp Từ thành Câu Hoàn chỉnh (`SENTENCE_ORDER`)**: Chạm hoặc bấm phím số `1–9` / `Backspace` / `Enter` để ghép các cụm từ xáo trộn thành câu chuẩn IELTS.
  4. **Điền Từ / Cụm Collocation & Nghe Chép Chính tả (`FILL_BLANK`)**: Phát âm thanh Web Speech / Audio với sóng nhạc trực quan.
  5. **Nâng Cấp & Sửa Lỗi Học Thuật (`WORD_UPGRADE`)**: Sửa hoặc nâng cấp từ/cụm từ trong ngoặc `[...]` lên chuẩn Band 7.0 – 9.0+.
- **Đa chế độ Thi đấu**: Đấu ngay với **Đối thủ AI 4 cấp độ** (`Band 4.5`, `Band 6.5`, `Band 7.5`, `Band 9.0` — chơi thử ngay không cần đăng nhập hoặc đấu tính điểm ELO), **Phòng đấu Mã PIN 6 số (2 Người chơi)** và **Ghép trận nhanh trực tuyến**.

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
