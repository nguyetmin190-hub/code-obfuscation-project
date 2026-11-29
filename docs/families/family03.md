# Family03 - GCD

- **Author:** Minh
- **Family ID:** family03
- **Program:** Greatest Common Divisor (GCD)
- **Functionality:** Reads two non-negative integers and calculates their greatest common divisor using the Euclidean algorithm.
- **Input method:** Standard input (`stdin`); exactly two decimal integers separated by whitespace on the first input line. Lines filling the 256-byte buffer without a newline are rejected. Later input lines are not consumed.
- **Valid input domain:** `0 <= a, b <= LLONG_MAX`, excluding the pair `(0, 0)`.
- **Invalid input:** Negative integers, missing values, non-integer input, extra tokens, values outside the `long long` range, or `(0, 0)`.
- **Main processing function:** `gcd()`.
- **Control-flow elements:** A `while` loop in `gcd()`, input-validation branches in `main()`, and separate success/error output paths.
- **String messages:** Includes an input prompt, calculation status, result message, completion message, and error messages. These strings provide targets for the later Strings task.

## Kết quả bản tích hợp Linux

- Hệ điều hành: Linux x86_64. Trình biên dịch: GCC.
- 16/16 ca trong tests/cases/family03.json đạt trên từng dạng Clean, Strings, Flat và UPX.
- Bộ JSON là đầu vào của runner. Các ca trong tài liệu Markdown ban đầu có thể chỉ là một tập con.
- Log stdout, stderr và mã thoát: evidence/clean/family03.json và các thư mục biến thể tương ứng.
- Phiên bản compiler và commit build: evidence/build.json.
