# Hướng dẫn bàn giao cho Dev — Landing Page "ED Không Cô Đơn"

## Đã tích hợp trong dự án Next.js

- Đường dẫn: `/ed-khong-co-don` (nội dung tiếng Việt).
- Mã nguồn: `app/[locale]/ed-khong-co-don/`; trang có điều hướng riêng và CSS Modules để không ảnh hưởng giao diện GCD.
- `content.json` là nguồn nội dung dùng chung cho trang và các tương tác. `index.html` được giữ làm bản mẫu tham khảo.
- Dùng logo JCI Thăng Long và font Be Vietnam Pro có sẵn trong dự án, không cần dịch vụ font bên ngoài.
- Checklist lưu trên trình duyệt bằng khóa `jci_ed_checklist_v1`, hỗ trợ dữ liệu cũ hoặc lỗi và đồng bộ giữa các tab. Không cần migration database.
- Nút **In / Lưu PDF** mở hộp thoại in của trình duyệt; bản in hiển thị đầy đủ 6 bước và cả 2 nhóm vai trò.
- Đã bổ sung metadata và ảnh chia sẻ PNG 1200 × 630 riêng cho trang. Favicon kế thừa từ ứng dụng.
- Kiểm tra: `pnpm exec playwright test tests/ed-academy.spec.ts` sau khi chạy `pnpm build`. Bộ kiểm tra bao gồm tương tác, lưu checklist, bản in, metadata và bố cục tại 1440 / 768 / 375 px trên Chrome.
- Chưa gắn form tuyển học viên hoặc tracking vì chưa có liên kết/cấu hình cho các phần tùy chọn này. Safari iOS và Zalo WebView cần kiểm tra thêm trên thiết bị thật.

Thư mục này chứa trọn bộ file sẵn sàng đưa lên landing page cho chương trình đào tạo **"ED Không Cô Đơn"** chuẩn khung JCI Toàn cầu.

## Cấu trúc file

| File | Mục đích sử dụng |
| :--- | :--- |
| `index.html` | **Landing page hoàn chỉnh (standalone)** — HTML5 + CSS3 + Vanilla JS, responsive Desktop/Tablet/Mobile, không cần build step. Mở trực tiếp bằng trình duyệt hoặc deploy thẳng lên Vercel / Netlify / GitHub Pages / hosting tĩnh. |
| `content.json` | **Dữ liệu nội dung tách riêng (structured JSON)** — Dành cho trường hợp dev tích hợp nội dung vào hệ thống có sẵn (React, Next.js, Vue, WordPress, Strapi, Webflow CMS). |

---

## 2 cách triển khai nhanh

### Cách 1: Đưa lên ngay dưới dạng Landing Page độc lập
- Upload file `index.html` lên hosting / Vercel / Netlify / subpath của website Chapter (ví dụ: `/ed-khong-co-don/`).
- Có sẵn nút **In / Lưu PDF** với `@media print` tối ưu để học viên lưu tài liệu.

### Cách 2: Tích hợp vào website / Framework sẵn có
- Import trực tiếp file `content.json` để render dữ liệu theo từng section (`hero`, `mindset`, `actionFramework`, `step1_scopeAndPlan`, `step2_vedStrategy`, `step3_ecosystem`, `step4_itemProposals`, `step5_weeklyMeetings`, `jciStandardsAndLegacy`, `workshop`, `checklist`).
- Bộ biến màu chuẩn JCI nằm trong khối `:root` của `index.html`:
  - `--jci-navy: #0a0f29`
  - `--jci-blue: #0097d7`
  - `--jci-teal: #2ea89a`
  - `--jci-gold: #edbe38`
- Font chữ tiếng Việt sử dụng Google Fonts `Be Vietnam Pro` (có fallback font hệ thống nếu offline).

## Tính năng tương tác có sẵn trong `index.html`
1. **Menu điều hướng dính (Sticky Navbar)** & hamburger menu trên mobile.
2. **Sơ đồ tương tác 6 bước JCI Action Framework 2.0** (click từng bước để xem trọng tâm & Key Deliverable, đánh dấu trực quan 2 bước *Design ↔ Engage* chạy song song).
3. **Tab chuyển đổi trên mobile** giữa *5 Ban chức năng* và *5 Vị trí Excom (LP/LEVP/LSG/LT/LGLC)*.
4. **Checklist ED tương tác** có thanh tiến độ `%` và tự lưu trạng thái trên `localStorage`.
5. **Chế độ In / Xuất PDF** sạch sẽ qua nút CTA.
