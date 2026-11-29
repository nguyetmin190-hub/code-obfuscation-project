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
- **Self-test status:** Source prepared; compile and run all cases in `tests/family03.md` in GitHub Codespaces before submitting the Pull Request.
