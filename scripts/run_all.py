"""Dựng lại dữ liệu, đánh giá bộ luật đã chốt và chạy kiểm thử tích hợp."""

from pathlib import Path
import subprocess, sys

ROOT = Path(__file__).resolve().parents[1]
STEPS = [
    ["scripts/build_dataset.py"],
    [
        "-m",
        "detector.src.predict",
        "--manifest",
        "data/manifest.csv",
        "--split",
        "all",
        "--config",
        "detector/config/rules.json",
        "--out",
        "evaluation/results/all_predictions.csv",
    ],
    ["-m", "evaluation.score"],
    ["scripts/export_evidence.py"],
    ["-m", "pytest", "-q", "--junitxml=evidence/pytest.xml"],
]
if __name__ == "__main__":
    for args in STEPS:
        subprocess.run([sys.executable, *args], cwd=ROOT, check=True)
