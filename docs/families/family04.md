# Hồ sơ chương trình family04

- Tác giả: Nga.
- Mã family: family04.
- Đề tài: Phân loại tam giác theo độ dài ba cạnh.
- Mã nguồn: src/clean/family04.c.
- Ca kiểm thử: tests/family04.md.
- Nhập dữ liệu: stdin.
- Cấu hình biên dịch bộ chính: -O0 -g.

## 1. Chức năng

Chương trình đọc ba giá trị a, b, c, sắp xếp tăng dần
và phân loại thành một trong sáu kết quả:

- Khong phai tam giac
- Tam giac deu
- Tam giac vuong can
- Tam giac vuong
- Tam giac can
- Tam giac thuong

Các thông báo trong chương trình dùng tiếng Việt không dấu.

## 2. Đầu vào và xử lý lỗi

Đầu vào là ba giá trị biểu diễn được bằng kiểu double,
cách nhau bằng khoảng trắng hoặc xuống dòng.

Chương trình đọc ba giá trị đầu tiên bằng scanf.
Bản hiện tại không kiểm tra nội dung còn thừa sau ba giá trị.

Nếu không đọc đủ ba giá trị:
- stdout trống.
- stderr: Error: Du lieu dau vao khong hop le\n
- Mã thoát: 1.

Nếu có NaN hoặc vô cực:
- stdout trống.
- stderr: Error: Canh phai la so huu han\n
- Mã thoát: 1.

Nếu có cạnh bằng 0 hoặc âm:
- stdout: Ket qua: Khong phai tam giac\n
- stderr trống.
- Mã thoát: 0.

Mã thoát 0 ở trường hợp cuối nghĩa là chương trình đã xử lý
thành công và kết luận ba cạnh không tạo thành tam giác.

## 3. Quy ước so sánh số thực

EPS = 1e-6.

Sau khi sắp xếp các cạnh thành p <= q <= r và kiểm tra p > 0,
chương trình chuẩn hóa:

- x = p / r
- y = q / r
- Cạnh lớn nhất trở thành 1.

Các phép kiểm tra dùng các giá trị đã chuẩn hóa.

Chương trình loại trường hợp x <= (1 - y) + EPS.
Vì vậy, kết quả “Khong phai tam giac” bao gồm cả trường hợp
suy biến và trường hợp quá gần suy biến trong ngưỡng này.

Hai giá trị chuẩn hóa được xem là bằng nhau nếu chênh lệch
tuyệt đối không vượt EPS.

Đây là phân loại gần đúng theo sai số đã công bố,
không phải kiểm tra hình học chính xác tuyệt đối.

## 4. Đầu ra bình thường

stdout: Ket qua: <Loai_tam_giac>\n
stderr: trống.
Mã thoát: 0.

## 5. Cấu trúc phục vụ đồ án

- sort_sides: hai vòng lặp for và điều kiện đổi chỗ.
- classify_triangle: các nhánh kiểm tra và phân loại.
- is_equal: phép so sánh có điều kiện.
- Các chuỗi kết quả và báo lỗi phục vụ nghiên cứu che chuỗi.

Nguồn này là chương trình lành tính, chưa áp dụng UPX,
che chuỗi hoặc làm phẳng luồng điều khiển.

## 6. Trạng thái kiểm thử trong Codespace
- Đã biên dịch thành công bằng:
  gcc -O0 -g src/clean/family04.c -o bin/test/family04
- Đã chạy 15 ca trong tests/family04.md.
- Đã đối chiếu stdout, stderr và mã thoát.
- Kết quả: 15/15 ca PASS.
- Ngày kiểm tra: 29/11/2026.

## Kết quả bản tích hợp Linux

- Hệ điều hành: Linux x86_64. Trình biên dịch: GCC.
- 18/18 ca trong tests/cases/family04.json đạt trên từng dạng Clean, Strings, Flat và UPX.
- Bộ JSON là đầu vào của runner. Các ca trong tài liệu Markdown ban đầu có thể chỉ là một tập con.
- Log stdout, stderr và mã thoát: evidence/clean/family04.json và các thư mục biến thể tương ứng.
- Phiên bản compiler và commit build: evidence/build.json.
