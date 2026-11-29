from collections import Counter
from io import BytesIO
from math import log2
from pathlib import Path
import hashlib
from elftools.elf.elffile import ELFFile
from .string_features import extract_string_features
from .code_features import extract_code_features

MAX_SIZE = 16 * 1024 * 1024


def entropy(data):
    if not data:
        return None
    n = len(data)
    return -sum((count / n) * log2(count / n) for count in Counter(data).values())


def extract_features(path):
    path = Path(path)
    if path.stat().st_size > MAX_SIZE:
        raise ValueError("Tệp vượt giới hạn 16 MiB.")
    data = path.read_bytes()
    if not data.startswith(b"\x7fELF"):
        raise ValueError("Tệp không có định dạng ELF.")
    elf = ELFFile(BytesIO(data))
    if elf.elfclass != 64 or elf["e_machine"] != "EM_X86_64" or not elf.little_endian:
        raise NotImplementedError("Chỉ hỗ trợ ELF 64-bit little-endian x86-64.")
    sections = []
    rodata = b""
    for section in elf.iter_sections():
        if section["sh_type"] == "SHT_NOBITS" or not section["sh_size"]:
            continue
        raw = section.data()
        sections.append(
            {
                "name": section.name,
                "size": len(raw),
                "entropy": entropy(raw),
                "executable": bool(section["sh_flags"] & 4),
            }
        )
        if section.name == ".rodata":
            rodata = raw
    executable_load_entropies = []
    for segment in elf.iter_segments():
        if segment["p_type"] == "PT_LOAD" and segment["p_flags"] & 1:
            h = entropy(segment.data())
            if h is not None:
                executable_load_entropies.append(h)
    counts = Counter(data)
    width = max(256, (len(data) + 63) // 64)
    windows = [
        {
            "offset": offset,
            "size": len(data[offset : offset + width]),
            "entropy": entropy(data[offset : offset + width]),
        }
        for offset in range(0, len(data), width)
    ]
    features = {
        "file_size": len(data),
        "entropy": entropy(data),
        "sections": sections,
        "byte_histogram": [counts.get(i, 0) for i in range(256)],
        "entropy_windows": windows,
        "upx_magic": b"UPX!" in data,
        "executable_segment_entropy_max": max(executable_load_entropies, default=None),
        "rodata_printable_ratio": (
            sum(32 <= b <= 126 for b in rodata) / len(rodata) if rodata else None
        ),
        "rodata_high_byte_ratio": (
            sum(b >= 128 for b in rodata) / len(rodata) if rodata else None
        ),
        **extract_string_features(data),
        **extract_code_features(path),
    }
    return hashlib.sha256(data).hexdigest(), features
