.PHONY: setup upx build check evaluate all web
PYTHON := .venv/bin/python
setup:
	python3 -m venv .venv
	.venv/bin/pip install -r requirements-lock.txt
upx:
	$(PYTHON) scripts/install_upx.py
build:
	$(PYTHON) scripts/build_dataset.py
check:
	$(PYTHON) -m pytest -q
evaluate:
	$(PYTHON) -m detector.src.predict --manifest data/manifest.csv --split all --out evaluation/results/all_predictions.csv
	$(PYTHON) -m evaluation.score
all:
	$(PYTHON) scripts/run_all.py
web:
	$(PYTHON) -m flask --app ui/app.py run --host=0.0.0.0 --port=5000
