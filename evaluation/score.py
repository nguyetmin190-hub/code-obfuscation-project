from pathlib import Path
import argparse, csv, json

LABELS = ["Clean", "UPX", "Strings", "Flat"]
COLUMNS = LABELS + ["UNKNOWN", "UNANALYZED"]


def score(manifest, predictions):
    expected = {r["sample_id"]: r for r in manifest if r["status"] == "OK"}
    byid = {r["sample_id"]: r for r in predictions}
    if len(byid) != len(predictions):
        raise ValueError("Duplicate prediction sample_id")
    if set(byid) - set(expected):
        raise ValueError("Unknown prediction sample_id")
    reports = {}
    for split in ["development", "test"]:
        selected = [r for r in expected.values() if r["split"] == split]
        matrix = {label: {col: 0 for col in COLUMNS} for label in LABELS}
        analyzed = answered = correct = 0
        for row in selected:
            pred = byid.get(row["sample_id"], {})
            if pred and pred["sha256"] != row["sha256"]:
                raise ValueError("Prediction/manifest hash mismatch")
            is_ok = pred.get("status") == "OK"
            label = pred.get("predicted_label") if is_ok else "UNANALYZED"
            if label not in COLUMNS:
                label = "UNANALYZED"
            analyzed += is_ok
            answered += label in LABELS
            correct += label == row["variant"]
            matrix[row["variant"]][label] += 1
        metrics = {}
        for label in LABELS:
            tp = matrix[label][label]
            support = sum(matrix[label].values())
            predicted = sum(matrix[other][label] for other in LABELS)
            precision = tp / predicted if predicted else 0.0
            recall = tp / support if support else None
            f1 = (
                2 * precision * recall / (precision + recall)
                if support and precision + recall
                else (0.0 if support else None)
            )
            metrics[label] = {
                "precision": precision,
                "recall": recall,
                "f1": f1,
                "support": support,
            }
        n = len(selected)
        f1s = [m["f1"] for m in metrics.values() if m["f1"] is not None]
        reports[split] = {
            "samples": n,
            "accuracy": correct / n if n else None,
            "analysis_coverage": analyzed / n if n else None,
            "answer_coverage": answered / n if n else None,
            "unknown_count": sum(matrix[l]["UNKNOWN"] for l in LABELS),
            "unavailable_generated_samples": sum(
                r["split"] == split and r["status"] != "OK" for r in manifest
            ),
            "macro_f1": sum(f1s) / len(f1s) if f1s else None,
            "per_class": metrics,
            "confusion_matrix": matrix,
        }
    return reports


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--manifest", default="data/manifest.csv")
    p.add_argument("--predictions", default="evaluation/results/all_predictions.csv")
    p.add_argument("--out", default="evaluation/results/metrics.json")
    a = p.parse_args()
    with open(a.manifest) as f:
        m = list(csv.DictReader(f))
    with open(a.predictions) as f:
        pred = list(csv.DictReader(f))
    result = score(m, pred)
    path = Path(a.out)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
    with path.with_name("confusion.csv").open("w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["split", "actual", *COLUMNS])
        for split, r in result.items():
            for label, values in r["confusion_matrix"].items():
                w.writerow([split, label, *[values[c] for c in COLUMNS]])
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
