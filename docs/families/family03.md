# family03 — Tính ước chung lớn nhất

- **Mã nhóm mẫu:** `family03`.
- **Người phụ trách:** Minh.
- **Mã nguồn Clean:** `src/clean/family03.c`.
- **Ca kiểm thử tự động:** `tests/cases/family03.json`.
- **Mô tả ca kiểm thử:** `tests/family03.md`.

## 1. Chức năng

Tính ước chung lớn nhất.

## 2. Cách nhập và miền giá trị

Hai số nguyên không âm trên cùng dòng đầu của stdin.

- Mỗi số nằm trong khoảng 0 đến LLONG_MAX.
- Giữa hai số phải có ít nhất một ký tự khoảng trắng.
- Từ chối cặp 0 và 0 theo quy ước của chương trình.
- Từ chối số âm, thiếu số, chữ, token thừa, tràn số và dòng quá dài.
- Các dòng nhập sau dòng đầu không được sử dụng.

## 3. Kết quả và lỗi

- **Khi xử lý thành công:** In lời nhắc, trạng thái tính toán và GCD = 6 cho đầu vào ví dụ.
- **Khi có lỗi:** Thông báo lỗi ở stderr. Lời nhắc nhập vẫn có trong stdout.
- **Mã thoát thành công:** `0`.
- **Mã thoát khi đầu vào lỗi:** `1`.

Thông báo trong khối code được giữ đúng như chương trình đang in. Ký hiệu `\n` biểu thị một ký tự xuống dòng.

## 4. Trình tự xử lý

- main đọc một dòng và kiểm tra đủ hai số hợp lệ.
- gcd dùng thuật toán Euclid: lấy số dư a % b rồi thay a bằng b và b bằng số dư.
- Vòng lặp dừng khi b bằng 0. Giá trị a lúc đó là ước chung lớn nhất.

## 5. Biên dịch và chạy thử

Chạy trong Terminal của máy Linux x86_64, tại thư mục gốc repository.

```bash
mkdir -p bin/test
gcc -O0 -g -Wall -Wextra -Wpedantic src/clean/family03.c -o bin/test/family03
printf '48 18\n' | ./bin/test/family03
```

- `-O0`: tắt phần lớn tối ưu hóa.
- `-g`: thêm thông tin gỡ lỗi.
- `-o`: chỉ định đường dẫn chương trình đầu ra.

## 6. Kiểm thử bản tích hợp

- **Số ca:** 16.
- **Kết quả đã chạy:** 16/16 ca đạt trên từng biến thể Clean, Strings, Flat và UPX.
- **Hệ điều hành:** Linux x86_64.
- **Trình biên dịch:** GCC 13.3.0.
- **Bằng chứng:** `evidence/clean/family03.json` và log cùng tên trong các thư mục biến thể.
- **Cấu hình build:** `evidence/build.json`.

Chạy lại ca thử trên một binary:

```bash
.venv/bin/python tests/run_cases.py --binary bin/clean/family03 --family family03
```

## 7. Phần dùng trong đồ án

- **Flat:** biến đổi `gcd` thành các trạng thái và bộ điều phối.
- **Strings:** che các chuỗi thông báo rồi khôi phục trước khi sử dụng.
- **UPX:** đóng gói binary Clean sau khi build.
- **Đối chứng:** dùng cùng bộ ca JSON để so stdout, stderr và mã thoát giữa các biến thể.
