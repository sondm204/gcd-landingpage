# Quyền nhân sự sự kiện

Chạy `pnpm db:migrate` để áp dụng V22 trước khi deploy code. Tài khoản đang có trong `booth_admins` được giữ quyền `admin`.

| Role | Quyền |
| --- | --- |
| `admin` | Toàn bộ quản trị hiện tại |
| `attendee_staff` | Danh sách người tham dự, lọc/tìm kiếm, tra cứu và xác nhận check-in |
| `passport_staff` | Kiểm tra hộ chiếu, xem QR gian hàng, tải PNG/SVG/Word |

Hai role nhân sự không có quyền xuất Excel người tham dự, sửa/xóa/gửi email, cấu hình hộ chiếu, đổi QR, xác nhận trao quà, quản lý gian hàng hoặc game.

Tạo tài khoản trong Supabase Authentication rồi cấp role bằng user ID:

```sql
insert into public.booth_admins(user_id,active,role)
values ('UUID_TAI_KHOAN_AUTH',true,'attendee_staff')
on conflict(user_id) do update set role=excluded.role,active=true;
```

Đổi thành `passport_staff` cho nhân sự hộ chiếu. Đặt `active=false` để thu hồi toàn bộ quyền. Không dùng `user_metadata` do người dùng có thể tự chỉnh sửa. Role được đọc từ database trong mỗi request, không chỉ kiểm tra khi đăng nhập. Sidebar chỉ hiện khu vực được phép; URL ngoài phạm vi chuyển về trang phù hợp. API và RPC cũng kiểm tra role độc lập với giao diện.
