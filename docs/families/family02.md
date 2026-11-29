# Family02 — Clean Program

## Thông tin chương trình

- **Family ID:** `family02`
- **Người phụ trách:** Thư
- **Biến thể:** Clean
- **Ngôn ngữ:** C
- **File nguồn:** `src/clean/family02.c`
- **Chức năng:** Tính tổng và phân loại một danh sách số nguyên thành số dương, số âm và số 0.

## Cách nhập dữ liệu

Chương trình nhận số nguyên thông qua đối số dòng lệnh (`argv`).

Ví dụ:

```bash
./bin/test/family02 5 -2 0 7
```

## Quy tắc đầu vào

- Nhận từ 1 đến 100 số nguyên.
- Mỗi số nằm trong khoảng `[-1000000, 1000000]`.
- Nếu số lượng đối số không hợp lệ, chương trình in hướng dẫn sử dụng ra `stderr` và trả mã thoát `2`.
- Nếu một đối số không phải số nguyên hợp lệ hoặc nằm ngoài giới hạn, chương trình in `invalid` ra `stdout` và trả mã thoát `2`.

## Kết quả

Khi đầu vào hợp lệ, chương trình in:
- Số lượng giá trị đã đọc (`count`).
- Tổng các giá trị (`sum`).
- Số lượng số dương (`positive`).
- Số lượng số âm (`negative`).
- Số lượng số 0 (`zero`).

## Cấu trúc điều khiển

- Hàm `parse_integer`: chuyển đổi và kiểm tra từng giá trị.
- Hàm `main`: kiểm tra số lượng đối số, duyệt các giá trị bằng vòng lặp `for`, phân loại bằng `if / else if / else` và in kết quả.

## Build

```bash
gcc -O0 -g src/clean/family02.c -o bin/test/family02
```

- `-O0`: tắt phần lớn tối ưu hóa.
- `-g`: thêm thông tin gỡ lỗi.
- `-o`: xác định đường dẫn file chương trình đầu ra.

## Kết quả bản tích hợp Linux

- Hệ điều hành: Linux x86_64. Trình biên dịch: GCC.
- 14/14 ca trong tests/cases/family02.json đạt trên từng dạng Clean, Strings, Flat và UPX.
- Bộ JSON là đầu vào của runner. Các ca trong tài liệu Markdown ban đầu có thể chỉ là một tập con.
- Log stdout, stderr và mã thoát: evidence/clean/family02.json và các thư mục biến thể tương ứng.
- Phiên bản compiler và commit build: evidence/build.json.
