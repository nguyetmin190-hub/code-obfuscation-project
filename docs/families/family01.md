# Hồ sơ family01 — Kiểm tra số nguyên tố

- Người phụ trách: Bách.
- Mã nguồn: src/clean/family01.c.
- Ca kiểm thử: tests/family01.md.
- Cấu hình bộ chính: gcc -O0 -g. Không cần -lm hoặc -static.

## 1. Chức năng

Nhận số nguyên n và xác định n có phải số nguyên tố hay không.

Số nguyên tố là số nguyên từ 2 trở lên, chỉ có hai ước dương là 1 và chính nó.

0 và 1 là đầu vào hợp lệ nhưng không phải số nguyên tố.

## 2. Đầu vào

Nhập qua stdin, không dùng argv.

Dòng đầu chứa đúng một số nguyên hệ thập phân trong khoảng 0 đến 1000000000.

Chấp nhận dấu cộng, số 0 ở đầu và khoảng trắng trước hoặc sau số.

Dòng cuối có thể kết thúc bằng EOF nếu bộ đệm đã đọc hết dòng.

Chỉ xử lý dòng đầu. Nội dung các dòng sau không được sử dụng.

Bộ đệm có 128 byte. Dòng bị cắt trước khi đọc hết sẽ bị từ chối.

Số âm, số vượt giới hạn, số thập phân, chữ, hai số trên cùng dòng, dòng trống và tràn kiểu long long đều bị từ chối.

## 3. Đầu ra

Số nguyên tố: stdout là Ket qua: So nguyen to\n.

Số hợp lệ không nguyên tố: stdout là Ket qua: Khong phai so nguyen to\n.

Hai trường hợp này có stderr trống và mã thoát 0.

Đầu vào lỗi: stdout trống, stderr là Error: Can nhap mot so nguyen trong khoang 0 den 1000000000\n, mã thoát 1.

Ký hiệu \n ở trên là đúng một ký tự xuống dòng.

Không có lời nhắc nhập trước kết quả.

## 4. Cách xử lý

read_number dùng fgets và strtoll để đọc số.

Hàm kiểm tra dòng bị cắt, lỗi ERANGE, ký tự thừa và phạm vi giá trị.

is_prime xử lý riêng n < 2, n = 2 và số chẵn.

Với số lẻ, thử ước lẻ từ 3 đến căn bậc hai của n.

Điều kiện divisor <= n / divisor tránh phép nhân có thể tràn.

Tìm được một ước thì trả về 0. Không tìm được ước thì trả về 1.

Thời gian O(sqrt(n)), bộ nhớ phụ O(1).

## 5. Dùng cho đồ án

Các chuỗi kết quả và lỗi dùng cho biến thể Strings.

Các nhánh và vòng lặp trong is_prime dùng cho Flat và minh họa CFG.

Bản Clean là chương trình lành tính, chưa có UPX, XOR hay dispatcher.

Giữ nguyên nhập, xuất và mã thoát khi tạo biến thể.

## 6. Build trong Codespace

mkdir -p bin/test
gcc -O0 -g -Wall -Wextra -Wpedantic src/clean/family01.c -o bin/test/family01
printf '17\n' | ./bin/test/family01

-O0 tắt phần lớn tối ưu hóa. -g thêm thông tin gỡ lỗi.

-Wall -Wextra -Wpedantic bật cảnh báo khi kiểm tra.

## 7. Trạng thái

Kết quả và môi trường kiểm thử thực tế ghi trong tests/family01.md.

Không nộp binary chạy thử trong bộ ba tệp nguồn.

## Kết quả bản tích hợp Linux

- Hệ điều hành: Linux x86_64. Trình biên dịch: GCC.
- 26/26 ca trong tests/cases/family01.json đạt trên từng dạng Clean, Strings, Flat và UPX.
- Bộ JSON là đầu vào của runner. Các ca trong tài liệu Markdown ban đầu có thể chỉ là một tập con.
- Log stdout, stderr và mã thoát: evidence/clean/family01.json và các thư mục biến thể tương ứng.
- Phiên bản compiler và commit build: evidence/build.json.
