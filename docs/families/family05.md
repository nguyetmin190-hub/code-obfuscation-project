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

- Nhận dữ liệu qua **stdin** (nhập một số nguyên từ bàn phím/redirect), không dùng đối số dòng lệnh (argv).
- Định dạng: một số nguyên, có thể có dấu `-` nếu không hợp lệ.

## Miền giá trị hợp lệ

- `1 ≤ n ≤ 1.000.000.000 (10^9)`.
- `n ≤ 0`: báo lỗi ra stderr, thoát với mã `1`.
- `n > 10^9`: báo lỗi ra stderr, thoát với mã `1`.
- Input không phải số nguyên: báo lỗi ra stderr, thoát với mã `1`.
- Giới hạn số vòng lặp tối đa: `MAX_STEPS = 100000`. Nếu vượt quá (về lý thuyết dãy Collatz chưa được chứng minh luôn hội tụ với mọi n), chương trình dừng và báo cảnh báo ra stderr, thoát với mã `2`.
- Có kiểm tra tràn số (overflow) trước khi tính `3*n + 1`; nếu phát hiện nguy cơ tràn, thoát với mã `3`.

## Trạng thái

- Đã tự biên dịch bằng `gcc -O0 -g -Wall -Wextra` — không có cảnh báo.
- Đã tự chạy thử đủ 3 ca bắt buộc (và 3 ca phụ) trong `tests/family05.md`, kết quả khớp hoàn toàn với mong đợi.