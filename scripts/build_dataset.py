"""Biên dịch và kiểm thử hồi quy năm chương trình lành tính của nhóm."""

from pathlib import Path
import csv, hashlib, json, platform, shutil, subprocess, sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from tests.run_cases import run_family
from scripts.generate_variants import main as generate

FAMILIES = [f"family{i:02}" for i in range(1, 6)]


def command(args):
    return subprocess.run(args, cwd=ROOT, text=True, capture_output=True, timeout=60)


def main():
    if platform.system() != "Linux" or platform.machine() != "x86_64":
        raise SystemExit("Build dataset requires Linux x86_64; use Codespaces.")
    generate()
    rows = []
    upx = shutil.which("upx") or str(ROOT / ".tools/upx")
    if not Path(upx).is_file():
        upx = None
    commit = command(["git", "rev-parse", "HEAD"]).stdout.strip() or "NO_GIT"
    build = {
        "system": platform.system(),
        "machine": platform.machine(),
        "compiler": command(["gcc", "--version"]).stdout,
        "target": command(["gcc", "-dumpmachine"]).stdout.strip(),
        "flags": ["-O0", "-g", "-Wall", "-Wextra", "-Wpedantic"],
        "source_commit": commit,
        "upx_version": command([upx, "--version"]).stdout if upx else None,
    }
    (ROOT / "evidence").mkdir(exist_ok=True)
    (ROOT / "evidence/build.json").write_text(json.dumps(build, indent=2) + "\n")
    for variant in ["clean", "strings", "flat", "upx"]:
        for family in FAMILIES:
            dest = ROOT / f"bin/{variant}/{family}"
            dest.parent.mkdir(parents=True, exist_ok=True)
            evidence = ROOT / f"evidence/{variant}"
            evidence.mkdir(parents=True, exist_ok=True)
            split = (
                "development"
                if family in ("family01", "family03", "family04")
                else "test"
            )
            row = dict(
                sample_id=f"{family}-{variant}",
                family=family,
                variant={
                    "clean": "Clean",
                    "strings": "Strings",
                    "flat": "Flat",
                    "upx": "UPX",
                }[variant],
                split=split,
                path="",
                sha256="",
                status="BUILD_FAILED",
                build_profile="dynamic_O0_g",
                source_commit=commit,
                source_sha256=hashlib.sha256(
                    (ROOT / f"src/clean/{family}.c").read_bytes()
                ).hexdigest(),
                reason="",
            )
            if variant == "upx":
                if not upx:
                    row.update(status="UNAVAILABLE", reason="UPX chưa được cài.")
                    rows.append(row)
                    continue
                candidate = evidence / f"{family}.candidate"
                shutil.copy2(ROOT / f"bin/clean/{family}", candidate)
                packed = command([upx, "-q", str(candidate)])
                checked = (
                    command([upx, "-t", str(candidate)])
                    if packed.returncode == 0
                    else None
                )
                record = {
                    "pack_exit_code": packed.returncode,
                    "pack_stdout": packed.stdout,
                    "pack_stderr": packed.stderr,
                    "test_exit_code": checked.returncode if checked else None,
                    "test_stdout": checked.stdout if checked else "",
                    "test_stderr": checked.stderr if checked else "",
                }
                (evidence / f"{family}.upx.json").write_text(
                    json.dumps(record, indent=2) + "\n"
                )
                if packed.returncode or checked.returncode:
                    candidate.unlink(missing_ok=True)
                    row.update(
                        status="UNAVAILABLE",
                        reason="UPX không tạo/kiểm tra được mẫu. Xem log.",
                    )
                    rows.append(row)
                    continue
                candidate.replace(dest)
            else:
                source = ROOT / f"src/{variant}/{family}.c"
                proc = command(["gcc", *build["flags"], str(source), "-o", str(dest)])
                (evidence / f"{family}.build.log").write_text(proc.stdout + proc.stderr)
                if proc.returncode:
                    raise SystemExit(f"Build failed: {source}\n{proc.stderr}")
            cases = run_family(dest, family)
            results = {
                "family": family,
                "variant": row["variant"],
                "passed": sum(c["pass"] for c in cases),
                "total": len(cases),
                "cases": cases,
            }
            (evidence / f"{family}.json").write_text(
                json.dumps(results, ensure_ascii=False, indent=2) + "\n"
            )
            if not all(c["pass"] for c in cases):
                raise SystemExit(f"Behavior mismatch: {family}/{variant}")
            row.update(
                path=str(dest.relative_to(ROOT)),
                sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),
                status="OK",
            )
            rows.append(row)
            print(
                f'{family} {variant}: {results["passed"]}/{len(cases)} PASS', flush=True
            )
    (ROOT / "data").mkdir(exist_ok=True)
    with (ROOT / "data/manifest.csv").open("w", newline="") as out:
        writer = csv.DictWriter(out, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
    (ROOT / "data/split.json").write_text(
        json.dumps(
            {
                "development": ["family01", "family03", "family04"],
                "test": ["family02", "family05"],
            },
            indent=2,
        )
        + "\n"
    )
    print(f'{sum(r["status"]=="OK" for r in rows)}/{len(rows)} samples available')


if __name__ == "__main__":
    main()
