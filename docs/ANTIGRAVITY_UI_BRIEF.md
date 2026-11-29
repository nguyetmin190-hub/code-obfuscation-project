# Yêu cầu làm lại giao diện detector

## Mục tiêu

Thiết kế và triển khai lại giao diện web hiện tại. Người dùng đã đánh giá giao diện cũ không đạt và yêu cầu Antigravity phụ trách thiết kế. Đây là phòng thí nghiệm phục vụ nhóm sinh viên mới học dịch ngược, demo giữa kỳ về phát hiện làm rối mã trên chương trình lành tính.

Hãy tự đề xuất và thực hiện một thiết kế chỉn chu, có cá tính và dễ hiểu. Không chỉ đổi vài màu hoặc bo góc. Ưu tiên phân cấp thị giác, bố cục thoáng, nội dung tiếng Việt ngắn gọn, trải nghiệm có hướng dẫn và các đồ thị tương tác thực sự hữu ích.

## Phạm vi sửa

- ui/templates/index.html
- ui/static/style.css
- ui/static/app.js
- Có thể thêm tài nguyên cục bộ dưới ui/static.
- Không sửa bộ luật, kết quả đánh giá, nguồn C, manifest hoặc tests để làm demo đẹp.
- Không deploy công khai, không commit/push/merge GitHub. Để phần tích hợp và kiểm thử cho phiên điều phối.

## Hợp đồng backend đang có

Đọc ui/app.py, detector/src/service.py và schema JSON trước khi làm.

- GET /api/samples: danh sách sample_id, family, variant, split.
- POST /api/analyze, JSON {"sample_id":"family04-clean"}: phân tích mẫu có sẵn.
- POST /api/analyze, multipart file: phân tích tĩnh tệp upload.
- Kết quả có status, sha256, predicted_label, reason (mảng), features, rule_version, config_sha256.
- GET /api/cfg?sample_id=family04-clean&function=sort_sides: functions, blocks, edges, unresolved_indirect_edges; có thể UNAVAILABLE.
- GET /api/metrics: kết quả development và test, confusion_matrix, per_class, accuracy, macro_f1, coverage.
- GET /api/rules: ngưỡng thật.
- GET /api/export?kind=metrics|predictions|manifest: tải tệp kết quả.

## Chức năng phải giữ

1. Chọn mẫu nhóm hoặc upload ELF, nút phân tích, trạng thái đang chạy và lỗi rõ ràng.
2. Hiển thị nhãn dự đoán, lý do, hash, entropy, kích thước và các đặc trưng thật. Nhãn thật trong danh sách mẫu phải phân biệt rõ với dự đoán.
3. Biểu đồ phân bố 256 giá trị byte và entropy theo cửa sổ, có tooltip/nhãn trục/đơn vị dễ hiểu.
4. CFG từ API, chọn hàm, chọn block để xem hợp ngữ. Đồ thị có thao tác phóng/thu hoặc di chuyển nếu hữu ích. Cạnh/khối chưa hiển thị hay nhảy gián tiếp chưa giải phải báo rõ.
5. Đối chiếu hai binary Clean và bản làm rối.
6. Trang kiểm chứng có bảng điểm, ma trận nhầm lẫn và tải output. Kết quả test thật đang là 6/8 = 75%, không phải 100%.
7. Tải JSON/CSV của phân tích hiện tại.

## Nguyên tắc trình bày

- Nội dung tiếng Việt. Giữ tên kỹ thuật/API/nhãn Clean, UPX, Strings, Flat, UNKNOWN khi cần và kèm giải thích dễ hiểu.
- Dùng “Mã nhóm mẫu” cho family và “Người phụ trách” cho thành viên. Không dùng lẫn “tác giả”, “người trình bày”.
- Có khoảng cách đoạn, bullet khi cần. Không nhồi nhiều ý vào một dòng.
- Hỗ trợ desktop và điện thoại, bàn phím, focus rõ, prefers-reduced-motion.
- Motion/SVG chỉ giúp giải thích luồng dữ liệu hoặc tương tác. Không đưa số đo/nhãn giả vào giao diện thật.
- Không tải font/thư viện từ CDN. Demo phải hoạt động khi mở được app nội bộ mà không có mạng ngoài.
- Không thực thi binary upload.

## Kiểm chứng và bàn giao

Chạy Flask để kiểm tra giao diện trên trình duyệt thật nếu môi trường cho phép. Backend phân tích ELF có thể chạy trên macOS, nhưng các binary mẫu Linux chỉ được đọc tĩnh trên máy Mac, không chạy chúng.

Tóm tắt các tệp đã sửa và những kiểm tra đã thực hiện. Không giả kết quả kiểm thử. Để lại ảnh chụp kiểm tra trong thư mục tạm nếu có, không đưa thông tin cá nhân vào ảnh.
