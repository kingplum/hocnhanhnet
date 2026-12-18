# Lưu ý & Tiêu chuẩn Triển khai Kỹ thuật (HocNhanh AI Blueprint)

Tài liệu chuẩn mực kiến trúc được áp dụng xuyên suốt dự án **HocNhanh** để đảm bảo vận hành ổn định trên cả môi trường Preview lẫn VPS CloudPanel:

1. **Dual-Storage Tự động:**
   - Khi điền `DB_HOST`, `DB_NAME`, `DB_USER` trong `.env`: kết nối MySQL/MariaDB qua `mysql2/promise` (nạp động), tự tạo bảng `CREATE TABLE IF NOT EXISTS` từ chuẩn `database/schema.sql` và dùng truy vấn tham số hóa (`?`).
   - Khi bỏ trống `DB_*`: lưu tự động tại `.data/hocnhanh-db.json`.
2. **Tách biệt Dữ liệu Công khai & Riêng tư:**
   - `GET /api/cms` chỉ trả nội dung công khai.
   - Thông tin đăng nhập admin (`hocnhanh_admin_auth`), hồ sơ (`hocnhanh_admin_profile`), bí mật Gmail OAuth/SMTP (`hocnhanh_smtp_config`) và danh sách liên hệ (`hocnhanh_inquiries`) chỉ truy cập qua middleware `Bearer` token.
3. **Bảo mật Quản trị `/admin`:**
   - Ẩn hoàn toàn link Admin khỏi Header, Footer và Mobile Menu công khai.
   - Mật khẩu băm bằng `crypto.scrypt` + salt ngẫu nhiên; token `HMAC-SHA256` (TTL 12 giờ) chỉ giữ trong bộ nhớ RAM của React.
4. **Đa ngôn ngữ Động (Google Translate không cần API Key):**
   - Vá an toàn `Node.prototype.removeChild` và `insertBefore` trong `src/main.tsx`.
   - Khởi tạo singleton `#google_translate_element` ngoài cây React tại `left: -9999px` (không dùng `display: none`).
   - Ẩn thanh banner bằng định vị ngoài khung nhìn thay vì `display: none !important`, hỗ trợ tự dịch lại khi chuyển tab SPA và fallback qua `gtx`.
5. **SEO & Bot Index (`allowSearchIndex`):**
   - Mặc định `false` (`noindex, nofollow`), đồng bộ thẻ `<meta name="robots">`, `GET /robots.txt`, HTTP `X-Robots-Tag` và SSR HTML injection khi chạy production. `/admin` và `/api/*` luôn chặn index.
6. **Tối ưu ảnh `/api/img` & An toàn Deploy VPS:**
   - Disk cache `.data/img-cache/`, kiểm tra `path.resolve` chặt chẽ chỉ cho phép `/assets/` và `/uploads/`, chống Path Traversal & SSRF.
   - Các thư viện tùy chọn phía server (`mysql2`, `nodemailer`, `sharp`) đều nạp động bằng `await import(...)` để server không bao giờ gặp lỗi 502 lúc khởi động.
