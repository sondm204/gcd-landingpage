# Email nhắc lịch sự kiện

Email nhắc khách rằng chỉ còn một ngày nữa Global Citizens Day 2026 diễn ra. Thời điểm hẹn gửi là **09:00 ngày 05/12/2026, giờ Việt Nam** (`2026-12-05T02:00:00.000Z`); sự kiện diễn ra ngày 06/12.

## Cách chạy trên Vercel Hobby

Vercel Hobby có thể khởi chạy cron bất kỳ lúc nào trong giờ được đặt. Vì vậy cron chỉ chuẩn bị email trước, còn Resend nhận `scheduled_at` để hẹn gửi lúc 09:00 ngày 05/12. Thời gian email thực sự đến hộp thư còn phụ thuộc nhà cung cấp và máy chủ nhận.

`vercel.json` gọi `/api/cron/registration-reminders` mỗi ngày với `0 2 * * *` (09:00 giờ Việt Nam). Route chỉ nhận việc từ 01/12/2026 đến trước giờ gửi. Các lần chạy ngày 01–04/12 đưa hồ sơ cũ vào lịch gửi; hồ sơ đăng ký mới cũng được hẹn ngay khi đăng ký thành công trước giờ gửi. Sau 09:00 ngày 05/12, route bỏ qua và không gửi bù nội dung “còn một ngày”.

## Kích hoạt production

1. Chạy `pnpm db:migrate` để áp dụng V25 và V26 nếu chưa có.
2. Cấu hình `CRON_SECRET` ngẫu nhiên trong môi trường **Production** trên Vercel, cùng `RESEND_API_KEY` và `REGISTRATION_EMAIL_FROM`.
3. Deploy trước thời điểm gửi. Nếu deploy sau lần cron cuối ngày 04/12, cần gọi endpoint có xác thực trước 09:00 ngày 05/12 để đưa các hồ sơ cũ vào lịch.
4. Kiểm tra log cron, quota và danh sách email Scheduled trên Resend. Webhook nên nhận `email.sent`, `email.delivered`, `email.bounced` để cập nhật trạng thái.

Vercel gửi `Authorization: Bearer <CRON_SECRET>`. Không đưa secret vào URL hoặc biến `NEXT_PUBLIC_*`. Không cần scheduler ngoài; không có email thật được gửi trong các bài test của dự án.

## Tránh trùng và cập nhật hồ sơ

Trang `/admin/attendees` có nút **Gửi nhắc lịch cho tất cả**, chỉ dành cho role `admin`. Nút gửi ngay cho toàn bộ hồ sơ chưa bị xoá, không theo bộ lọc/phân trang. Mỗi request xử lý tối đa 10 hồ sơ; cần giữ trang mở đến khi hoàn tất. Màn hình hiển thị số đã gửi/chưa gửi và toast kết quả. Hồ sơ đã có `reminder_status` là `sent` hoặc `delivered` được bỏ qua; các email lỗi có thể thử lại bằng cùng nút. Trạng thái được kiểm tra lại khi claim để tránh hai admin gửi trùng cùng lúc. Lịch gửi tự động vẫn hoạt động độc lập. Không cần migration bổ sung cho nút này.

Chỉ xử lý hồ sơ chưa bị xoá. `scheduled_reminder_queued_at` đánh dấu email đã được nhà cung cấp nhận lịch; `scheduled_reminder_sent_at` được cập nhật khi webhook báo đã gửi. Campaign có trạng thái, provider ID và idempotency key riêng, độc lập với nút gửi nhắc lịch thủ công để test.

Job có lease database chống chạy đồng thời, thời gian xử lý tối đa khoảng 240 giây và giới hạn tốc độ gọi provider. Response có số thành công, thất bại và còn lại; trả 503 nếu còn hồ sơ. Vercel không tự retry khi lỗi: kiểm tra và gọi lại endpoint có xác thực trước hạn, hoặc để lần cron kế tiếp xử lý nếu vẫn còn ngày chuẩn bị.

Khi admin sửa hoặc xoá hồ sơ, hệ thống huỷ email đang được hẹn trên Resend trước. Sửa hồ sơ sẽ tạo lại lịch theo thông tin mới nếu vẫn trước giờ gửi; xoá hồ sơ sẽ không tạo lại lịch. Không thể thu hồi email đã được phát đi sau giờ hẹn. Nếu provider không xác nhận được việc huỷ, thao tác bị chặn để tránh gửi nhầm.

Tài liệu: [Resend Scheduled Emails](https://resend.com/docs/dashboard/emails/schedule-email), [Vercel Cron Jobs](https://vercel.com/docs/cron-jobs/usage-and-pricing).
