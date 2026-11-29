# family04 — Phân loại tam giác

- **Mã nhóm mẫu:** `family04`.
- **Người phụ trách:** Nga.
- **Mã nguồn Clean:** `src/clean/family04.c`.
- **Ca kiểm thử tự động:** `tests/cases/family04.json`.
- **Mô tả ca kiểm thử:** `tests/family04.md`.

## 1. Chức năng

Phân loại tam giác.

## 2. Cách nhập và miền giá trị

Ba số thực a, b, c qua stdin, cách nhau bằng khoảng trắng hoặc xuống dòng.

- Các giá trị phải biểu diễn được bằng double và là số hữu hạn.
- Đọc ba giá trị đầu tiên. Không kiểm tra phần nhập còn lại.
- Cạnh không dương được xử lý thành kết luận không phải tam giác.
- Sau khi sắp xếp p <= q <= r, chuẩn hóa x = p/r và y = q/r.
- Dùng EPS = 1e-6 trên các giá trị đã chuẩn hóa.
- Trường hợp x <= (1-y)+EPS được xếp là không phải tam giác, kể cả tam giác quá gần suy biến theo ngưỡng.

## 3. Kết quả và lỗi

- **Khi xử lý thành công:** Ket qua: Tam giac vuong\n cho ví dụ. Kết luận Khong phai tam giac cũng là xử lý thành công.
- **Khi có lỗi:** Sai định dạng hoặc có NaN/vô cực: stdout trống và thông báo lỗi ở stderr.
- **Mã thoát thành công:** `0`.
- **Mã thoát khi đầu vào lỗi:** `1`.

Thông báo trong khối code được giữ đúng như chương trình đang in. Ký hiệu `\n` biểu thị một ký tự xuống dòng.

## 4. Trình tự xử lý

- sort_sides sắp xếp ba cạnh tăng dần.
- classify_triangle kiểm tra tính hợp lệ rồi phân loại đều, vuông cân, vuông, cân hoặc thường.
- is_equal so chênh lệch tuyệt đối với EPS.

## 5. Biên dịch và chạy thử

Chạy trong Terminal của máy Linux x86_64, tại thư mục gốc repository.

```bash
mkdir -p bin/test
gcc -O0 -g -Wall -Wextra -Wpedantic src/clean/family04.c -o bin/test/family04
printf '3 4 5\n' | ./bin/test/family04
```

- `-O0`: tắt phần lớn tối ưu hóa.
- `-g`: thêm thông tin gỡ lỗi.
- `-o`: chỉ định đường dẫn chương trình đầu ra.

## 6. Kiểm thử bản tích hợp

- **Số ca:** 18.
- **Kết quả đã chạy:** 18/18 ca đạt trên từng biến thể Clean, Strings, Flat và UPX.
- **Hệ điều hành:** Linux x86_64.
- **Trình biên dịch:** GCC 14.2.0.
- **Bằng chứng:** `evidence/clean/family04.json` và log cùng tên trong các thư mục biến thể.
- **Cấu hình build:** `evidence/build.json`.

Chạy lại ca thử trên một binary:

```bash
.venv/bin/python tests/run_cases.py --binary bin/clean/family04 --family family04
```

## 7. Phần dùng trong đồ án

- **Flat:** biến đổi `sort_sides` thành các trạng thái và bộ điều phối.
- **Strings:** che các chuỗi thông báo rồi khôi phục trước khi sử dụng.
- **UPX:** đóng gói binary Clean sau khi build.
- **Đối chứng:** dùng cùng bộ ca JSON để so stdout, stderr và mã thoát giữa các biến thể.
