# Ca kiểm thử family04 — Phân loại tam giác

- Tác giả: Nga.
- Mã nguồn: src/clean/family04.c.
- Cách nhập: ba giá trị qua stdin, cách nhau bằng khoảng trắng.
- Mỗi đầu vào được kết thúc bằng một ký tự xuống dòng.
- Trong bảng, \n biểu thị đúng một ký tự xuống dòng.
- “Trống” nghĩa là không có dữ liệu in ra luồng đó.

## 1. Các ca thử và kết quả mong đợi

| Ca | Input | Stdout mong đợi | Stderr mong đợi | Mã thoát |
|---|---|---|---|---|
| 01 | 3 4 5 | Ket qua: Tam giac vuong\n | Trống | 0 |
| 02 | 1 2 3 | Ket qua: Khong phai tam giac\n | Trống | 0 |
| 03 | 5.5 5.5 5.5 | Ket qua: Tam giac deu\n | Trống | 0 |
| 04 | abc 4 5 | Trống | Error: Du lieu dau vao khong hop le\n | 1 |
| 05 | 5 5 6 | Ket qua: Tam giac can\n | Trống | 0 |
| 06 | 1 1 1.4142135623730951 | Ket qua: Tam giac vuong can\n | Trống | 0 |
| 07 | 4 5 6 | Ket qua: Tam giac thuong\n | Trống | 0 |
| 08 | 0 2 2 | Ket qua: Khong phai tam giac\n | Trống | 0 |
| 09 | -1 2 2 | Ket qua: Khong phai tam giac\n | Trống | 0 |
| 10 | nan 3 4 | Trống | Error: Canh phai la so huu han\n | 1 |
| 11 | inf 3 4 | Trống | Error: Canh phai la so huu han\n | 1 |
| 12 | 0.0003 0.0004 0.0006 | Ket qua: Tam giac thuong\n | Trống | 0 |
| 13 | 300000000 400000000 500000000 | Ket qua: Tam giac vuong\n | Trống | 0 |
| 14 | 5 3 4 | Ket qua: Tam giac vuong\n | Trống | 0 |
| 15 | 1 1 1.9999995 | Ket qua: Khong phai tam giac\n | Trống | 0 |

## 2. Lưu ý về sai số

Chương trình chuẩn hóa các cạnh bằng cách chia cho cạnh lớn nhất
và sử dụng EPS = 1e-6.

Ca 15 vẫn tạo thành một tam giác theo toán học, nhưng được chương trình
xếp vào “Khong phai tam giac” vì quá gần suy biến theo ngưỡng đã công bố.

## 3. Kết quả kiểm thử thực tế

- Ngày kiểm tra: 29/11/2026.
- Môi trường: Terminal trong GitHub Codespaces.
- Lệnh biên dịch:
  gcc -O0 -g src/clean/family04.c -o bin/test/family04
- Đã đối chiếu stdout, stderr và mã thoát bằng script Python.
- Kết quả: 15/15 ca PASS.

## Kết quả bản tích hợp Linux

- Hệ điều hành: Linux x86_64. Trình biên dịch: GCC.
- 18/18 ca trong tests/cases/family04.json đạt trên từng dạng Clean, Strings, Flat và UPX.
- Bộ JSON là đầu vào của runner. Các ca trong tài liệu Markdown ban đầu có thể chỉ là một tập con.
- Log stdout, stderr và mã thoát: evidence/clean/family04.json và các thư mục biến thể tương ứng.
- Phiên bản compiler và commit build: evidence/build.json.
