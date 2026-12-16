# DEV HANDOFF PACKAGE — LANDING PAGE "ED KHÔNG CÔ ĐƠN"

> Tài liệu đóng gói đầy đủ yêu cầu, cấu trúc nội dung, tài nguyên và tiêu chí nghiệm thu để team Dev triển khai Landing Page chương trình đào tạo **"ED Không Cô Đơn"** (chuẩn khung JCI Toàn cầu).

---

## 1. Mục tiêu & Tổng quan dự án
- **Tên trang:** `ED Không Cô Đơn — Khung điều phối sự kiện chuẩn JCI Toàn cầu`
- **Định dạng:** Single-page Landing Page (tương thích Desktop, Tablet, Mobile + hỗ trợ In/Lưu PDF).
- **Đối tượng đọc:** Event Director (ED), Vice Event Director (VED), Trưởng ban sự kiện, Excom & LBOD Chapter.
- **Khung nội dung chuẩn hóa:** JCI Action Framework 2.0 • PMG/CPG • JCI Effective Meetings • COC Governance & Local Officers (LP/LEVP/LSG/LT/LGLC).

---

## 2. Danh sách file bàn giao trong gói
| STT | Tên file | Vai trò | Ghi chú triển khai |
| :---: | :--- | :--- | :--- |
| 1 | `index.html` | Giao diện + Nội dung + Tương tác hoàn chỉnh | Chạy độc lập không cần build step. Mở trực tiếp bằng trình duyệt để xem bản mẫu chuẩn hoặc deploy thẳng. |
| 2 | `content.json` | Toàn bộ dữ liệu text cấu trúc hóa (JSON) | Dùng nếu dev muốn import nội dung vào React / Next.js / Vue / WordPress / Webflow CMS. |
| 3 | `README_DEV.md` | Hướng dẫn kỹ thuật ngắn | Tóm tắt 2 cách deploy và bảng biến màu JCI. |
| 4 | `HANDOFF_SPEC.md` | Tài liệu đóng gói yêu cầu (file này) | Dùng để đối chiếu Sitemap, mục cần thay thế và QA nghiệm thu. |

---

## 3. Sitemap & Luồng nội dung (10 khối chính)
1. **Sticky Navbar:** Logo JCI + 6 anchor links (`Tư duy`, `Action Framework 2.0`, `Cấp độ & VED`, `Excom & 5 Ban`, `Đề xuất & Họp tuần`, `Checklist`) + nút CTA `In / Lưu PDF`.
2. **Hero Section:** Headline *"ED Không Cô Đơn"*, badge chuẩn JCI Toàn cầu, 2 CTA (*Khám phá lộ trình 6 bước* & *Mở Checklist*), 4 thẻ thống kê nhanh (`6 Bước`, `3 Cấp độ`, `5 Ban`, `5 Excom`).
3. **Mindset ("Leading Without a Gavel"):** 3 cái bẫy khiến ED cô đơn vs. Chuyển đổi sang mô hình *ED kết nối*.
4. **Interactive JCI Action Framework 2.0:** 6 bước bấm chọn xem chi tiết (*Validate → Analyze → Design ↔ Engage → Execute → Evaluate*), có badge nhấn mạnh *Design & Engage chạy song song*.
5. **Bước 1 — Cấp độ sự kiện & Khung chương trình:** 4 Lĩnh vực Cơ hội + 3 thẻ cấp độ (*Light / Standard / Advanced*) + 2 thẻ tài liệu (*Proposal PMG Phase 1* & *Master Plan WBS*).
6. **Bước 2 — Chiến lược chọn VED (Cánh tay phải):** Banner nổi bật giải thích *Rule of One* (chọn 1 mảng ưu tiên số 1 → mời người giỏi mảng đó làm VED) & cặp vai trò ED – VED.
7. **Bước 3 — Hệ sinh thái Chapter (Governance vs. Operations):** Sơ đồ 2 trục + bảng đối chiếu **5 Ban chức năng** (*Đối ngoại, Nội dung, Hậu cần, Truyền thông, Nhân sự*) & **5 Vị trí Excom** (*LP, LEVP, LSG, LT, LGLC*). Mobile tự chuyển thành 2 Tab cho gọn màn hình.
8. **Bước 4 & 5 — Đề xuất chi tiết "6 Rõ" & Họp phân cấp hàng tuần:** 6 thẻ tiêu chuẩn đề xuất hạng mục + 2 tầng họp (*Phòng ban* & *Liên ban*) + Lịch nhịp tuần (*Thứ 2–6*) + Đèn tiến độ (*Xanh / Vàng / Đỏ*).
9. **Chuẩn JCI Quốc tế & Bước 6 Evaluate:** 3 trụ cột (*JCI Protocol, JCI Brand Compliance, Risk & Code of Conduct*) + 3 tầng tác động (*Individual – Chapter – Community*) & bàn giao PMG/CPG Phase 2.
10. **Workshop & Interactive Checklist + Closing Quote:** Tình huống thực hành nhóm (200 khách • Standard • 8 tuần) + Checklist 8 mục tick được, tự tính `%` sẵn sàng và lưu `localStorage`.

---

## 4. Design Tokens & Nhận diện thương hiệu (Chuẩn JCI)
- **Màu chính (CSS Variables trong `:root`):**
  - `--jci-navy`: `#0A0F29` (Nền Hero, Heading, Excom)
  - `--jci-blue`: `#0097D7` (CTA chính, nhấn mạnh, đường dẫn)
  - `--jci-teal`: `#2EA89A` (Badge song song, thanh tiến độ, Evaluate)
  - `--jci-gold`: `#EDBE38` (Điểm nhấn cao cấp, badge tiêu đề phụ)
- **Typography:** Google Fonts `Be Vietnam Pro` (weights: `400, 500, 600, 700, 800`), tối ưu dấu tiếng Việt.

---

## 5. Các điểm Dev cần cập nhật theo thực tế Chapter (Tùy chọn)
- [ ] **Logo & Tên Chapter:** Thay chữ `JCI` ở `.brand-mark` bằng logo chính thức của Chapter (`.svg` hoặc `.png` nền trong suốt).
- [ ] **Nút CTA đăng ký (nếu dùng để tuyển học viên):** Đổi hoặc thêm nút CTA trỏ tới Google Form / Link đăng ký khóa ED Academy của Chapter.
- [ ] **SEO & Open Graph (OG Tags):** Bổ sung `og:title`, `og:description`, `og:image` (1200×630px) và `favicon` để khi share link lên Facebook/Zalo hiển thị đẹp.
- [ ] **Domain / Slug & Tracking:** Gắn đường dẫn (ví dụ: `/ed-khong-co-don`) và mã Google Analytics / Meta Pixel nếu cần đo lượng truy cập.

---

## 6. Checklist nghiệm thu trước khi Go-Live (QA)
- [ ] Hiển thị chuẩn tiếng Việt, không lỗi font trên Chrome, Safari (iOS), Edge và Zalo in-app browser.
- [ ] Kiểm tra responsive tại 3 breakpoint: Desktop (`1440px`), Tablet (`768px`), Mobile (`375px`).
- [ ] Click thử cả 6 bước **JCI Action Framework 2.0** cập nhật đúng nội dung chi tiết.
- [ ] Trên Mobile: Menu hamburger đóng/mở mượt; Tab chuyển đổi giữa *5 Ban chức năng* và *5 Vị trí Excom* hoạt động đúng.
- [ ] Tick thử **Checklist ED** tăng đúng `%` và giữ nguyên trạng thái sau khi reload trang.
- [ ] Bấm nút **In / Lưu PDF** ra bố cục sạch, không mất nội dung.
