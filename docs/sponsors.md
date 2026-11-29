# Nhà tài trợ Global Citizens Day 2026

Dữ liệu hiển thị nằm trong `app/components/sponsors-section.tsx`, hai mảng `sponsorsSource` và `slidesSource`.

Thứ tự: Kim Cương (An Phú), Vàng (UNIQUE OOH), Bạc (Ezgift), Đồng hành (Gobranding, MIRA, Ogadin, VPE Tính Đàm). Hạng tài trợ do ban tổ chức cung cấp.

## Nguồn hình ảnh

Logo được lấy từ phần header trên website chính thức; lưu cục bộ để tránh phụ thuộc hotlink:

| Asset | Nguồn |
| --- | --- |
| `anphu-logo.png` | https://pkanphu.com/wp-content/uploads/2023/06/Logo-website-phong-kham-da-khoa-quoc-te-an-phu.png |
| `unique-logo.png` | https://uniquevietnam.vn/wp-content/uploads/2026/03/Full-Logo-Unique-Media-Group-1-1400x580.png |
| `gobranding-logo.png` | https://gobranding.com.vn/wp-content/uploads/2024/10/Logo-1.png |
| `unique-banner.jpg` | https://uniquevietnam.vn/wp-content/uploads/2026/10/Banner-website-uniquevietnam.vn_-scaled.jpg |
| `anphu.jpg` | Ảnh đã có trong workspace do dự án cung cấp, dùng cho carousel. |

## Chờ bổ sung

MIRA, Ezgift, Ogadin và VPE Tính Đàm đang dùng chữ thay logo. Chưa gắn website vì chưa xác minh đủ chắc chắn thương hiệu tương ứng; không dùng link minh họa. Khi có thông tin, thêm `logo: "/images/sponsors/ten-file.png"` và `website: "https://..."` vào đúng phần tử. Thêm ảnh/video truyền thông chính thức vào `slidesSource`.

PNJ và các vị trí thương hiệu minh họa đã được bỏ khỏi phần hiển thị; các file cũ được giữ lại.
