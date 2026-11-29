# family05 — Tính số bước của dãy Collatz

- **Mã nhóm mẫu:** `family05`.
- **Người phụ trách:** Tường.
- **Mã nguồn Clean:** `src/clean/family05.c`.
- **Ca kiểm thử tự động:** `tests/cases/family05.json`.
- **Mô tả ca kiểm thử:** `tests/family05.md`.

## 1. Chức năng

Tính số bước của dãy Collatz.

## 2. Cách nhập và miền giá trị

Một số nguyên dương trên dòng đầu của stdin.

- Nhận số nguyên từ 1 đến 1000000000.
- Cho phép khoảng trắng ở đầu hoặc cuối dòng.
- Dùng fgets và strtoll để từ chối 1.5, 6abc và số vượt long long.
- Từ chối dòng bị cắt do vượt bộ đệm 256 byte.
- Chặn tràn số trước phép tính 3*n+1.
- Dừng cảnh báo nếu số bước chạm giới hạn 100000.

## 3. Kết quả và lỗi

- **Khi xử lý thành công:** In banner, lời nhắc và kết quả dãy từ n = 6 về 1 sau 8 bước.
- **Khi có lỗi:** Lỗi đầu vào ở stderr. stdout vẫn có banner và lời nhắc, kết thúc bằng một dấu cách, không xuống dòng.
- **Mã thoát thành công:** `0`.
- **Mã thoát khi đầu vào lỗi:** `1`.
- **Mã thoát 2:** đạt giới hạn số bước.
- **Mã thoát 3:** phát hiện nguy cơ tràn phép tính Collatz.

Thông báo trong khối code được giữ đúng như chương trình đang in. Ký hiệu `\n` biểu thị một ký tự xuống dòng.

## 4. Trình tự xử lý

- main đọc và kiểm tra một số nguyên dương.
- Nếu số hiện tại chẵn, chia cho 2. Nếu lẻ, nhân 3 rồi cộng 1.
- Đếm số bước đến khi giá trị bằng 1 và in kết quả.

## 5. Biên dịch và chạy thử

Chạy trong Terminal của máy Linux x86_64, tại thư mục gốc repository.

```bash
mkdir -p bin/test
gcc -O0 -g -Wall -Wextra -Wpedantic src/clean/family05.c -o bin/test/family05
printf '6\n' | ./bin/test/family05
```

- `-O0`: tắt phần lớn tối ưu hóa.
- `-g`: thêm thông tin gỡ lỗi.
- `-o`: chỉ định đường dẫn chương trình đầu ra.

## 6. Kiểm thử bản tích hợp

- **Số ca:** 16.
- **Kết quả đã chạy:** 16/16 ca đạt trên từng biến thể Clean, Strings, Flat và UPX.
- **Hệ điều hành:** Linux x86_64.
- **Trình biên dịch:** GCC 14.2.0.
- **Bằng chứng:** `evidence/clean/family05.json` và log cùng tên trong các thư mục biến thể.
- **Cấu hình build:** `evidence/build.json`.

Chạy lại ca thử trên một binary:

```bash
.venv/bin/python tests/run_cases.py --binary bin/clean/family05 --family family05
```

## 7. Phần dùng trong đồ án

- **Flat:** biến đổi `vòng lặp Collatz trong main` thành các trạng thái và bộ điều phối.
- **Strings:** che các chuỗi thông báo rồi khôi phục trước khi sử dụng.
- **UPX:** đóng gói binary Clean sau khi build.
- **Đối chứng:** dùng cùng bộ ca JSON để so stdout, stderr và mã thoát giữa các biến thể.
