# Family05 — Collatz

- **Tác giả:** Tường
- **Mã family:** family05
- **Nhánh nguồn:** `source/family05-tuong`
- **Nhánh test (tập Test) trong split.json:** `test`

## Chức năng

Chương trình tính **dãy Collatz (3n+1)**: nhận một số nguyên dương `n`, lặp lại quy tắc:
- nếu `n` chẵn → `n = n / 2`
- nếu `n` lẻ → `n = 3*n + 1`

cho đến khi `n = 1`, đếm số bước đã thực hiện và in kết quả ra màn hình.

## Cách truyền dữ liệu

- Nhận dữ liệu qua **stdin** (nhập một dòng từ bàn phím/redirect), không dùng đối số dòng lệnh (argv).
- Chương trình đọc cả dòng bằng `fgets` (bộ đệm 256 byte) rồi đổi sang số bằng `strtoll`.
- Định dạng: một số nguyên thập phân duy nhất trên dòng. Cho phép khoảng trắng ở đầu và cuối; còn ký tự khác phía sau số thì bị từ chối (ví dụ `1.5` và `6abc` báo lỗi).

## Miền giá trị hợp lệ

- `1 ≤ n ≤ 1.000.000.000 (10^9)`.
- `n ≤ 0`: báo lỗi ra stderr, thoát với mã `1`.
- `n > 10^9`: báo lỗi ra stderr, thoát với mã `1`.
- Input không phải số nguyên (không có chữ số, có ký tự thừa sau số, hoặc rỗng/EOF): báo lỗi ra stderr, thoát với mã `1`.
- Số vượt phạm vi `long long` (`errno == ERANGE`): báo lỗi ra stderr, thoát với mã `1`.
- Dòng nhập quá dài (đầy bộ đệm mà không gặp xuống dòng, bị cắt): báo lỗi ra stderr, thoát với mã `1`, không tính trên phần bị cắt.
- Giới hạn số vòng lặp tối đa: `MAX_STEPS = 100000`. Nếu vượt quá (về lý thuyết dãy Collatz chưa được chứng minh luôn hội tụ với mọi n), chương trình dừng và báo cảnh báo ra stderr, thoát với mã `2`.
- Có kiểm tra tràn số (overflow) trước khi tính `3*n + 1`; nếu phát hiện nguy cơ tràn, thoát với mã `3`.

## Trạng thái

- Đã tự biên dịch bằng `gcc -O0 -g -Wall -Wextra` — không có cảnh báo.
- Đã tự chạy thử đủ 3 ca bắt buộc (và 6 ca phụ) trong `tests/family05.md`, kết quả khớp hoàn toàn với mong đợi (stdout, stderr, mã thoát).

## Kết quả bản tích hợp Linux

- Hệ điều hành: Linux x86_64. Trình biên dịch: GCC.
- 16/16 ca trong tests/cases/family05.json đạt trên từng dạng Clean, Strings, Flat và UPX.
- Bộ JSON là đầu vào của runner. Các ca trong tài liệu Markdown ban đầu có thể chỉ là một tập con.
- Log stdout, stderr và mã thoát: evidence/clean/family05.json và các thư mục biến thể tương ứng.
- Phiên bản compiler và commit build: evidence/build.json.
