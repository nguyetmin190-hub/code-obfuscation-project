# Kiểm tra giao diện và đồ thị

- Giao diện có hai tab: Phân tích binary và Đối chiếu.
- Mỗi bên đối chiếu chọn mẫu sẵn hoặc tải tệp ELF riêng. Có thể thay tệp và phân tích lại.
- Histogram, entropy và CFG có chế độ mở rộng. Nội dung SVG được di chuyển, giữ nguyên tương tác và không nhân bản ID.
- Đóng bằng nút Đóng hoặc Escape. Focus trở về nút mở.
- CFG bố trí theo tầng bằng Dagre. Định tuyến bổ sung tránh đi xuyên qua khối khác, giữ nguyên các cạnh API.
- Cạnh nhảy, cạnh đi tiếp và cạnh quay lại được phân biệt. Nhảy gián tiếp chưa giải được thông báo rõ.
- Hoạt ảnh ngắn khi xuất hiện dữ liệu, có hỗ trợ prefers-reduced-motion. Không mô phỏng thực thi chương trình.

## Kết quả kiểm tra tự động

- Linux x86_64, GCC 13.3.0: 63/63 pytest đạt.
- 90 ca cho bốn biến thể: 360/360 đạt. Giải nén UPX: thêm 90/90 đạt và khớp từng byte với Clean.
- jsdom: đạt phân tích, hai upload, thay tệp, thiếu tệp, mở rộng, Escape, trả focus và bảo toàn node/cạnh CFG.
- Kiểm tra hình học độc lập lấy 100 điểm trên mỗi đoạn SVG: 526 cạnh, không phát hiện đi xuyên khối khác trên các CFG main và sort_sides dùng trong kiểm thử. Kết quả này không chứng minh đúng cho mọi đồ thị tùy ý.
- Dữ liệu đánh giá nằm trong evaluation/results và docs/RESULTS.md.
