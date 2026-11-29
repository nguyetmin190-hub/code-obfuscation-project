FROM python:3.12-slim-bookworm
RUN apt-get update && apt-get install -y --no-install-recommends gcc make git && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY requirements-lock.txt .
RUN pip install --no-cache-dir -r requirements-lock.txt
COPY . .
EXPOSE 5000
CMD ["python", "-m", "flask", "--app", "ui/app.py", "run", "--host=0.0.0.0", "--port=5000"]
