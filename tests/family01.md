# Ca kiểm thử family01 — Kiểm tra số nguyên tố

- Người phụ trách: Bách.
- Mã nguồn: `src/clean/family01.c`.
- Truyền input qua stdin. Thêm một ký tự xuống dòng trừ ca 15 và 24.
- Ký hiệu ␠ là một dấu cách thật. Trống nghĩa là không in byte nào.
- P: stdout `Ket qua: So nguyen to\n`, stderr trống, mã thoát 0.
- N: stdout `Ket qua: Khong phai so nguyen to\n`, stderr trống, mã thoát 0.
- E: stdout trống, stderr `Error: Can nhap mot so nguyen trong khoang 0 den 1000000000\n`, mã thoát 1.

| Ca | Input | Kết quả mong đợi |
|---|---|---|
| 01 | 0 | N |
| 02 | 1 | N |
| 03 | 2 | P |
| 04 | 3 | P |
| 05 | 4 | N |
| 06 | 9 | N |
| 07 | 25 | N |
| 08 | 49 | N |
| 09 | 97 | P |
| 10 | 9973 | P |
| 11 | 999999937 | P |
| 12 | 1000000000 | N |
| 13 | ␠␠17␠␠ | P |
| 14 | +17 | P |
| 15 | 17 (EOF, không xuống dòng) | P |
| 16 | 00017 | P |
| 17 | -1 | E |
| 18 | 1000000001 | E |
| 19 | abc | E |
| 20 | 1.5 | E |
| 21 | 17abc | E |
| 22 | 17 19 | E |
| 23 | 999999999999999999999999999 | E |
| 24 | EOF ngay lập tức | E |
| 25 | ␠␠␠ | E |
| 26 | 17 + 126 dấu cách + abc | E |

## Lệnh biên dịch

```bash
mkdir -p bin/test
gcc -O0 -g -Wall -Wextra -Wpedantic src/clean/family01.c -o bin/test/family01
printf '17\n' | ./bin/test/family01
```

## Kiểm thử đã thực hiện

- Ngày: 29/11/2026.
- Môi trường: macOS ARM64, Apple Clang 17.0.0.
- 26/26 ca đạt khi so stdout, stderr và mã thoát.
- 1101/1101 giá trị đối chiếu với sàng Eratosthenes đạt: toàn bộ 0..1000 và 100 giá trị chọn bằng random.Random(42).sample(range(1001,100001),100).
- 26/26 ca chạy với -fsanitize=undefined đạt.
- Build -Wall -Wextra -Wpedantic không có cảnh báo.
- Phần trên ghi lần kiểm thử ban đầu trên macOS. Kết quả bản tích hợp Linux/GCC được ghi bên dưới.

## Kết quả bản tích hợp Linux

- Hệ điều hành: Linux x86_64. Trình biên dịch: GCC.
- 26/26 ca trong tests/cases/family01.json đạt trên từng dạng Clean, Strings, Flat và UPX.
- Bộ JSON là đầu vào của runner. Các ca trong tài liệu Markdown ban đầu có thể chỉ là một tập con.
- Log stdout, stderr và mã thoát: evidence/clean/family01.json và các thư mục biến thể tương ứng.
- Phiên bản compiler và commit build: evidence/build.json.
