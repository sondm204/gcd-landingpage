# Điều kiện đổi quà hộ chiếu

Chạy `pnpm db:migrate` để áp dụng V20 trước khi dùng cấu hình theo nhóm.

Tại `/admin/passport`, ban tổ chức đặt số dấu tối thiểu cho từng nhóm:

- Gian thương mại: tối đa 24 dấu.
- Gian văn hoá: tối đa 5 dấu.
- Gian tài trợ: tối đa 8 dấu.

Nhập 0 để không yêu cầu nhóm đó. Người chơi phải đạt **tất cả** các mốc đã đặt. Ví dụ thương mại 3 và văn hoá 3 yêu cầu ghé ít nhất 3 gian thương mại khác nhau và 3 gian văn hoá khác nhau; 6 dấu thương mại không thể thay thế.

Mốc tổng là tùy chọn và được kiểm tra đồng thời nếu có. Cấu hình tổng trước V20 được giữ nguyên; có thể xoá mốc tổng khi chuyển hoàn toàn sang yêu cầu theo nhóm. Chỉ mở đổi quà khi có ít nhất một yêu cầu.

Nhóm gian dựa trên vị trí trong sơ đồ hiện tại. Mỗi gian chỉ cấp một dấu cho mỗi người chơi. Dấu đã nhận vẫn được tính nếu gian sau đó tạm dừng nhận dấu. Những hộ chiếu đã nhận quà không được nhận thêm khi cấu hình thay đổi.

Passport của người chơi và màn kiểm tra của admin hiển thị số dấu đã đạt/yêu cầu theo từng nhóm. Database kiểm tra lại toàn bộ điều kiện khi xác nhận trao quà.
