import re


def extract_string_features(data):
    count = len(re.findall(rb"[\x20-\x7e]{4,}", data))
    return {
        "ascii_strings_ge4": count,
        "printable_ratio": (
            sum(32 <= b <= 126 for b in data) / len(data) if data else None
        ),
    }
