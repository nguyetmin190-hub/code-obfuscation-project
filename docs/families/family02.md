# family02 — Thống kê danh sách số nguyên

- **Mã nhóm mẫu:** `family02`.
- **Người phụ trách:** Thư.
- **Mã nguồn Clean:** `src/clean/family02.c`.
- **Ca kiểm thử tự động:** `tests/cases/family02.json`.
- **Mô tả ca kiểm thử:** `tests/family02.md`.

## 1. Chức năng

Thống kê danh sách số nguyên.

## 2. Cách nhập và miền giá trị

Danh sách số nguyên qua đối số dòng lệnh argv, không nhập qua stdin.

- Nhận từ 1 đến 100 đối số số nguyên.
- Mỗi số nằm trong khoảng -1000000 đến 1000000.
- Từ chối đối số không phải số nguyên hoặc vượt phạm vi.
- Số lượng đối số không hợp lệ được báo bằng thông báo hướng dẫn sử dụng.

## 3. Kết quả và lỗi

- **Khi xử lý thành công:** count=4 sum=10 positive=2 negative=1 zero=1\n
- **Khi có lỗi:** Đối số sai: stdout là invalid\n. Số lượng đối số sai: hướng dẫn sử dụng ở stderr.
- **Mã thoát thành công:** `0`.
- **Mã thoát khi đầu vào lỗi:** `2`.

Thông báo trong khối code được giữ đúng như chương trình đang in. Ký hiệu `\n` biểu thị một ký tự xuống dòng.

## 4. Trình tự xử lý

- parse_integer chuyển từng đối số bằng strtol và kiểm tra phạm vi.
- main duyệt danh sách bằng vòng lặp for.
- Cộng tổng và đếm số dương, số âm, số 0 trước khi in kết quả.

## 5. Biên dịch và chạy thử

Chạy trong Terminal của máy Linux x86_64, tại thư mục gốc repository.

```bash
mkdir -p bin/test
gcc -O0 -g -Wall -Wextra -Wpedantic src/clean/family02.c -o bin/test/family02
./bin/test/family02 5 -2 0 7
```

- `-O0`: tắt phần lớn tối ưu hóa.
- `-g`: thêm thông tin gỡ lỗi.
- `-o`: chỉ định đường dẫn chương trình đầu ra.

## 6. Kiểm thử bản tích hợp

- **Số ca:** 14.
- **Kết quả đã chạy:** 14/14 ca đạt trên từng biến thể Clean, Strings, Flat và UPX.
- **Hệ điều hành:** Linux x86_64.
- **Trình biên dịch:** GCC 14.2.0.
- **Bằng chứng:** `evidence/clean/family02.json` và log cùng tên trong các thư mục biến thể.
- **Cấu hình build:** `evidence/build.json`.

Chạy lại ca thử trên một binary:

```bash
.venv/bin/python tests/run_cases.py --binary bin/clean/family02 --family family02
```

## 7. Phần dùng trong đồ án

- **Flat:** biến đổi `parse_integer` thành các trạng thái và bộ điều phối.
- **Strings:** che các chuỗi thông báo rồi khôi phục trước khi sử dụng.
- **UPX:** đóng gói binary Clean sau khi build.
- **Đối chứng:** dùng cùng bộ ca JSON để so stdout, stderr và mã thoát giữa các biến thể.
