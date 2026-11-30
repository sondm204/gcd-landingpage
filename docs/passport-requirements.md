# Điều kiện đổi quà hộ chiếu

V24 yêu cầu số điện thoại của tài khoản game khớp hồ sơ đăng ký sự kiện chưa bị xóa và đã check-in. Đây là điều kiện bắt buộc, cộng thêm các mốc dấu/minigame do admin cấu hình. Đủ dấu nhưng chưa check-in vẫn không đổi được quà. Hộ chiếu và màn tra cứu admin hiển thị tiến độ check-in. Khi chưa tìm thấy đăng ký, người chơi được cảnh báo và có thể đến `/register` hoặc tiếp tục chơi. Dùng cùng số điện thoại ở cả hai nơi; dạng `09…` và `+84…` được chuẩn hóa trước khi lưu.

V23 bổ sung hai ô cấu hình: **Gian văn hoá hoặc tài trợ (cộng chung)** và **Minigame khác nhau đã hoàn thành**. Để áp dụng quy chế mới, đặt thương mại `5`, văn hoá hoặc tài trợ `5`, minigame `1`; để hai mốc văn hoá riêng/tài trợ riêng ở `0` và mốc tổng trống nếu không cần thêm yêu cầu. Tất cả các mốc có giá trị dương được kiểm tra đồng thời.

Ví dụ 2 dấu văn hoá + 3 dấu tài trợ đáp ứng mốc cộng chung 5. Minigame được tính theo số game khác nhau có lượt hoàn tất đã lưu trên cùng tài khoản hộ chiếu; chỉ mở game hoặc chơi dở chưa được tính. Không thay đổi cấu hình đang chạy tự động. Chạy `pnpm db:migrate` để áp dụng V23 trước khi lưu các mốc mới.

Chạy `pnpm db:migrate` để áp dụng V20 trước khi dùng cấu hình theo nhóm.

Tại `/admin/passport`, ban tổ chức đặt số dấu tối thiểu cho từng nhóm:

- Gian thương mại: tối đa 24 dấu.
- Gian văn hoá: tối đa 5 dấu.
- Gian tài trợ: tối đa 8 dấu.

Nhập 0 để không yêu cầu nhóm đó. Người chơi phải đạt **tất cả** các mốc đã đặt. Ví dụ thương mại 3 và văn hoá 3 yêu cầu ghé ít nhất 3 gian thương mại khác nhau và 3 gian văn hoá khác nhau; 6 dấu thương mại không thể thay thế.

Mốc tổng là tùy chọn và được kiểm tra đồng thời nếu có. Cấu hình tổng trước V20 được giữ nguyên; có thể xoá mốc tổng khi chuyển hoàn toàn sang yêu cầu theo nhóm. Chỉ mở đổi quà khi có ít nhất một yêu cầu.

Nhóm gian dựa trên vị trí trong sơ đồ hiện tại. Mỗi gian chỉ cấp một dấu cho mỗi người chơi. Dấu đã nhận vẫn được tính nếu gian sau đó tạm dừng nhận dấu. Những hộ chiếu đã nhận quà không được nhận thêm khi cấu hình thay đổi.

Passport của người chơi và màn kiểm tra của admin hiển thị số dấu đã đạt/yêu cầu theo từng nhóm. Database kiểm tra lại toàn bộ điều kiện khi xác nhận trao quà.
