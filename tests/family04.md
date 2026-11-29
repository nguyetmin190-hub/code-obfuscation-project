# Ca kiểm thử family04 — Phân loại tam giác

- **Mã nhóm mẫu:** `family04`.
- **Người phụ trách:** Nga.
- **Mã nguồn Clean:** `src/clean/family04.c`.
- **Tệp dữ liệu ca thử:** `tests/cases/family04.json`.
- **Số ca:** 18.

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
  "stdin": "3 4 5\n",
  "argv": [],
  "stdout": "Ket qua: Tam giac vuong\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 02

```json
{
  "stdin": "1 2 3\n",
  "argv": [],
  "stdout": "Ket qua: Khong phai tam giac\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 03

```json
{
  "stdin": "5.5 5.5 5.5\n",
  "argv": [],
  "stdout": "Ket qua: Tam giac deu\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 04

```json
{
  "stdin": "5 5 6\n",
  "argv": [],
  "stdout": "Ket qua: Tam giac can\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 05

```json
{
  "stdin": "1 1 1.4142135623730951\n",
  "argv": [],
  "stdout": "Ket qua: Tam giac vuong can\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 06

```json
{
  "stdin": "4 5 6\n",
  "argv": [],
  "stdout": "Ket qua: Tam giac thuong\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 07

```json
{
  "stdin": "0 2 2\n",
  "argv": [],
  "stdout": "Ket qua: Khong phai tam giac\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 08

```json
{
  "stdin": "-1 2 2\n",
  "argv": [],
  "stdout": "Ket qua: Khong phai tam giac\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 09

```json
{
  "stdin": "0.0003 0.0004 0.0006\n",
  "argv": [],
  "stdout": "Ket qua: Tam giac thuong\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 10

```json
{
  "stdin": "300000000 400000000 500000000\n",
  "argv": [],
  "stdout": "Ket qua: Tam giac vuong\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 11

```json
{
  "stdin": "5 3 4\n",
  "argv": [],
  "stdout": "Ket qua: Tam giac vuong\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 12

```json
{
  "stdin": "1 1 1.9999995\n",
  "argv": [],
  "stdout": "Ket qua: Khong phai tam giac\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 13

```json
{
  "stdin": "3e-200 4e-200 5e-200\n",
  "argv": [],
  "stdout": "Ket qua: Tam giac vuong\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 14

```json
{
  "stdin": "3e200 4e200 5e200\n",
  "argv": [],
  "stdout": "Ket qua: Tam giac vuong\n",
  "stderr": "",
  "exit_code": 0
}
```

### Ca 15

```json
{
  "stdin": "abc 4 5\n",
  "argv": [],
  "stdout": "",
  "stderr": "Error: Du lieu dau vao khong hop le\n",
  "exit_code": 1
}
```

### Ca 16

```json
{
  "stdin": "nan 3 4\n",
  "argv": [],
  "stdout": "",
  "stderr": "Error: Canh phai la so huu han\n",
  "exit_code": 1
}
```

### Ca 17

```json
{
  "stdin": "inf 3 4\n",
  "argv": [],
  "stdout": "",
  "stderr": "Error: Canh phai la so huu han\n",
  "exit_code": 1
}
```

### Ca 18

```json
{
  "stdin": "3 4\n",
  "argv": [],
  "stdout": "",
  "stderr": "Error: Du lieu dau vao khong hop le\n",
  "exit_code": 1
}
```

## 3. Chạy tự động

```bash
.venv/bin/python tests/run_cases.py --binary bin/clean/family04 --family family04
```

## 4. Kết quả đã thực hiện

- **Hệ điều hành:** Linux x86_64.
- **Trình biên dịch:** GCC 14.2.0.
- **Clean:** 18/18 ca đạt.
- **Strings:** 18/18 ca đạt.
- **Flat:** 18/18 ca đạt.
- **UPX:** 18/18 ca đạt.
- **Bằng chứng:** `evidence/clean/family04.json` và các thư mục biến thể tương ứng.
