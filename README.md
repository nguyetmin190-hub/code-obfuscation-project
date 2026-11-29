# Obfuscation Lab

Đồ án 12 — kỹ thuật làm rối mã, hướng phân tích/phòng thủ.

Bản giữa kỳ chạy trên **Linux x86_64 + GCC**, gồm 5 chương trình lành tính, 4 biến thể, detector heuristics và giao diện Flask tiếng Việt.

## Chạy nhanh trong GitHub Codespaces

Mở Terminal ở thư mục gốc repository. Chạy từng khối theo thứ tự.

### 1. Cài thư viện Python

```bash
make setup
```

### 2. Cài UPX chính thức

```bash
make upx
```

Installer tải UPX 5.3.1 từ release chính thức và kiểm tra SHA-256 trước khi lưu vào `.tools/upx`. Không có UPX thì pipeline vẫn ghi mẫu UPX là UNAVAILABLE, không thay bằng Clean.

### 3. Dựng và kiểm tra toàn bộ

```bash
make all
```

Lệnh này tạo các biến thể từ nguồn, biên dịch, chạy cùng bộ ca thử, tạo manifest, xuất dự đoán, chấm điểm và chạy pytest.

### 4. Mở giao diện

```bash
make web
```

Mở **Ports → 5000 → Open in Browser**. Giữ cổng **Private**. Không bật Flask debug.

Xem hướng dẫn dễ đọc: [docs/START_HERE.html](docs/START_HERE.html).

## Những gì đã làm

- `src/clean/`: Prime (Bách), thống kê số nguyên (Thư), GCD (Minh), tam giác (Nga), Collatz (Tường).
- `src/strings/`: che các chuỗi bằng XOR rồi khôi phục lúc dùng.
- `src/flat/`: dispatcher `switch` cho một hàm/vòng lặp mỗi family.
- `bin/`: 20 binary đã build và kiểm tra trong môi trường ghi ở `evidence/build.json`.
- `detector/`: entropy, byte histogram, ELF, chuỗi và đặc trưng lệnh; luật đọc từ JSON.
- `ui/`: phân tích mẫu hoặc tệp upload, tải JSON/CSV, so sánh và xem CFG.
- `tests/cases/`: 90 ca có stdin/argv, stdout, stderr, exit code.
- `data/manifest.csv`: định danh và hash của mẫu. Nhãn thật không được đưa vào hàm phân loại.
- `evaluation/results/`: dự đoán, ma trận nhầm lẫn và chỉ số thật.

## Kết quả giữa kỳ

| Tập | Số mẫu | Đúng | Accuracy | Macro-F1 |
|---|---:|---:|---:|---:|
| Development | 12 | 12 | 100% | 1.000 |
| Test | 8 | 6 | 75% | 0.783 |

360/360 lần kiểm tra hành vi đạt: cùng 90 ca cho Clean, Strings, Flat và UPX.

Tập test có một Clean bị nhận nhầm Flat và một Strings trả UNKNOWN. Xem `docs/RESULTS.md` để đọc nguyên nhân và giới hạn.

**Điểm trên bộ dữ liệu nhỏ không phải độ chính xác phát hiện malware thực tế.** Nguồn test là public và đã được đọc khi rà soát code. Bộ luật được chốt trước lần dự đoán test đầu tiên của bản triển khai này, nhưng không gọi đây là thử nghiệm mù.

## Phân tích một tệp bằng CLI

```bash
.venv/bin/python -m detector.src.predict --file bin/clean/family04 --config detector/config/rules.json --out detector/out/one.json
```

CLI và web gọi cùng `analyze_file(path, config)`. Đổi tên tệp không đổi kết quả.

## Phạm vi

- Chỉ hỗ trợ ELF 64-bit little-endian x86-64, tối đa 16 MiB.
- Không dùng ML, chưa đánh giá malware, không có chống phân tích hay loader thực thi upload.
- CFG là đồ thị từ disassembly tuyến tính, nhảy trực tiếp và fall-through. Nhảy gián tiếp chưa giải sẽ được báo rõ. Không tuyên bố CFG đầy đủ.
- Làm phẳng và XOR là biến đổi giáo dục cho đúng 5 nguồn đã biết, không phải công cụ tự động làm rối C tổng quát.
- Build debug `-O0 -g` nhất quán. Chưa có thí nghiệm riêng về `-O2`, stripping hoặc compiler khác.
- Flask dùng cho demo trong môi trường riêng, không phải dịch vụ upload công khai.

## Nguồn gốc và phần nhóm cần học

Xem [docs/PROVENANCE.md](docs/PROVENANCE.md) và [docs/READ_CODE.md](docs/READ_CODE.md).

Mã và tài liệu tích hợp được AI hỗ trợ. Mỗi thành viên cần đọc phần mình trình bày, chạy lại demo và hiểu giới hạn của kết quả.

## Kiểm tra phần JavaScript (tuỳ chọn)

```bash
npm install
.venv/bin/python scripts/create_ui_fixtures.py
npm run test:ui
```

Đây là kiểm tra DOM mô phỏng với fixture từ detector thật, không phải kiểm tra ảnh giao diện trên trình duyệt thật. Fixture không được dùng trong giao diện demo.

Dockerfile được cung cấp nhưng chưa chạy build Docker trong phiên này.
