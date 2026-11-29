# Family02 — Clean Test Cases

## Thông tin chung

- **Chương trình:** Tính tổng và phân loại số nguyên.
- **File nguồn:** `src/clean/family02.c`
- **Cách truyền đầu vào:** Đối số dòng lệnh (argv).
- **Giới hạn:** Từ 1 đến 100 số nguyên; mỗi số nằm trong khoảng `[-1000000, 1000000]`.
- **Quy ước:** `Exit code = 0` khi chạy thành công; `Exit code = 2` khi đầu vào hoặc cách gọi không hợp lệ.

## Case 1 — Hỗn hợp số dương, âm và số 0

**Input**
```bash
./bin/test/family02 5 -2 0 7
```

**Stdout**
```text
count=4 sum=10 positive=2 negative=1 zero=1
```

**Stderr**
```text
(rỗng)
```

**Exit code:** `0`

## Case 2 — Chỉ một số dương

**Input**
```bash
./bin/test/family02 8
```

**Stdout**
```text
count=1 sum=8 positive=1 negative=0 zero=0
```

**Stderr**
```text
(rỗng)
```

**Exit code:** `0`

## Case 3 — Tất cả số đều bằng 0

**Input**
```bash
./bin/test/family02 0 0 0
```

**Stdout**
```text
count=3 sum=0 positive=0 negative=0 zero=3
```

**Stderr**
```text
(rỗng)
```

**Exit code:** `0`

## Case 4 — Giá trị biên hợp lệ

**Input**
```bash
./bin/test/family02 1000000 -1000000
```

**Stdout**
```text
count=2 sum=0 positive=1 negative=1 zero=0
```

**Stderr**
```text
(rỗng)
```

**Exit code:** `0`

## Case 5 — Giá trị vượt giới hạn

**Input**
```bash
./bin/test/family02 1000001 2
```

**Stdout**
```text
invalid
```

**Stderr**
```text
(rỗng)
```

**Exit code:** `2`

## Case 6 — Chuỗi không phải số nguyên

**Input**
```bash
./bin/test/family02 abc 2
```

**Stdout**
```text
invalid
```

**Stderr**
```text
(rỗng)
```

**Exit code:** `2`

## Case 7 — Không truyền đối số

**Input**
```bash
./bin/test/family02
```

**Stdout**
```text
(rỗng)
```

**Stderr**
```text
Usage: ./bin/test/family02 <integer1> [integer2 ...]
```

**Exit code:** `2`

## Tiêu chí đạt

Một ca thử đạt khi nội dung `Stdout`, nội dung `Stderr` và `Exit code` thực tế khớp với kết quả mong đợi. Không tính ca thử là đạt chỉ vì chương trình không bị dừng đột ngột.

## Kết quả bản tích hợp Linux

- Hệ điều hành: Linux x86_64. Trình biên dịch: GCC.
- 14/14 ca trong tests/cases/family02.json đạt trên từng dạng Clean, Strings, Flat và UPX.
- Bộ JSON là đầu vào của runner. Các ca trong tài liệu Markdown ban đầu có thể chỉ là một tập con.
- Log stdout, stderr và mã thoát: evidence/clean/family02.json và các thư mục biến thể tương ứng.
- Phiên bản compiler và commit build: evidence/build.json.
