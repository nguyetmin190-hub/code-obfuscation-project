"""Dựng CFG trong một hàm từ các lệnh đã giải mã; báo rõ cạnh nhảy gián tiếp chưa xác định."""

from pathlib import Path
from io import BytesIO
from capstone import Cs, CS_ARCH_X86, CS_MODE_64, CS_GRP_JUMP, CS_GRP_RET
from capstone.x86 import X86_OP_IMM
from elftools.elf.elffile import ELFFile


def function_ranges(path):
    elf = ELFFile(BytesIO(Path(path).read_bytes()))
    text = elf.get_section_by_name(".text")
    if text is None:
        return elf, None, {}
    functions = {}
    for sec in elf.iter_sections():
        if sec["sh_type"] != "SHT_SYMTAB":
            continue
        for symbol in sec.iter_symbols():
            if (
                symbol["st_info"]["type"] == "STT_FUNC"
                and symbol["st_size"]
                and text["sh_addr"]
                <= symbol["st_value"]
                < text["sh_addr"] + text["sh_size"]
            ):
                functions[symbol.name] = (symbol["st_value"], symbol["st_size"])
    return elf, text, functions


def build_cfg(path, name):
    elf, text, functions = function_ranges(path)
    if name not in functions:
        return {
            "status": "UNAVAILABLE",
            "reason": "Không có hàm này hoặc thiếu bảng ký hiệu.",
            "functions": list(functions),
            "blocks": [],
            "edges": [],
        }
    start, size = functions[name]
    if size > 65536:
        return {
            "status": "UNAVAILABLE",
            "reason": "Hàm quá lớn cho đồ thị minh họa.",
            "blocks": [],
            "edges": [],
        }
    data = text.data()[start - text["sh_addr"] : start - text["sh_addr"] + size]
    md = Cs(CS_ARCH_X86, CS_MODE_64)
    md.detail = True
    instructions = list(md.disasm(data, start))
    addresses = {i.address for i in instructions}
    leaders = {start}
    for ins in instructions:
        if ins.group(CS_GRP_JUMP):
            if (
                ins.operands
                and ins.operands[0].type == X86_OP_IMM
                and ins.operands[0].imm in addresses
            ):
                leaders.add(ins.operands[0].imm)
            if ins.address + ins.size in addresses:
                leaders.add(ins.address + ins.size)
        elif ins.group(CS_GRP_RET) and ins.address + ins.size in addresses:
            leaders.add(ins.address + ins.size)
    blocks = []
    current = None
    for ins in instructions:
        if ins.address in leaders:
            current = {
                "id": hex(ins.address),
                "address": hex(ins.address),
                "instructions": [],
                "_last": None,
            }
            blocks.append(current)
        current["instructions"].append(f"{ins.mnemonic} {ins.op_str}".strip())
        current["_last"] = ins
    byaddr = {int(b["address"], 16): b["id"] for b in blocks}
    edges = []
    unresolved = 0
    for b in blocks:
        ins = b.pop("_last")
        nxt = ins.address + ins.size
        if ins.group(CS_GRP_RET):
            continue
        if ins.group(CS_GRP_JUMP):
            target = (
                ins.operands[0].imm
                if ins.operands and ins.operands[0].type == X86_OP_IMM
                else None
            )
            if target in byaddr:
                edges.append({"from": b["id"], "to": byaddr[target], "kind": "jump"})
            elif target is None:
                unresolved += 1
            if ins.mnemonic not in ("jmp", "ljmp") and nxt in byaddr:
                edges.append(
                    {"from": b["id"], "to": byaddr[nxt], "kind": "fallthrough"}
                )
        elif nxt in byaddr:
            edges.append({"from": b["id"], "to": byaddr[nxt], "kind": "fallthrough"})
    return {
        "status": "OK",
        "function": name,
        "functions": list(functions),
        "blocks": blocks,
        "edges": edges,
        "unresolved_indirect_edges": unresolved,
        "decoded_bytes": sum(i.size for i in instructions),
        "function_bytes": size,
        "method": "Linear disassembly, direct branch targets and fall-through; calls not expanded.",
    }
