# 5SS Cosmic Christmas 2026 — Web Thiệp Giáng Sinh & Cây Thông Điều Ước 3D

Ứng dụng web chúc mừng Giáng sinh cá nhân hóa & Cây thông Điều ước 3D thời gian thực dành riêng cho **CLB Sinh viên 5 Tốt – Trường Đại học Công nghệ, ĐHQGHN (5SS UET)**.

## Tính năng nổi bật
- **Màn hình 1 – Cổng Mở Quà Cá Nhân Hóa:** Nhập tên + chọn Ban (`BCN`, `Hỗ trợ Phát triển`, `Đối ngoại`, `Sự kiện`, `Quản trị Nguồn lực`) hoặc gửi link riêng `?ten=Minh&ban=doi-ngoai`.
- **Màn hình 2 – Thiệp 3D & Quẻ Sao 5 Tốt 2027:** Lời chúc riêng từ BCN cho từng Ban, thông điệp chung đại gia đình 5SS và rút quẻ may mắn 5 tiêu chí.
- **Màn hình 3 – Sân khấu Cây Thông Noel 3D Vũ Trụ (Three.js):**
  - Bầu trời shader **Cực quang tím – xanh ngọc**, trăng rằm, sao trời, **làng gỗ tuyết sáng đèn vàng ấm**, người tuyết và 3 tầng tuyết rơi.
  - Cây thông kết từ **hơn 1.300 hạt ánh sáng xoắn ốc**, dải ruy băng phát quang và mascot **Ngôi sao 5SS đội mũ Noel** trên đỉnh.
  - Xoay 360° bằng tay/chuột, vệt bụi sao theo con trỏ chuột, bấm vào từng quả châu để đọc lời chúc & thả tim.
- **Màn hình 4 – Treo Điều Ước Thời Gian Thực:** Chọn 4 hình dáng 3D (*Ngôi sao / Quả châu / Chuông / Hộp quà*) & 5 sắc màu SV5T, phóng vòng cung lên cây thông kèm pháo hoa đa sắc.
- **Âm nhạc *"Santa Tell Me" (Ariana Grande)*:** Tự động ưu tiên phát `public/audio/santa-tell-me.mp3`, có sẵn chế độ dự phòng YouTube IFrame Official & chuông Giáng sinh Web Audio + hiệu ứng âm thanh (SFX).

---

## 1. Chạy thử ngay trên máy

```bash
cd noel-5ss-web
npm install
npm run dev
```

*(Ngay cả khi chưa gắn Supabase, web đã hoạt động đầy đủ 100% tính năng với 12 điều ước mẫu 5SS và đồng bộ trực tiếp giữa các tab trình duyệt).*

---

## 2. Gắn nhạc MP3 "Santa Tell Me" (Tùy chọn)

Chép file nhạc MP3 của bạn vào đúng đường dẫn:
```text
noel-5ss-web/public/audio/santa-tell-me.mp3
```
*(Nếu không có file này, trình phát tự động chuyển sang nguồn YouTube chính thức của bài "Santa Tell Me" hoặc nhạc chuông Giáng sinh tích hợp).*

---

## 3. Kết nối Supabase để lưu Điều ước Thời gian thực cho cả CLB (5 phút)

1. Tạo project miễn phí tại [supabase.com](https://supabase.com).
2. Vào **SQL Editor**, mở file [`supabase/schema.sql`](./supabase/schema.sql), dán toàn bộ và bấm **Run**.
3. Copy `.env.example` thành `.env` và điền `Project URL` + `anon public key` (trong mục *Project Settings → API*):
   ```env
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGci...
   ```

---

## 4. Đưa lên mạng miễn phí (Vercel hoặc GitHub Pages)

- **Vercel (Khuyên dùng):** Đẩy thư mục `noel-5ss-web` lên GitHub → Import vào Vercel → Điền 2 biến `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY` → Bấm **Deploy**.
- **GitHub Pages:** Chạy `npm run build` và đẩy thư mục `dist/` lên nhánh `gh-pages` (`vite.config.ts` đã cấu hình sẵn `base: './'`).
