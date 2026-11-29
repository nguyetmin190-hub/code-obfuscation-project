from pathlib import Path
import csv, hashlib, io, json, math, shutil, subprocess
import pytest
from detector.src.extractor import entropy
from detector.src.string_features import extract_string_features
from detector.src.service import analyze_file, ROOT
from detector.src.cfg import build_cfg
from evaluation.score import score
from tests.run_cases import run_family
from ui.app import app

ROWS = list(csv.DictReader((ROOT / "data/manifest.csv").open()))
SAMPLES = [r for r in ROWS if r["status"] == "OK"]


@pytest.mark.parametrize(
    "data,expected",
    [(b"A" * 256, 0), (b"AB" * 128, 1), (bytes(range(256)) * 4, 8), (b"", None)],
)
def test_entropy_known_values(data, expected):
    value = entropy(data)
    assert value is None if expected is None else abs(value - expected) < 1e-12


@pytest.mark.parametrize(
    "data,count", [(b"ABCD", 1), (b"ABC", 0), (b"ABCD\0EFGH", 2), (b"", 0)]
)
def test_string_counts(data, count):
    assert extract_string_features(data)["ascii_strings_ge4"] == count


@pytest.mark.parametrize("row", SAMPLES, ids=lambda r: r["sample_id"])
def test_behavior_equivalence(row):
    assert all(c["pass"] for c in run_family(ROOT / row["path"], row["family"]))
    assert (
        hashlib.sha256((ROOT / row["path"]).read_bytes()).hexdigest() == row["sha256"]
    )


@pytest.mark.parametrize("row", SAMPLES, ids=lambda r: r["sample_id"])
def test_rename_and_upload_parity(row, tmp_path):
    original = analyze_file(ROOT / row["path"])
    renamed = tmp_path / "misleading-clean-strings-flat-upx.exe"
    shutil.copyfile(ROOT / row["path"], renamed)
    assert analyze_file(renamed) == original
    with app.test_client() as client:
        sample = client.post("/api/analyze", json={"sample_id": row["sample_id"]})
        uploaded = client.post(
            "/api/analyze",
            data={"file": (io.BytesIO(renamed.read_bytes()), "arbitrary-name")},
            content_type="multipart/form-data",
        )
    assert sample.status_code == uploaded.status_code == 200
    assert sample.json == uploaded.json == original


@pytest.mark.parametrize(
    "data",
    [
        b"",
        b"hello",
        b"\x7fELF",
        b"\x7fELF" + b"\0" * 128,
        b"UPX!" + bytes(range(256)),
        b"\x7fELF\x02\x01\x01" + b"\xff" * 200,
    ],
)
def test_invalid_files_do_not_execute_or_crash(data, tmp_path):
    path = tmp_path / "input"
    path.write_bytes(data)
    result = analyze_file(path)
    assert result["status"] in ("INVALID", "UNSUPPORTED")
    assert result["predicted_label"] is None


def test_cli_matches_service(tmp_path):
    binary = ROOT / "bin/clean/family04"
    out = tmp_path / "one.json"
    subprocess.run(
        [
            str(ROOT / ".venv/bin/python"),
            "-m",
            "detector.src.predict",
            "--file",
            str(binary),
            "--out",
            str(out),
        ],
        cwd=ROOT,
        check=True,
        capture_output=True,
    )
    assert json.loads(out.read_text()) == analyze_file(binary)


def test_unknown_counts_as_miss():
    m = [
        {
            "sample_id": "x",
            "status": "OK",
            "variant": "Clean",
            "split": "test",
            "sha256": "a",
        }
    ]
    p = [
        {"sample_id": "x", "status": "OK", "predicted_label": "UNKNOWN", "sha256": "a"}
    ]
    metrics = score(m, p)["test"]
    assert metrics["accuracy"] == 0
    assert metrics["per_class"]["Clean"]["recall"] == 0
    assert metrics["unknown_count"] == 1


def test_hash_mismatch_rejected():
    with pytest.raises(ValueError):
        score(
            [
                {
                    "sample_id": "x",
                    "status": "OK",
                    "variant": "Clean",
                    "split": "test",
                    "sha256": "a",
                }
            ],
            [
                {
                    "sample_id": "x",
                    "status": "OK",
                    "predicted_label": "Clean",
                    "sha256": "b",
                }
            ],
        )


def test_dataset_split_and_freeze():
    seen = {}
    for r in ROWS:
        seen.setdefault(r["family"], set()).add(r["split"])
    assert all(len(v) == 1 for v in seen.values())
    freeze = json.loads((ROOT / "data/rule_freeze.json").read_text())
    assert (
        hashlib.sha256((ROOT / "detector/config/rules.json").read_bytes()).hexdigest()
        == freeze["config_file_sha256"]
    )


def test_cfg_edges_are_instruction_boundaries():
    for variant in ["clean", "flat"]:
        graph = build_cfg(ROOT / f"bin/{variant}/family04", "sort_sides")
        ids = {b["id"] for b in graph["blocks"]}
        assert graph["status"] == "OK"
        assert len(ids) > 1
        assert all(e["from"] in ids and e["to"] in ids for e in graph["edges"])
    if (ROOT / "bin/upx/family04").exists():
        assert build_cfg(ROOT / "bin/upx/family04", "main")["status"] == "UNAVAILABLE"


def test_prime_against_independent_sieve():
    binary = ROOT / "bin/clean/family01"
    limit = 1000
    prime = [True] * (limit + 1)
    prime[0] = prime[1] = False
    for p in range(2, math.isqrt(limit) + 1):
        if prime[p]:
            for multiple in range(p * p, limit + 1, p):
                prime[multiple] = False
    for n in range(limit + 1):
        run = subprocess.run(
            [str(binary)], input=f"{n}\n", text=True, capture_output=True, timeout=2
        )
        expected = (
            "Ket qua: "
            + ("So nguyen to" if prime[n] else "Khong phai so nguyen to")
            + "\n"
        )
        assert (run.stdout, run.stderr, run.returncode) == (expected, "", 0)


def test_http_errors_and_exports():
    with app.test_client() as client:
        assert client.get("/").status_code == 200
        assert len(client.get("/api/samples").json) == len(SAMPLES)
        assert (
            client.post(
                "/api/analyze", json={"sample_id": "../../etc/passwd"}
            ).status_code
            == 404
        )
        assert client.get("/api/cfg?sample_id=../bad").status_code == 404
        assert client.get("/api/export?kind=metrics").status_code == 200
        assert client.get("/api/export?kind=predictions").status_code == 200
        assert client.get("/api/export?kind=invalid").status_code == 404
        assert client.post("/api/analyze", json=[]).status_code in (400, 404)


def test_stripped_binary_reports_incomplete_evidence(tmp_path):
    path = tmp_path / "stripped"
    shutil.copyfile(ROOT / "bin/clean/family04", path)
    subprocess.run(["strip", str(path)], check=True)
    result = analyze_file(path)
    assert result["status"] == "OK"
    assert result["predicted_label"] == "UNKNOWN"
    assert result["features"]["max_immediate_compare_values"] is None


def test_cfg_conditional_loop_and_return_semantics(monkeypatch):
    # Chuỗi lệnh tự dựng có nhánh điều kiện, vòng lặp, nhảy thẳng và hai lệnh ret.
    # Địa chỉ đích được tính trực tiếp từ độ dài lệnh và độ dời tương đối.
    from detector.src import cfg as cfg_module
    code = bytes.fromhex('85ff 7407 ffcf 75fc eb04 90 31c0 c3 b801000000 c3')
    class TextSection:
        def __getitem__(self, key):
            assert key == 'sh_addr'
            return 0
        def data(self):
            return code
    monkeypatch.setattr(cfg_module, 'function_ranges', lambda path: (None, TextSection(), {'fixture': (0, len(code))}))
    graph = cfg_module.build_cfg(None, 'fixture')
    assert {b['id'] for b in graph['blocks']} == {'0x0', '0x4', '0x8', '0xa', '0xb', '0xe'}
    assert {(e['from'], e['to'], e['kind']) for e in graph['edges']} == {
        ('0x0', '0xb', 'jump'), ('0x0', '0x4', 'fallthrough'),
        ('0x4', '0x4', 'jump'), ('0x4', '0x8', 'fallthrough'),
        ('0x8', '0xe', 'jump'), ('0xa', '0xb', 'fallthrough'),
    }
    assert graph['unresolved_indirect_edges'] == 0
