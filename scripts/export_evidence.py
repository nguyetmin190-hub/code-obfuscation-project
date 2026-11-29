from pathlib import Path
import csv, json, sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from detector.src.service import analyze_file
from detector.src.cfg import build_cfg
from scripts.unpack_demo import unpack


def main():
    samples = list(csv.DictReader((ROOT / "data/manifest.csv").open()))
    rows = []
    for sample in samples:
        if sample["status"] != "OK":
            continue
        result = analyze_file(ROOT / sample["path"])
        rows.append(
            {
                "sample_id": sample["sample_id"],
                "family": sample["family"],
                "variant": sample["variant"],
                "split": sample["split"],
                "sha256": result["sha256"],
                "predicted_label": result["predicted_label"],
                "status": result["status"],
                **{
                    k: v
                    for k, v in result["features"].items()
                    if not isinstance(v, list)
                },
            }
        )
        if sample["variant"] == "UPX":
            unpack(sample["family"])
    (ROOT / "evaluation/results/features.json").write_text(
        json.dumps(rows, indent=2) + "\n"
    )
    with (ROOT / "evaluation/results/features.csv").open("w", newline="") as out:
        w = csv.DictWriter(out, fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)
    for variant in ["clean", "flat"]:
        (ROOT / f"evidence/{variant}/family04-sort_sides-cfg.json").write_text(
            json.dumps(
                build_cfg(ROOT / f"bin/{variant}/family04", "sort_sides"), indent=2
            )
            + "\n"
        )


if __name__ == "__main__":
    main()
