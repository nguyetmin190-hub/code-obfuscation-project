# Family03 - GCD

- **Author:** Minh
- **Family ID:** family03
- **Program:** Greatest Common Divisor (GCD)
- **Functionality:** Reads two non-negative integers and calculates their greatest common divisor using the Euclidean algorithm.
- **Input method:** Standard input (`stdin`); exactly two decimal integers on the same line, separated by at least one whitespace character.
- **Maximum input line length:** 255 characters. Longer input lines are rejected.
- **Valid input domain:** `0 <= a, b <= LLONG_MAX`, excluding the pair `(0, 0)`.
- **Invalid input:** Negative integers, missing values, non-integer input, missing whitespace between integers, extra tokens, input lines longer than 255 characters, values outside the `long long` range, or `(0, 0)`.
- **Exit codes:** `0` for successful execution and `1` for invalid input or missing input.
- **Main processing function:** `gcd()`.
- **Control-flow elements:** A `while` loop in `gcd()`, input-validation branches in `main()`, and separate success/error output paths.
- **String messages:** Includes an input prompt, calculation status, result message, completion message, and error messages. These strings provide targets for the later Strings task.
- **Self-test status:** Compiled successfully with `gcc -Wall -Wextra -O0 -g` and tested in GitHub Codespaces. Normal input, `12+18`, input lines longer than 255 characters, and `(0, 0)` produced the expected results. See `tests/family03.md` for test cases.