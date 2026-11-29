"""Chỉ chạy các tệp thực thi lành tính đã biết của nhóm; giao diện tải tệp không gọi chức năng này."""

from pathlib import Path
import argparse, json, subprocess

ROOT = Path(__file__).resolve().parents[1]


def run_family(binary, family, timeout=3):
    binary = Path(binary).resolve()
    cases = json.loads((ROOT / f"tests/cases/{family}.json").read_text())
    results = []
    for c in cases:
        try:
            p = subprocess.run(
                [str(binary), *c["argv"]],
                input=c["stdin"],
                text=True,
                capture_output=True,
                timeout=timeout,
            )
            actual = {"stdout": p.stdout, "stderr": p.stderr, "exit_code": p.returncode}
            expected = {
                k: c[k].replace("{program}", str(binary)) if k != "exit_code" else c[k]
                for k in ("stdout", "stderr", "exit_code")
            }
            results.append(
                {
                    "id": c["id"],
                    "pass": actual == expected,
                    "actual": actual,
                    "expected": expected,
                }
            )
        except subprocess.TimeoutExpired:
            results.append({"id": c["id"], "pass": False, "error": "TIMEOUT"})
    return results


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--binary", required=True)
    a.add_argument("--family", required=True)
    a.add_argument("--out")
    args = a.parse_args()
    rows = run_family(args.binary, args.family)
    out = {
        "family": args.family,
        "binary": args.binary,
        "passed": sum(x["pass"] for x in rows),
        "total": len(rows),
        "cases": rows,
    }
    if args.out:
        p = Path(args.out)
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n")
    print(f"{args.family}: {out['passed']}/{out['total']} PASS")
    raise SystemExit(0 if all(x["pass"] for x in rows) else 1)


if __name__ == "__main__":
    main()
