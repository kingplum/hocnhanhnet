# HocNhanh — Nền tảng Mẹo Học Cấp 3, Ôn Thi Đại Học & AI Gia Sư 24/7

Website học tập toàn diện dành cho học sinh THPT (lớp 10, 11, 12) tích hợp:
- **Kho Công Thức & Kiến Thức Trọng Tâm** (Toán, Lý, Hóa, Sinh, Văn, Anh)
- **Hệ thống AI Tự Động Tạo Bài Viết theo Lịch Trình** (tự sinh tóm tắt cốt lõi, mẹo nhớ, bẫy phòng thi và 3 câu hỏi tự kiểm tra bằng Gemini AI)
- **Quản Lý Thời Gian & Pomodoro** đồng bộ trực tiếp với lịch học tuần
- **Phòng Ôn Thi Đại Học THPTQG** (đếm ngược kỳ thi, lộ trình 3 chặng, thi thử bấm giờ, tạo đề mini bằng AI)
- **AI Gia Sư Giải Bài Tập 24/7** (hỗ trợ streaming câu trả lời từng bước và tải ảnh chụp bài tập)
- **Hệ thống Quản trị CMS (`/admin`)** hỗ trợ Dual-Storage (MySQL/MariaDB trên CloudPanel hoặc JSON cục bộ), 7 tab Cài đặt, Đa ngôn ngữ Google Translate, SEO/Bot Index, Gmail OAuth 2.0 / SMTP và Sửa trực tiếp (Inline Edit).

---

## 1. Cài đặt & Chạy Local

```bash
npm install
cp .env.example .env
# Điền GEMINI_API_KEY vào .env
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`.
Truy cập trang quản trị CMS trực tiếp tại `http://localhost:3000/admin` (ẩn hoàn toàn khỏi giao diện công khai).

---

## 2. Triển khai trên VPS với CloudPanel (Node.js + MySQL/MariaDB)

### Bước 1: Tạo Database trong CloudPanel
1. Vào **CloudPanel → Databases → Add Database**.
2. Tạo database (ví dụ `hocnhanh_db`), user và mật khẩu.
3. Khi điền đầy đủ `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` vào `.env` (và cài thêm `npm install mysql2`), server sẽ tự động chạy `CREATE TABLE IF NOT EXISTS` và nạp dữ liệu mẫu ban đầu khi khởi động lần đầu. Bạn cũng có thể import thủ công qua tệp `database/schema.sql`.
4. Nếu bỏ trống `DB_*`, hệ thống tự động lưu vào tệp JSON cục bộ `.data/hocnhanh-db.json`.

### Bước 2: Tạo Node.js Site cổng `3000` trên CloudPanel
1. Vào **Sites → Add Site → Create a Node.js Site** (Port `3000`).
2. Cấu hình tệp `.env` từ `.env.example`:
   ```env
   GEMINI_API_KEY="your-gemini-api-key"
   APP_URL="https://yourdomain.com"
   ADMIN_PASSCODE="mat-khau-manh-cua-ban"
   DB_HOST="127.0.0.1"
   DB_PORT="3306"
   DB_NAME="hocnhanh_db"
   DB_USER="hocnhanh_user"
   DB_PASSWORD="your-db-password"
   ```
   *(Tùy chọn: cài thêm `npm install mysql2 nodemailer sharp` nếu dùng MySQL, SMTP truyền thống và nén ảnh WebP `/api/img` trên VPS.)*

### Bước 3: Build & Chạy bằng PM2
```bash
npm install --legacy-peer-deps
npm run build
NODE_ENV=production pm2 start "npx tsx server.ts" --name hocnhanh
pm2 save
```

### Lệnh cập nhật phiên bản mới trên VPS
```bash
git fetch origin main && git reset --hard origin/main && npm install && npm run build && pm2 restart hocnhanh --update-env
pm2 save
```
