# Test cases — family05 (Collatz)

Chương trình nhận 1 dòng chứa 1 số nguyên dương `n` qua **stdin** (nhập trực tiếp từ bàn phím).
Miền giá trị hợp lệ: **1 ≤ n ≤ 1,000,000,000 (10^9)**.

**Quy ước stdout của ca lỗi:** chương trình chỉ in banner và dòng nhắc nhập. Dòng nhắc nhập **kết thúc bằng đúng một dấu cách và KHÔNG có ký tự xuống dòng** phía sau. Dạng chuỗi chính xác (đặt trong dấu nháy kép để thấy dấu cách cuối):

`"=== CHUONG TRINH COLLATZ (family05) ===\nNhap mot so nguyen duong n (1 <= n <= 1000000000): "`

Input của mỗi ca kết thúc bằng một ký tự xuống dòng `\n`.

---

## Case 1 — Số dương bất kỳ (thông thường)

- **Input (stdin):** `6`
- **Stdout mong đợi:**
  ```
  === CHUONG TRINH COLLATZ (family05) ===
  Nhap mot so nguyen duong n (1 <= n <= 1000000000): Bat dau day Collatz tu n = 6
  KET QUA: Day Collatz tu n = 6 da ve 1 sau 8 buoc.
  CHUONG TRINH KET THUC THANH CONG.
  ```
- **Stderr mong đợi:** (rỗng)
- **Mã thoát (exit code):** `0`

---

## Case 2 — Biên n = 1

- **Input (stdin):** `1`
- **Stdout mong đợi:**
  ```
  === CHUONG TRINH COLLATZ (family05) ===
  Nhap mot so nguyen duong n (1 <= n <= 1000000000): Bat dau day Collatz tu n = 1
  KET QUA: Day Collatz tu n = 1 da ve 1 sau 0 buoc.
  CHUONG TRINH KET THUC THANH CONG.
  ```
- **Stderr mong đợi:** (rỗng)
- **Mã thoát (exit code):** `0`

---

## Case 3 — Input không hợp lệ: n ≤ 0

- **Input (stdin):** `-5`
- **Stdout mong đợi:** `"=== CHUONG TRINH COLLATZ (family05) ===\nNhap mot so nguyen duong n (1 <= n <= 1000000000): "`
  (dòng nhắc nhập kết thúc bằng một dấu cách, không có xuống dòng; không in dòng "Bat dau...")
- **Stderr mong đợi:**
  ```
  LOI: n phai la so nguyen duong (n > 0). Gia tri nhan duoc: -5
  ```
- **Mã thoát (exit code):** `1`

---

## Case phụ (không bắt buộc, dùng để kiểm tra thêm)

Mọi ca phụ dưới đây đều có stdout giống Case 3:
`"=== CHUONG TRINH COLLATZ (family05) ===\nNhap mot so nguyen duong n (1 <= n <= 1000000000): "`

### Case 4 — n = 0 (biên giá trị 0)
- **Input:** `0`
- **Stderr:** `LOI: n phai la so nguyen duong (n > 0). Gia tri nhan duoc: 0`
- **Exit code:** `1`

### Case 5 — n vượt giới hạn trên
- **Input:** `1000000001`
- **Stderr:** `LOI: n vuot qua gioi han cho phep (toi da 1000000000).`
- **Exit code:** `1`

### Case 6 — Input không phải số
- **Input:** `abc`
- **Stderr:** `LOI: Du lieu nhap khong hop le. Vui long nhap mot so nguyen.`
- **Exit code:** `1`

### Case 7 — Số thập phân
- **Input:** `1.5`
- **Stderr:** `LOI: Du lieu nhap khong hop le. Vui long nhap mot so nguyen.`
- **Exit code:** `1`

### Case 8 — Số kèm chữ phía sau
- **Input:** `6abc`
- **Stderr:** `LOI: Du lieu nhap khong hop le. Vui long nhap mot so nguyen.`
- **Exit code:** `1`

### Case 9 — Số vượt phạm vi long long
- **Input:** `99999999999999999999`
- **Stderr:** `LOI: So nhap vao nam ngoai pham vi so nguyen 64 bit.`
- **Exit code:** `1`

---

**Trạng thái:** Đã tự biên dịch (`gcc -O0 -g -Wall -Wextra`, không cảnh báo) và chạy thử tất cả các ca trên, kết quả khớp với mong đợi (stdout, stderr và mã thoát).

## Kết quả bản tích hợp Linux

- Hệ điều hành: Linux x86_64. Trình biên dịch: GCC.
- 16/16 ca trong tests/cases/family05.json đạt trên từng dạng Clean, Strings, Flat và UPX.
- Bộ JSON là đầu vào của runner. Các ca trong tài liệu Markdown ban đầu có thể chỉ là một tập con.
- Log stdout, stderr và mã thoát: evidence/clean/family05.json và các thư mục biến thể tương ứng.
- Phiên bản compiler và commit build: evidence/build.json.
