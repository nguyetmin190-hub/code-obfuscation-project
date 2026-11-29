# Test cases - family03 (GCD)

## Input specification
- Input method: standard input (stdin).
- Input: exactly two non-negative decimal integers on the same line, separated by at least one whitespace character.
- Maximum input line length: 255 characters. Longer lines are rejected.
- Valid domain: `0 <= a, b <= LLONG_MAX`, but `(0, 0)` is rejected because its GCD is undefined in this program.
- Negative values, missing values, non-integer input, missing whitespace between integers, extra tokens, lines longer than 255 characters, and values outside the `long long` range are invalid.
- Successful exit code: `0`.
- Invalid input exit code: `1`.
- The prompt and result are written to stdout. Error messages are written to stderr.

## Case 1 - Normal input
**Input**
```text
48 18
```

**Expected stdout**
```text
Enter two non-negative integers:
Calculating the greatest common divisor...
GCD = 6
Calculation completed successfully.
```

**Expected stderr**
```text
(empty)
```

**Exit code:** `0`

## Case 2 - Boundary input
**Input**
```text
0 15
```

**Expected stdout**
```text
Enter two non-negative integers:
Calculating the greatest common divisor...
GCD = 15
Calculation completed successfully.
```

**Expected stderr**
```text
(empty)
```

**Exit code:** `0`

## Case 3 - Invalid input (negative integer)
**Input**
```text
-8 12
```

**Expected stdout**
```text
Enter two non-negative integers:
```

**Expected stderr**
```text
Error: negative integers are not allowed.
```

**Exit code:** `1`

## Case 4 - Invalid input (GCD of zero and zero)
**Input**
```text
0 0
```

**Expected stdout**
```text
Enter two non-negative integers:
```

**Expected stderr**
```text
Error: GCD of 0 and 0 is undefined.
```

**Exit code:** `1`

## Case 5 - Invalid input (missing whitespace between integers)
**Input**
```text
12+18
```

**Expected stdout**
```text
Enter two non-negative integers:
```

**Expected stderr**
```text
Error: two integers must be separated by whitespace.
```

**Exit code:** `1`

## Case 6 - Invalid input (line longer than 255 characters)
**Input**
```text
12 18 followed by 256 consecutive A characters
```

The test input consists of `12 18` followed immediately by 256 `A` characters, with no additional spaces.

**Expected stdout**
```text
Enter two non-negative integers:
```

**Expected stderr**
```text
Error: input line is too long.
```

**Exit code:** `1`