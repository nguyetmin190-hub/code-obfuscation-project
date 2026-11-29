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

## Trạng thái kiểm thử

- **Trạng thái:** Chưa xác nhận.
- Chỉ đổi trạng thái thành `Passed` sau khi chạy các ca thử và đối chiếu được `Stdout`, `Stderr`, `Exit code` thực tế với `tests/family02.md`.

## Build and Test Record

### Test environment
- Operating system: macOS
- OS identifier (`uname -s`): Darwin
- Architecture: [ghi kết quả thực tế của `uname -m`]
- Compiler: Apple Clang
- Compiler version: [ghi phiên bản thực tế từ `clang --version`]
- Build command: `clang -O0 -g src/clean/family02.c -o bin/test/family02`

### Test results
- Test specification: `tests/family02.md`
- Total test cases: 7
- Passed: [điền số ca thực tế đạt]
- Failed: [điền số ca thực tế không đạt]
- Test status: [7/7 passed nếu tất cả ca đều đạt; nếu không, ghi đúng kết quả]
- Test platform: macOS with Apple Clang
- Note: This record documents a macOS/Apple Clang test run. It is not a GCC/Linux test record.
