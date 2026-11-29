# family01 — Kiểm tra số nguyên tố

- **Mã nhóm mẫu:** `family01`.
- **Người phụ trách:** Bách.
- **Mã nguồn Clean:** `src/clean/family01.c`.
- **Ca kiểm thử tự động:** `tests/cases/family01.json`.
- **Mô tả ca kiểm thử:** `tests/family01.md`.

## 1. Chức năng

Kiểm tra số nguyên tố.

## 2. Cách nhập và miền giá trị

Một số nguyên trên dòng đầu của stdin.

- Nhận số nguyên thập phân từ 0 đến 1000000000.
- Cho phép dấu cộng và khoảng trắng ở đầu hoặc cuối dòng.
- 0 và 1 là dữ liệu hợp lệ nhưng không phải số nguyên tố.
- Chỉ xử lý dòng đầu. Nội dung các dòng sau không được dùng.
- Từ chối số âm, số thập phân, chữ, ký tự thừa và dòng quá dài.

## 3. Kết quả và lỗi

- **Khi xử lý thành công:** Ket qua: So nguyen to\n hoặc Ket qua: Khong phai so nguyen to\n
- **Khi có lỗi:** Thông báo lỗi ở stderr, stdout trống.
- **Mã thoát thành công:** `0`.
- **Mã thoát khi đầu vào lỗi:** `1`.

Thông báo trong khối code được giữ đúng như chương trình đang in. Ký hiệu `\n` biểu thị một ký tự xuống dòng.

## 4. Trình tự xử lý

- read_number đọc dòng, chuyển số bằng strtoll và kiểm tra đầu vào.
- is_prime xử lý riêng n < 2, n = 2 và số chẵn.
- Với số lẻ, thử các ước lẻ đến căn bậc hai bằng điều kiện divisor <= n / divisor.

## 5. Biên dịch và chạy thử

Chạy trong Terminal của máy Linux x86_64, tại thư mục gốc repository.

```bash
mkdir -p bin/test
gcc -O0 -g -Wall -Wextra -Wpedantic src/clean/family01.c -o bin/test/family01
printf '17\n' | ./bin/test/family01
```

- `-O0`: tắt phần lớn tối ưu hóa.
- `-g`: thêm thông tin gỡ lỗi.
- `-o`: chỉ định đường dẫn chương trình đầu ra.

## 6. Kiểm thử bản tích hợp

- **Số ca:** 26.
- **Kết quả đã chạy:** 26/26 ca đạt trên từng biến thể Clean, Strings, Flat và UPX.
- **Hệ điều hành:** Linux x86_64.
- **Trình biên dịch:** GCC 14.2.0.
- **Bằng chứng:** `evidence/clean/family01.json` và log cùng tên trong các thư mục biến thể.
- **Cấu hình build:** `evidence/build.json`.

Chạy lại ca thử trên một binary:

```bash
.venv/bin/python tests/run_cases.py --binary bin/clean/family01 --family family01
```

## 7. Phần dùng trong đồ án

- **Flat:** biến đổi `is_prime` thành các trạng thái và bộ điều phối.
- **Strings:** che các chuỗi thông báo rồi khôi phục trước khi sử dụng.
- **UPX:** đóng gói binary Clean sau khi build.
- **Đối chứng:** dùng cùng bộ ca JSON để so stdout, stderr và mã thoát giữa các biến thể.
