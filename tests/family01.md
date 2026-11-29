# Ca kiểm thử family01 — Kiểm tra số nguyên tố

- **Mã nhóm mẫu:** `family01`.
- **Người phụ trách:** Bách.
- **Mã nguồn Clean:** `src/clean/family01.c`.
- **Tệp dữ liệu ca thử:** `tests/cases/family01.json`.
- **Số ca:** 26.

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
  "stdin": "0\n",
  "argv": [],
  "stdout": "Ket qua: Khong phai so nguyen to\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 02

```json
{
  "stdin": "1\n",
  "argv": [],
  "stdout": "Ket qua: Khong phai so nguyen to\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 03

```json
{
  "stdin": "2\n",
  "argv": [],
  "stdout": "Ket qua: So nguyen to\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 04

```json
{
  "stdin": "3\n",
  "argv": [],
  "stdout": "Ket qua: So nguyen to\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 05

```json
{
  "stdin": "4\n",
  "argv": [],
  "stdout": "Ket qua: Khong phai so nguyen to\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 06

```json
{
  "stdin": "9\n",
  "argv": [],
  "stdout": "Ket qua: Khong phai so nguyen to\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 07

```json
{
  "stdin": "25\n",
  "argv": [],
  "stdout": "Ket qua: Khong phai so nguyen to\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 08

```json
{
  "stdin": "49\n",
  "argv": [],
  "stdout": "Ket qua: Khong phai so nguyen to\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 09

```json
{
  "stdin": "97\n",
  "argv": [],
  "stdout": "Ket qua: So nguyen to\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 10

```json
{
  "stdin": "9973\n",
  "argv": [],
  "stdout": "Ket qua: So nguyen to\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 11

```json
{
  "stdin": "999999937\n",
  "argv": [],
  "stdout": "Ket qua: So nguyen to\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 12

```json
{
  "stdin": "1000000000\n",
  "argv": [],
  "stdout": "Ket qua: Khong phai so nguyen to\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 13

```json
{
  "stdin": "  17  \n",
  "argv": [],
  "stdout": "Ket qua: So nguyen to\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 14

```json
{
  "stdin": "+17\n",
  "argv": [],
  "stdout": "Ket qua: So nguyen to\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 15

```json
{
  "stdin": "17",
  "argv": [],
  "stdout": "Ket qua: So nguyen to\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 16

```json
{
  "stdin": "00017\n",
  "argv": [],
  "stdout": "Ket qua: So nguyen to\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 17

```json
{
  "stdin": "-1\n",
  "argv": [],
  "stdout": "",
  "stderr": "Error: Can nhap mot so nguyen trong khoang 0 den 1000000000\n",
  "exit_code": 1
}
```

### Ca 18

```json
{
  "stdin": "1000000001\n",
  "argv": [],
  "stdout": "",
  "stderr": "Error: Can nhap mot so nguyen trong khoang 0 den 1000000000\n",
  "exit_code": 1
}
```

### Ca 19

```json
{
  "stdin": "abc\n",
  "argv": [],
  "stdout": "",
  "stderr": "Error: Can nhap mot so nguyen trong khoang 0 den 1000000000\n",
  "exit_code": 1
}
```

### Ca 20

```json
{
  "stdin": "1.5\n",
  "argv": [],
  "stdout": "",
  "stderr": "Error: Can nhap mot so nguyen trong khoang 0 den 1000000000\n",
  "exit_code": 1
}
```

### Ca 21

```json
{
  "stdin": "17abc\n",
  "argv": [],
  "stdout": "",
  "stderr": "Error: Can nhap mot so nguyen trong khoang 0 den 1000000000\n",
  "exit_code": 1
}
```

### Ca 22

```json
{
  "stdin": "17 19\n",
  "argv": [],
  "stdout": "",
  "stderr": "Error: Can nhap mot so nguyen trong khoang 0 den 1000000000\n",
  "exit_code": 1
}
```

### Ca 23

```json
{
  "stdin": "999999999999999999999999999\n",
  "argv": [],
  "stdout": "",
  "stderr": "Error: Can nhap mot so nguyen trong khoang 0 den 1000000000\n",
  "exit_code": 1
}
```

### Ca 24

```json
{
  "stdin": "",
  "argv": [],
  "stdout": "",
  "stderr": "Error: Can nhap mot so nguyen trong khoang 0 den 1000000000\n",
  "exit_code": 1
}
```

### Ca 25

```json
{
  "stdin": "   \n",
  "argv": [],
  "stdout": "",
  "stderr": "Error: Can nhap mot so nguyen trong khoang 0 den 1000000000\n",
  "exit_code": 1
}
```

### Ca 26

```json
{
  "stdin": "17                                                                                                                              abc\n",
  "argv": [],
  "stdout": "",
  "stderr": "Error: Can nhap mot so nguyen trong khoang 0 den 1000000000\n",
  "exit_code": 1
}
```

## 3. Chạy tự động

```bash
.venv/bin/python tests/run_cases.py --binary bin/clean/family01 --family family01
```

## 4. Kết quả đã thực hiện

- **Hệ điều hành:** Linux x86_64.
- **Trình biên dịch:** GCC 14.2.0.
- **Clean:** 26/26 ca đạt.
- **Strings:** 26/26 ca đạt.
- **Flat:** 26/26 ca đạt.
- **UPX:** 26/26 ca đạt.
- **Bằng chứng:** `evidence/clean/family01.json` và các thư mục biến thể tương ứng.
