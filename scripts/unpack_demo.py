"""Chỉ giải nén các mẫu UPX lành tính do nhóm tạo để phục vụ phân tích."""

from pathlib import Path
import argparse, hashlib, json, shutil, subprocess, sys, tempfile

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from tests.run_cases import run_family


def unpack(family):
    if family not in [f"family{i:02}" for i in range(1, 6)]:
        raise ValueError("Unknown family")
    upx = shutil.which("upx") or str(ROOT / ".tools/upx")
    target = ROOT / f"bin/unpacked/{family}"
    target.parent.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        output = Path(tmp) / family
        p = subprocess.run(
            [upx, "-d", "-o", str(output), str(ROOT / f"bin/upx/{family}")],
            capture_output=True,
            text=True,
            timeout=30,
        )
        if p.returncode:
            raise RuntimeError(p.stdout + p.stderr)
        shutil.copy2(output, target)
    results = run_family(target, family)
    digest = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
    record = {
        "family": family,
        "unpack_exit_code": p.returncode,
        "stdout": p.stdout,
        "stderr": p.stderr,
        "clean_sha256": digest(ROOT / f"bin/clean/{family}"),
        "unpacked_sha256": digest(target),
        "byte_identical_to_clean": target.read_bytes()
        == (ROOT / f"bin/clean/{family}").read_bytes(),
        "passed": sum(c["pass"] for c in results),
        "total": len(results),
        "cases": results,
    }
    dest = ROOT / f"evidence/unpacked/{family}.json"
    dest.parent.mkdir(exist_ok=True)
    dest.write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n")
    if not all(c["pass"] for c in results):
        raise RuntimeError("Unpacked behavior mismatch")
    print(
        f'{family}: unpack {record["passed"]}/{record["total"]} PASS; byte-identical={record["byte_identical_to_clean"]}'
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--family", default="family04")
    a = parser.parse_args()
    unpack(a.family)
