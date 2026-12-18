# Hướng Dẫn Chỉnh Sửa & Quản Trị HocNhanh

## 1. Bản đồ Mã nguồn (JSX / CSS / Backend)

| Mục đích | Đường dẫn tệp | Ghi chú |
| :--- | :--- | :--- |
| Giao diện CSS toàn cục, Font, `cursor: pointer`, ẩn banner Google Translate | `src/index.css` | Dùng Tailwind CSS v4 (`@import "tailwindcss";`) |
| Vá DOM React an toàn cho Google Translate | `src/main.tsx` | Bảo vệ `removeChild` / `insertBefore` |
| Khung ứng dụng chính, Header 3 vùng, Footer, Floating AI Tutor | `src/App.tsx` | Không đặt link `/admin` công khai |
| Trang chủ (Hero, Truy cập nhanh, 3 cột Nổi bật, Luyện thi, Cam kết) | `src/components/HomeView.tsx` | Hỗ trợ thứ tự section & Sửa trực tiếp |
| Hình minh họa giáo dục Vector | `src/components/HocNhanhIllustrations.tsx` | SVG tối ưu sắc nét |
| Kho Công thức cấp 3 | `src/components/FormulasView.tsx` | Lọc môn/lớp, lưu yêu thích, phân trang CMS |
| Mẹo học & Hệ thống AI tự động tạo bài viết | `src/components/TipsAndAiArticlesView.tsx` | Đồng bộ lịch học + 3 câu kiểm tra nhanh |
| Quản lý thời gian, Lịch học & Pomodoro | `src/components/TimePlannerView.tsx` | Tự động gọi AI tạo bài khi thêm ca học |
| Ôn thi Đại học THPTQG & Phòng luyện đề | `src/components/ExamPrepView.tsx` | Đếm ngược, lộ trình 3 chặng, sinh đề AI |
| AI Gia Sư Giải Bài Tập 24/7 | `src/components/AiTutorView.tsx` | Streaming SSE + đọc ảnh đề bài |
| Quản trị CMS (`/admin`) & 7 Tab Cài đặt | `src/components/AdminDashboard.tsx`, `src/components/AdminSettingsTabs.tsx` | Bảo mật `scrypt` + token RAM |
| Backend Express, Dual-Storage, Gemini API, `/api/img`, `/robots.txt` | `server.ts`, `server/storage.ts` | Port `3000`, SSR SEO ở bản production |

---

## 2. Hướng dẫn Sử dụng CMS (`/admin`)

1. **Đăng nhập lần đầu:** Mở trực tiếp `/admin`. Nếu chưa cấu hình `ADMIN_PASSCODE` trong `.env`, bạn sẽ tạo mật khẩu quản trị riêng ngay trên giao diện lần đầu (tối thiểu 8 ký tự).
2. **Sửa trực tiếp (Inline Edit):** Sau khi đăng nhập Admin, nhấn *"Mở chế độ Sửa trực tiếp trên Web"*. Thanh công cụ nổi ở góc dưới trái cho phép bấm sửa nội dung và màu nền/hình nền ngay trên từng khối của Trang chủ.
3. **7 Tab Cài đặt:**
   - **Màu sắc & Thương hiệu:** Chọn preset màu hoặc 3 biến màu chính toàn trang, logo, bản quyền.
   - **Nền từng Section:** Tùy chỉnh nền từng khối theo 4 chế độ (Mặc định / Đơn sắc / Gradient / Hình nền + Overlay).
   - **Phân trang & Load More:** Chọn kiểu phân trang số, tải thêm hoặc hiện tất cả kèm bảng 5 màu.
   - **SEO & Bot Index:** Mặc định tắt Index (`noindex, nofollow`). Khi sẵn sàng ra mắt website, bật công tắc **Public** để mở `/robots.txt` và thẻ meta SEO.
   - **Đa ngôn ngữ:** Thêm/xóa ngôn ngữ hiển thị trên Header (Google Translate không cần API key).
   - **Email & SMTP:** Kết nối Gmail OAuth 2.0 (HTTPS cổng 443, không lo VPS chặn cổng SMTP) hoặc cấu hình SMTP truyền thống.
   - **Sao lưu & Khôi phục:** Xuất/Nhập tệp JSON toàn bộ cấu hình CMS.
