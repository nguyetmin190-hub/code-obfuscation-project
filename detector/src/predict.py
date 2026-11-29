from pathlib import Path
import argparse, csv, json
from .service import analyze_file, ROOT


def main():
    parser = argparse.ArgumentParser()
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--file")
    group.add_argument("--manifest")
    parser.add_argument(
        "--split", choices=["all", "development", "test"], default="all"
    )
    parser.add_argument("--config")
    parser.add_argument("--out", required=True)
    args = parser.parse_args()
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    if args.file:
        result = analyze_file(args.file, args.config)
        out.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
        print(result["status"], result["predicted_label"])
        return
    predictions = []
    with open(args.manifest, newline="") as source:
        for row in csv.DictReader(source):
            if args.split != "all" and row["split"] != args.split:
                continue
            if row["status"] != "OK":
                continue
            # Nhãn thực chỉ nằm trong bảng kê mẫu; không truyền nhãn này vào bộ phân loại.
            result = analyze_file(ROOT / row["path"], args.config)
            if result["sha256"] != row["sha256"]:
                result.update(
                    status="ERROR",
                    predicted_label=None,
                    reason=["SHA-256 khác manifest."],
                )
            predictions.append(
                {
                    "sample_id": row["sample_id"],
                    "sha256": result["sha256"],
                    "status": result["status"],
                    "predicted_label": result["predicted_label"],
                    "reason": json.dumps(result["reason"], ensure_ascii=False),
                    "rule_version": result["rule_version"],
                    "config_sha256": result["config_sha256"],
                }
            )
    with out.open("w", newline="") as target:
        writer = csv.DictWriter(
            target,
            fieldnames=[
                "sample_id",
                "sha256",
                "status",
                "predicted_label",
                "reason",
                "rule_version",
                "config_sha256",
            ],
        )
        writer.writeheader()
        writer.writerows(predictions)
    print(f"Wrote {len(predictions)} predictions to {out}")


if __name__ == "__main__":
    main()
