"""Tạo các biến thể lành tính có thể tái lập cho đồ án; không phải công cụ làm rối C tổng quát."""

from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
KEY = 0xA7


def closing_brace(text, start):
    depth = 0
    quote = None
    escape = False
    line = False
    block = False
    i = start
    while i < len(text):
        c = text[i]
        n = text[i : i + 2]
        if line:
            if c == "\n":
                line = False
        elif block:
            if n == "*/":
                block = False
                i += 1
        elif quote:
            if escape:
                escape = False
            elif c == "\\":
                escape = True
            elif c == quote:
                quote = None
        elif n == "//":
            line = True
            i += 1
        elif n == "/*":
            block = True
            i += 1
        elif c in "\"'":
            quote = c
        elif c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                return i
        i += 1
    raise ValueError("Unbalanced braces")


def replace_body(text, name, body):
    match = re.search(r"\b" + name + r"\s*\([^;{}]*\)\s*\{", text)
    if not match:
        raise ValueError(name)
    start = text.index("{", match.start())
    end = closing_brace(text, start)
    return text[: start + 1] + "\n" + body.strip() + "\n" + text[end:]


FLAT = {
    "01": (
        "is_prime",
        """    long long divisor = 3;
    volatile unsigned state = 10;
    while (1) {
        switch (state) {
        case 10: state = n < 2 ? 90 : 20; break;
        case 20: state = n == 2 ? 80 : 30; break;
        case 30: state = n % 2 == 0 ? 90 : 40; break;
        case 40: state = divisor <= n / divisor ? 50 : 80; break;
        case 50: state = n % divisor == 0 ? 90 : 60; break;
        case 60: divisor += 2; state = 40; break;
        case 80: return 1;
        case 90: return 0;
        default: return 0;
        }
    }""",
    ),
    "02": (
        "parse_integer",
        """    char *end = NULL;
    long value = 0;
    volatile unsigned state = 10;
    while (1) {
        switch (state) {
        case 10: errno = 0; value = strtol(text, &end, 10); state = 20; break;
        case 20: state = errno != 0 || end == text || *end != '\\0' ? 90 : 30; break;
        case 30: state = value < MIN_VALUE || value > MAX_VALUE ? 90 : 40; break;
        case 40: *result = value; state = 80; break;
        case 80: return 1;
        case 90: return 0;
        default: return 0;
        }
    }""",
    ),
    "03": (
        "gcd",
        """    long long remainder = 0;
    volatile unsigned state = 10;
    while (1) {
        switch (state) {
        case 10: state = b != 0 ? 20 : 60; break;
        case 20: remainder = a % b; state = 30; break;
        case 30: a = b; state = 40; break;
        case 40: b = remainder; state = 10; break;
        case 60: return a;
        default: return a;
        }
    }""",
    ),
    "04": (
        "sort_sides",
        """    int i = 0, j = 0;
    double temp = 0.0;
    volatile unsigned state = 10;
    while (1) {
        switch (state) {
        case 10: state = i < 2 ? 20 : 90; break;
        case 20: j = i + 1; state = 30; break;
        case 30: state = j < 3 ? 40 : 70; break;
        case 40: state = sides[i] > sides[j] ? 50 : 60; break;
        case 50: temp = sides[i]; sides[i] = sides[j]; sides[j] = temp; state = 60; break;
        case 60: j++; state = 30; break;
        case 70: i++; state = 10; break;
        case 90: return;
        default: return;
        }
    }""",
    ),
}


def flat_source(text, family):
    if family in FLAT:
        return replace_body(text, *FLAT[family])
    start = text.index("    while (current != 1) {")
    brace = text.index("{", start)
    end = closing_brace(text, brace)
    body = """    volatile unsigned state = 10;
    while (state != 90) {
        switch (state) {
        case 10: state = current == 1 ? 90 : 20; break;
        case 20:
            if (steps >= MAX_STEPS) {
                fprintf(stderr, "CANH BAO: Vuot qua gioi han %d buoc lap. Dung tinh toan.\\n", MAX_STEPS);
                fprintf(stderr, "Day Collatz voi n = %lld chua hoi tu trong gioi han cho phep.\\n", n);
                return 2;
            }
            state = current % 2 == 0 ? 30 : 40;
            break;
        case 30: current = current / 2; state = 60; break;
        case 40:
            if (current > (LLONG_MAX - 1) / 3) {
                fprintf(stderr, "LOI: Phat hien nguy co tran so khi tinh 3*n+1 tai buoc %lld.\\n", steps);
                return 3;
            }
            state = 50;
            break;
        case 50: current = 3 * current + 1; state = 60; break;
        case 60: steps++; state = 10; break;
        default: return 3;
        }
    }"""
    return text[:start] + body + text[end + 1 :]


# Bộ tách từ bỏ qua ghi chú, hằng ký tự và đường dẫn trong chỉ thị include.
TOKENS = re.compile(r'//[^\n]*|/\*[\s\S]*?\*/|\'(?:\\.|[^\'\\])*\'|"(?:\\.|[^"\\])*"')


def strings_source(text):
    literals = []

    def replace(m):
        token = m.group()
        if not token.startswith('"'):
            return token
        # Năm mã nguồn chỉ dùng hằng chuỗi ASCII thông thường, không có chuỗi nối liền hoặc chuỗi ký tự rộng.
        value = (
            bytes(token[1:-1], "ascii").decode("unicode_escape").encode("latin1")
            + b"\0"
        )
        idx = len(literals)
        literals.append(value)
        return f"lab_string({idx})"

    # Giữ nguyên toàn bộ chỉ thị tiền xử lý.
    parts = []
    for line in text.splitlines(keepends=True):
        parts.append(line if line.lstrip().startswith("#") else line)
    # Bộ quét toàn tệp giữ nguyên ghi chú nhiều dòng.
    transformed = TOKENS.sub(replace, "".join(parts))
    arrays = []
    for i, v in enumerate(literals):
        arrays.append(
            "static const unsigned char encoded_%d[] = {%s};"
            % (i, ",".join(str(b ^ KEY) for b in v))
        )
    sizes = ",".join(str(len(v)) for v in literals)
    pointers = ",".join("encoded_%d" % i for i in range(len(literals)))
    maximum = max(map(len, literals))
    count = len(literals)
    helper = (
        "\n".join(arrays)
        + f"""
static const unsigned char *encoded_table[] = {{{pointers}}};
static const unsigned long encoded_sizes[] = {{{sizes}}};
static char decoded_table[{count}][{maximum}];
static int decoded_ready[{count}];
static const char *lab_string(unsigned index) {{
    if (!decoded_ready[index]) {{
        for (unsigned long i = 0; i < encoded_sizes[index]; i++) {{
            decoded_table[index][i] = (char)(encoded_table[index][i] ^ {KEY});
        }}
        decoded_ready[index] = 1;
    }}
    return decoded_table[index];
}}
"""
    )
    # Chèn hàm hỗ trợ sau các chỉ thị include và trước các hàm của chương trình.
    lines = transformed.splitlines(keepends=True)
    last = max(i for i, l in enumerate(lines) if l.startswith("#include"))
    return (
        "".join(lines[: last + 1]) + "\n" + helper + "\n" + "".join(lines[last + 1 :])
    )


def main():
    for family in ["01", "02", "03", "04", "05"]:
        source = (ROOT / f"src/clean/family{family}.c").read_text()
        for variant, output in [
            ("strings", strings_source(source)),
            ("flat", flat_source(source, family)),
        ]:
            p = ROOT / f"src/{variant}/family{family}.c"
            p.parent.mkdir(exist_ok=True)
            p.write_text(output)


if __name__ == "__main__":
    main()
