# Test cases — family05 (Collatz)

Chương trình nhận 1 số nguyên dương `n` qua **stdin** (nhập trực tiếp từ bàn phím).
Miền giá trị hợp lệ: **1 ≤ n ≤ 1,000,000,000 (10^9)**.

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
- **Stdout mong đợi:**
  ```
  === CHUONG TRINH COLLATZ (family05) ===
  Nhap mot so nguyen duong n (1 <= n <= 1000000000):
  ```
  (chỉ in đến dòng nhắc nhập, không in dòng "Bat dau...")
- **Stderr mong đợi:**
  ```
  LOI: n phai la so nguyen duong (n > 0). Gia tri nhan duoc: -5
  ```
- **Mã thoát (exit code):** `1`

---

## Case phụ (không bắt buộc, dùng để kiểm tra thêm)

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

---

**Trạng thái:** Đã tự biên dịch (`gcc -O0 -g -Wall -Wextra`) và chạy thử tất cả các ca trên, kết quả khớp với mong đợi.