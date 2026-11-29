from pathlib import Path
import hashlib, json
from elftools.common.exceptions import ELFError
from .extractor import extract_features, MAX_SIZE
from .rules import classify

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_CONFIG = ROOT / "detector/config/rules.json"


def analyze_file(path, config=None):
    cfg = (
        json.loads(Path(config or DEFAULT_CONFIG).read_text())
        if not isinstance(config, dict)
        else dict(config)
    )
    cfg_hash = hashlib.sha256(json.dumps(cfg, sort_keys=True).encode()).hexdigest()
    result = {
        "status": "ERROR",
        "sha256": None,
        "predicted_label": None,
        "reason": [],
        "features": {},
        "rule_version": cfg["rule_version"],
        "config_sha256": cfg_hash,
    }
    try:
        digest, features = extract_features(path)
        result.update(status="OK", sha256=digest, features=features)
        label, reasons = classify(features, cfg)
        result.update(predicted_label=label, reason=reasons)
    except NotImplementedError as error:
        result.update(status="UNSUPPORTED", reason=[str(error)])
    except (
        ValueError,
        ELFError,
        AssertionError,
        IndexError,
        KeyError,
        OverflowError,
    ) as error:
        result.update(
            status="INVALID",
            reason=["Tệp ELF không hợp lệ hoặc không được hỗ trợ. " + str(error)[:160]],
        )
    except OSError:
        result.update(status="ERROR", reason=["Không đọc được tệp."])
    if result["sha256"] is None:
        try:
            p = Path(path)
            if p.stat().st_size <= MAX_SIZE:
                result["sha256"] = hashlib.sha256(p.read_bytes()).hexdigest()
        except OSError:
            pass
    return result
