from io import BytesIO
from pathlib import Path
from collections import defaultdict
from bisect import bisect_right
from capstone import Cs, CS_ARCH_X86, CS_MODE_64, CS_GRP_JUMP, CS_GRP_RET, CS_GRP_CALL
from capstone.x86 import X86_OP_IMM
from elftools.elf.elffile import ELFFile


def extract_code_features(path):
    elf = ELFFile(BytesIO(Path(path).read_bytes()))
    section = elf.get_section_by_name(".text")
    missing = {
        "instruction_count": None,
        "conditional_jump_count": None,
        "indirect_jump_count": None,
        "jump_ratio": None,
        "xor_count": None,
        "code_feature_status": "UNAVAILABLE",
        "decoded_ratio": None,
        "max_immediate_compare_values": None,
    }
    if section is None or not section.data():
        return missing
    data = section.data()
    if len(data) > 2 * 1024 * 1024:
        return {**missing, "code_feature_status": "TOO_LARGE"}
    md = Cs(CS_ARCH_X86, CS_MODE_64)
    md.detail = True
    md.skipdata = True
    # Ranh giới hàm được biểu diễn bằng khoảng địa chỉ; tên hàm không được dùng làm đặc trưng phân loại.
    functions = []
    for symbols in elf.iter_sections():
        if symbols["sh_type"] not in ("SHT_SYMTAB", "SHT_DYNSYM"):
            continue
        for symbol in symbols.iter_symbols():
            if symbol["st_info"]["type"] == "STT_FUNC" and symbol["st_size"]:
                functions.append(
                    (symbol["st_value"], symbol["st_value"] + symbol["st_size"])
                )
    functions = sorted(set(functions))
    starts = [x[0] for x in functions]
    comparisons = defaultdict(set)
    total = conditional = indirect = jumps = xors = decoded = 0
    for ins in md.disasm(data, section["sh_addr"]):
        if ins.id == 0:
            continue
        total += 1
        decoded += ins.size
        if ins.group(CS_GRP_JUMP):
            jumps += 1
            conditional += ins.mnemonic not in ("jmp", "ljmp")
            indirect += not ins.operands or ins.operands[0].type != X86_OP_IMM
        xors += ins.mnemonic == "xor"
        if (
            ins.mnemonic == "cmp"
            and len(ins.operands) > 1
            and ins.operands[1].type == X86_OP_IMM
        ):
            index = bisect_right(starts, ins.address) - 1
            if index >= 0 and ins.address < functions[index][1]:
                comparisons[functions[index][0]].add(ins.operands[1].imm)
    return {
        "instruction_count": total,
        "conditional_jump_count": conditional,
        "indirect_jump_count": indirect,
        "jump_ratio": jumps / total if total else None,
        "xor_count": xors,
        "code_feature_status": "OK" if total else "UNAVAILABLE",
        "decoded_ratio": decoded / len(data),
        "max_immediate_compare_values": (
            max(map(len, comparisons.values()), default=0) if functions else None
        ),
    }
