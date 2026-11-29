"""Tạo dữ liệu cố định cho kiểm thử DOM ngoại tuyến; không dùng trong giao diện chạy thật."""

from pathlib import Path
import csv, json, sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from ui.app import app
from detector.src.service import analyze_file
from detector.src.cfg import build_cfg


def main():
    with app.test_client() as client:
        (ROOT / "evidence/ui-test-page.html").write_text(
            client.get("/").get_data(as_text=True)
        )
        fixtures = {
            url: client.get(url).json
            for url in ["/api/samples", "/api/rules", "/api/metrics"]
        }
    samples = [
        r
        for r in csv.DictReader((ROOT / "data/manifest.csv").open())
        if r["status"] == "OK"
    ]
    fixtures["analyses"] = {
        r["sample_id"]: analyze_file(ROOT / r["path"]) for r in samples
    }
    fixtures["cfgs"] = {
        f'{r["sample_id"]}:main': build_cfg(ROOT / r["path"], "main") for r in samples
    }
    for variant in ("clean", "flat"):
        fixtures["cfgs"][f"family04-{variant}:sort_sides"] = build_cfg(ROOT / f"bin/{variant}/family04", "sort_sides")
    (ROOT / "evidence/ui-fixtures.json").write_text(json.dumps(fixtures) + "\n")


if __name__ == "__main__":
    main()
