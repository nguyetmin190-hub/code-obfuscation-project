# Ca kiểm thử family05 — Tính số bước của dãy Collatz

- **Mã nhóm mẫu:** `family05`.
- **Người phụ trách:** Tường.
- **Mã nguồn Clean:** `src/clean/family05.c`.
- **Tệp dữ liệu ca thử:** `tests/cases/family05.json`.
- **Số ca:** 16.

## 1. Quy ước đọc ca thử

- `stdin`: dữ liệu gửi vào luồng nhập chuẩn.
- `argv`: danh sách đối số sau tên chương trình.
- `stdout`: nội dung mong đợi ở luồng kết quả.
- `stderr`: nội dung mong đợi ở luồng báo lỗi.
- `exit_code`: mã thoát mong đợi.
- Chuỗi rỗng `""` nghĩa là không có byte nào.
- `\n` trong chuỗi JSON nghĩa là đúng một ký tự xuống dòng.
- `{program}` được runner thay bằng đường dẫn binary thực tế.

## 2. Các ca thử

### Ca 01

```json
{
  "stdin": "6\n",
  "argv": [],
  "stdout": "=== CHUONG TRINH COLLATZ (family05) ===\nNhap mot so nguyen duong n (1 <= n <= 1000000000): Bat dau day Collatz tu n = 6\nKET QUA: Day Collatz tu n = 6 da ve 1 sau 8 buoc.\nCHUONG TRINH KET THUC THANH CONG.\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 02

```json
{
  "stdin": "1\n",
  "argv": [],
  "stdout": "=== CHUONG TRINH COLLATZ (family05) ===\nNhap mot so nguyen duong n (1 <= n <= 1000000000): Bat dau day Collatz tu n = 1\nKET QUA: Day Collatz tu n = 1 da ve 1 sau 0 buoc.\nCHUONG TRINH KET THUC THANH CONG.\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 03

```json
{
  "stdin": "  +6  \n",
  "argv": [],
  "stdout": "=== CHUONG TRINH COLLATZ (family05) ===\nNhap mot so nguyen duong n (1 <= n <= 1000000000): Bat dau day Collatz tu n = 6\nKET QUA: Day Collatz tu n = 6 da ve 1 sau 8 buoc.\nCHUONG TRINH KET THUC THANH CONG.\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 04

```json
{
  "stdin": "6",
  "argv": [],
  "stdout": "=== CHUONG TRINH COLLATZ (family05) ===\nNhap mot so nguyen duong n (1 <= n <= 1000000000): Bat dau day Collatz tu n = 6\nKET QUA: Day Collatz tu n = 6 da ve 1 sau 8 buoc.\nCHUONG TRINH KET THUC THANH CONG.\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 05

```json
{
  "stdin": "1000000000\n",
  "argv": [],
  "stdout": "=== CHUONG TRINH COLLATZ (family05) ===\nNhap mot so nguyen duong n (1 <= n <= 1000000000): Bat dau day Collatz tu n = 1000000000\nKET QUA: Day Collatz tu n = 1000000000 da ve 1 sau 100 buoc.\nCHUONG TRINH KET THUC THANH CONG.\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 06

```json
{
  "stdin": "-5\n",
  "argv": [],
  "stdout": "=== CHUONG TRINH COLLATZ (family05) ===\nNhap mot so nguyen duong n (1 <= n <= 1000000000): ",
  "stderr": "LOI: n phai la so nguyen duong (n > 0). Gia tri nhan duoc: -5\n",
  "exit_code": 1
}
```

### Ca 07

```json
{
  "stdin": "0\n",
  "argv": [],
  "stdout": "=== CHUONG TRINH COLLATZ (family05) ===\nNhap mot so nguyen duong n (1 <= n <= 1000000000): ",
  "stderr": "LOI: n phai la so nguyen duong (n > 0). Gia tri nhan duoc: 0\n",
  "exit_code": 1
}
```

### Ca 08

```json
{
  "stdin": "1000000001\n",
  "argv": [],
  "stdout": "=== CHUONG TRINH COLLATZ (family05) ===\nNhap mot so nguyen duong n (1 <= n <= 1000000000): ",
  "stderr": "LOI: n vuot qua gioi han cho phep (toi da 1000000000).\n",
  "exit_code": 1
}
```

### Ca 09

```json
{
  "stdin": "99999999999999999999\n",
  "argv": [],
  "stdout": "=== CHUONG TRINH COLLATZ (family05) ===\nNhap mot so nguyen duong n (1 <= n <= 1000000000): ",
  "stderr": "LOI: So nhap vao nam ngoai pham vi so nguyen 64 bit.\n",
  "exit_code": 1
}
```

### Ca 10

```json
{
  "stdin": "6                                                                                                                                                                                                                                                              abc\n",
  "argv": [],
  "stdout": "=== CHUONG TRINH COLLATZ (family05) ===\nNhap mot so nguyen duong n (1 <= n <= 1000000000): ",
  "stderr": "LOI: Dong nhap qua dai.\n",
  "exit_code": 1
}
```

### Ca 11

```json
{
  "stdin": "abc\n",
  "argv": [],
  "stdout": "=== CHUONG TRINH COLLATZ (family05) ===\nNhap mot so nguyen duong n (1 <= n <= 1000000000): ",
  "stderr": "LOI: Du lieu nhap khong hop le. Vui long nhap mot so nguyen.\n",
  "exit_code": 1
}
```

### Ca 12

```json
{
  "stdin": "1.5\n",
  "argv": [],
  "stdout": "=== CHUONG TRINH COLLATZ (family05) ===\nNhap mot so nguyen duong n (1 <= n <= 1000000000): ",
  "stderr": "LOI: Du lieu nhap khong hop le. Vui long nhap mot so nguyen.\n",
  "exit_code": 1
}
```

### Ca 13

```json
{
  "stdin": "6abc\n",
  "argv": [],
  "stdout": "=== CHUONG TRINH COLLATZ (family05) ===\nNhap mot so nguyen duong n (1 <= n <= 1000000000): ",
  "stderr": "LOI: Du lieu nhap khong hop le. Vui long nhap mot so nguyen.\n",
  "exit_code": 1
}
```

### Ca 14

```json
{
  "stdin": "",
  "argv": [],
  "stdout": "=== CHUONG TRINH COLLATZ (family05) ===\nNhap mot so nguyen duong n (1 <= n <= 1000000000): ",
  "stderr": "LOI: Du lieu nhap khong hop le. Vui long nhap mot so nguyen.\n",
  "exit_code": 1
}
```

### Ca 15

```json
{
  "stdin": " \n",
  "argv": [],
  "stdout": "=== CHUONG TRINH COLLATZ (family05) ===\nNhap mot so nguyen duong n (1 <= n <= 1000000000): ",
  "stderr": "LOI: Du lieu nhap khong hop le. Vui long nhap mot so nguyen.\n",
  "exit_code": 1
}
```

### Ca 16

```json
{
  "stdin": "6 7\n",
  "argv": [],
  "stdout": "=== CHUONG TRINH COLLATZ (family05) ===\nNhap mot so nguyen duong n (1 <= n <= 1000000000): ",
  "stderr": "LOI: Du lieu nhap khong hop le. Vui long nhap mot so nguyen.\n",
  "exit_code": 1
}
```

## 3. Chạy tự động

```bash
.venv/bin/python tests/run_cases.py --binary bin/clean/family05 --family family05
```

## 4. Kết quả đã thực hiện

- **Hệ điều hành:** Linux x86_64.
- **Trình biên dịch:** GCC 14.2.0.
- **Clean:** 16/16 ca đạt.
- **Strings:** 16/16 ca đạt.
- **Flat:** 16/16 ca đạt.
- **UPX:** 16/16 ca đạt.
- **Bằng chứng:** `evidence/clean/family05.json` và các thư mục biến thể tương ứng.
