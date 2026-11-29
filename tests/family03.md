# Ca kiểm thử family03 — Tính ước chung lớn nhất

- **Mã nhóm mẫu:** `family03`.
- **Người phụ trách:** Minh.
- **Mã nguồn Clean:** `src/clean/family03.c`.
- **Tệp dữ liệu ca thử:** `tests/cases/family03.json`.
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
  "stdin": "48 18\n",
  "argv": [],
  "stdout": "Enter two non-negative integers:\nCalculating the greatest common divisor...\nGCD = 6\nCalculation completed successfully.\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 02

```json
{
  "stdin": "0 15\n",
  "argv": [],
  "stdout": "Enter two non-negative integers:\nCalculating the greatest common divisor...\nGCD = 15\nCalculation completed successfully.\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 03

```json
{
  "stdin": "15 0\n",
  "argv": [],
  "stdout": "Enter two non-negative integers:\nCalculating the greatest common divisor...\nGCD = 15\nCalculation completed successfully.\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 04

```json
{
  "stdin": "7 13\n",
  "argv": [],
  "stdout": "Enter two non-negative integers:\nCalculating the greatest common divisor...\nGCD = 1\nCalculation completed successfully.\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 05

```json
{
  "stdin": "9223372036854775807 1\n",
  "argv": [],
  "stdout": "Enter two non-negative integers:\nCalculating the greatest common divisor...\nGCD = 1\nCalculation completed successfully.\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 06

```json
{
  "stdin": "24 24\n",
  "argv": [],
  "stdout": "Enter two non-negative integers:\nCalculating the greatest common divisor...\nGCD = 24\nCalculation completed successfully.\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 07

```json
{
  "stdin": "-8 12\n",
  "argv": [],
  "stdout": "Enter two non-negative integers:\n",
  "stderr": "Error: negative integers are not allowed.\n",
  "exit_code": 1
}
```

### Ca 08

```json
{
  "stdin": "0 0\n",
  "argv": [],
  "stdout": "Enter two non-negative integers:\n",
  "stderr": "Error: GCD of 0 and 0 is undefined.\n",
  "exit_code": 1
}
```

### Ca 09

```json
{
  "stdin": "",
  "argv": [],
  "stdout": "Enter two non-negative integers:\n",
  "stderr": "Error: no input was provided.\n",
  "exit_code": 1
}
```

### Ca 10

```json
{
  "stdin": "abc 4\n",
  "argv": [],
  "stdout": "Enter two non-negative integers:\n",
  "stderr": "Error: invalid first integer.\n",
  "exit_code": 1
}
```

### Ca 11

```json
{
  "stdin": "1\n",
  "argv": [],
  "stdout": "Enter two non-negative integers:\n",
  "stderr": "Error: second integer is missing.\n",
  "exit_code": 1
}
```

### Ca 12

```json
{
  "stdin": "12+18\n",
  "argv": [],
  "stdout": "Enter two non-negative integers:\n",
  "stderr": "Error: integers must be separated by whitespace.\n",
  "exit_code": 1
}
```

### Ca 13

```json
{
  "stdin": "1 2 3\n",
  "argv": [],
  "stdout": "Enter two non-negative integers:\n",
  "stderr": "Error: input must contain exactly two integers.\n",
  "exit_code": 1
}
```

### Ca 14

```json
{
  "stdin": "1 abc\n",
  "argv": [],
  "stdout": "Enter two non-negative integers:\n",
  "stderr": "Error: invalid second integer.\n",
  "exit_code": 1
}
```

### Ca 15

```json
{
  "stdin": "1 999999999999999999999999999999\n",
  "argv": [],
  "stdout": "Enter two non-negative integers:\n",
  "stderr": "Error: second integer is out of range.\n",
  "exit_code": 1
}
```

### Ca 16

```json
{
  "stdin": "1 2                                                                                                                                                                                                                                                            abc\n",
  "argv": [],
  "stdout": "Enter two non-negative integers:\n",
  "stderr": "Error: input line is too long.\n",
  "exit_code": 1
}
```

## 3. Chạy tự động

```bash
.venv/bin/python tests/run_cases.py --binary bin/clean/family03 --family family03
```

## 4. Kết quả đã thực hiện

- **Hệ điều hành:** Linux x86_64.
- **Trình biên dịch:** GCC 14.2.0.
- **Clean:** 16/16 ca đạt.
- **Strings:** 16/16 ca đạt.
- **Flat:** 16/16 ca đạt.
- **UPX:** 16/16 ca đạt.
- **Bằng chứng:** `evidence/clean/family03.json` và các thư mục biến thể tương ứng.
