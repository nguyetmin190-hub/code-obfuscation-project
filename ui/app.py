from pathlib import Path
import csv, io, json, tempfile
from flask import Flask, render_template, jsonify, request, send_file
from werkzeug.exceptions import RequestEntityTooLarge
from detector.src.service import analyze_file, ROOT, DEFAULT_CONFIG
from detector.src.cfg import build_cfg, function_ranges

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 17 * 1024 * 1024


def samples():
    path = ROOT / "data/manifest.csv"
    if not path.exists():
        return []
    with path.open() as f:
        return [r for r in csv.DictReader(f) if r["status"] == "OK"]


def sample_path(sample_id):
    row = next((r for r in samples() if r["sample_id"] == sample_id), None)
    if not row:
        return None
    path = (ROOT / row["path"]).resolve()
    if not path.is_relative_to(ROOT / "bin"):
        return None
    return path


@app.get("/")
def index():
    return render_template("index.html")


@app.get("/api/samples")
def get_samples():
    return jsonify(
        [
            {
                "sample_id": r["sample_id"],
                "family": r["family"],
                "variant": r["variant"],
                "split": r["split"],
            }
            for r in samples()
        ]
    )


@app.post("/api/analyze")
def analyze():
    if "file" in request.files:
        upload = request.files["file"]
        # Lưu tạm dữ liệu để phân tích tĩnh; không thực thi hoặc nạp tệp như một mô-đun.
        with tempfile.TemporaryDirectory(prefix="obfuscation-upload-") as tmp:
            path = Path(tmp) / "input.bin"
            upload.save(path)
            result = analyze_file(path)
    else:
        payload = request.get_json(silent=True)
        if not isinstance(payload, dict):
            return jsonify(error="Yêu cầu phải là một đối tượng JSON."), 400
        sample_id = payload.get("sample_id")
        path = sample_path(sample_id)
        if path is None:
            return (
                jsonify(error="Không tìm thấy mẫu. Chạy bước build dữ liệu trước."),
                404,
            )
        result = analyze_file(path)
    return jsonify(result)


@app.get("/api/cfg")
def cfg():
    path = sample_path(request.args.get("sample_id"))
    if path is None:
        return jsonify(error="Chỉ hỗ trợ CFG của mẫu lành tính trong bộ dữ liệu."), 404
    name = request.args.get("function", "main")
    return jsonify(build_cfg(path, name))


@app.get("/api/metrics")
def metrics():
    path = ROOT / "evaluation/results/metrics.json"
    return jsonify(json.loads(path.read_text()) if path.exists() else {})


@app.get("/api/rules")
def rules():
    return jsonify(json.loads(DEFAULT_CONFIG.read_text()))


@app.get("/api/export")
def export():
    kind = request.args.get("kind", "metrics")
    files = {
        "metrics": ROOT / "evaluation/results/metrics.json",
        "predictions": ROOT / "evaluation/results/all_predictions.csv",
        "manifest": ROOT / "data/manifest.csv",
    }
    path = files.get(kind)
    if path is None or not path.exists():
        return jsonify(error="Chưa có kết quả."), 404
    return send_file(path, as_attachment=True)


@app.errorhandler(RequestEntityTooLarge)
def too_large(error):
    return jsonify(error="Tệp vượt giới hạn tải lên."), 413


@app.after_request
def headers(response):
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Cache-Control"] = "no-store"
    return response
