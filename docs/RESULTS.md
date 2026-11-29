# Kết quả thực nghiệm giữa kỳ

## Môi trường

Linux x86_64, GCC. Phiên bản chính xác và các cờ build: `evidence/build.json`.

90 ca chức năng áp dụng cho bốn dạng: 360/360 PASS. Kiểm tra giải nén thêm 90/90 ca PASS.

## Kết quả detector

| Tập | Mẫu | Accuracy | Macro-F1 | UNKNOWN |
|---|---:|---:|---:|---:|
| development | 12 | 100.0% | 1.000 | 0 |
| test | 8 | 75.0% | 0.783 | 1 |

## Hai ca chưa đúng trong test

| Mẫu | Nhãn thật | Dự đoán | Giải thích |
|---|---|---|---|
| family05-clean | Clean | Flat | Hàm main kiểm tra đầu vào có nhiều giá trị so sánh, vượt ngưỡng của luật Flat. |
| family05-strings | Strings | UNKNOWN | Luật Strings và Flat cùng khớp. Detector không ép chọn một nhãn. |

Bộ luật được giữ nguyên sau lần chấm test đầu tiên. Muốn sửa luật theo hai lỗi này thì cần bản mới và tập test mới hoặc phải công bố việc đã dùng lại tập test.

## Giới hạn cần nói khi bảo vệ

- Chỉ 5 family và 20 mẫu, dùng cùng compiler và cách sinh biến thể.
- Mẫu Strings đều dùng cùng cơ chế XOR. Không đại diện cho mọi kiểu mã hóa chuỗi.
- Nhiều phép so sánh trong hàm là heuristic yếu. Parser bình thường cũng có thể bị nhận nhầm Flat.
- Tên hàm không được dùng làm đặc trưng. Đặc trưng số giá trị cmp cần phạm vi hàm từ bảng ký hiệu ELF. Binary bị strip có thể làm đặc trưng này thiếu và giảm độ tin cậy.
- Disassembly tuyến tính và CFG chưa giải cạnh gián tiếp có thể bỏ sót luồng thực.
- Chữ ký UPX và entropy không chứng minh tệp là malware.
- Tập test public và đã được đọc khi rà soát nguồn. Đây là tách tập nội bộ, không phải đánh giá mù.
- Chưa chạy Ghidra/IDA/QEMU trong bản triển khai này. CFG hiện tại được dựng bằng pyelftools + Capstone.

## Tệp bằng chứng

- Dự đoán: `evaluation/results/all_predictions.csv`.
- Chỉ số: `evaluation/results/metrics.json` và `confusion.csv`.
- Đặc trưng: `evaluation/results/features.csv` và `.json`.
- Hành vi: `evidence/{clean,strings,flat,upx}/familyXX.json`.
- Giải nén: `evidence/unpacked/familyXX.json`.
- CFG: `evidence/clean/family04-sort_sides-cfg.json` và bản Flat tương ứng.
