# Đọc code để chuẩn bị thuyết trình

Đọc theo thứ tự trong phần của mình. Chạy chương trình trước rồi mới đọc hàm.

## Bách — Clean, UPX và giải nén

1. Chạy `printf '17\n' | ./bin/clean/family01`.
2. Đọc `read_number` rồi `is_prime` trong `src/clean/family01.c`.
3. Đọc `scripts/build_dataset.py`: tìm lệnh gcc, sao chép Clean và gọi UPX.
4. Chạy `.venv/bin/python scripts/unpack_demo.py --family family01`.
5. Mở `evidence/upx/family01.upx.json` và `evidence/unpacked/family01.json`.
6. Trình bày được: tại sao có ba tệp khác nhau Clean/UPX/unpacked, hash định danh cái gì, vì sao phải so hành vi sau packing.

## Minh — Strings

1. Chạy `printf '48 18\n' | ./bin/strings/family03`.
2. Đọc `strings_source` trong `scripts/generate_variants.py`.
3. So `src/clean/family03.c` với `src/strings/family03.c`.
4. Đọc `encoded_0`, `decoded_table`, `lab_string`. Khóa XOR của bản này là `0xA7`.
5. Đọc `detector/src/string_features.py` và luật Strings trong `rules.py`.
6. Trình bày được: chuỗi lưu dạng gì trên đĩa, lúc nào giải mã, tại sao số chuỗi ASCII toàn tệp không tự kết luận có che chuỗi.

## Thư — Flat và CFG

1. Chạy `./bin/flat/family02 5 -2 0 7`.
2. So hàm `parse_integer` ở Clean và Flat của family02.
3. Đọc `FLAT` trong `scripts/generate_variants.py`.
4. Mở UI, phân tích family04 / Clean, chọn hàm sort_sides và vẽ CFG.
5. Phân tích family04 / Flat, chọn lại sort_sides. Bấm từng khối để xem hợp ngữ.
6. Đọc `code_features.py` rồi `cfg.py`. Hai phần này làm việc khác nhau: một phần đo đặc trưng, một phần dựng đồ thị minh họa.
7. Trình bày được: state, dispatcher, block, edge và nhảy gián tiếp chưa giải là gì.

## Nga — detector và UI

1. Chạy lệnh phân tích một tệp trong README.
2. Đọc `service.py` để thấy một yêu cầu đi qua extractor và rules thế nào.
3. Đọc `entropy` trong `extractor.py`. Thử 0, 1, 8 bit/byte trong pytest.
4. Đọc `rules.json` và lần theo từng điều kiện trong `rules.py`.
5. Đọc `/api/analyze` trong `ui/app.py` và `showResult` trong `ui/static/app.js`.
6. Phân tích một mẫu trên CLI và upload chính binary đó trên web. Hai kết quả phải khớp.
7. Trình bày được: dự đoán khác nhãn thật thế nào, UNKNOWN là gì, vì sao Clean không có nghĩa là an toàn.

## Tường — runner và đánh giá

1. Mở một tệp trong `tests/cases/`.
2. Đọc `tests/run_cases.py`: xem subprocess nhận stdin/argv và so ba đầu ra.
3. Mở `data/split.json`, `data/manifest.csv` và `data/rule_freeze.json`.
4. Đọc `evaluation/score.py` rồi mở `evaluation/results/metrics.json`.
5. Đọc bảng kết quả trong `docs/RESULTS.md`, đối chiếu hai ca dự đoán sai với `evaluation/results/all_predictions.csv` để chuẩn bị slide.
6. Trình bày được: vì sao tách theo family, tại sao UNKNOWN tính là chưa đúng, 75% trên 8 mẫu có giới hạn gì.

## Prompt dùng để học code

“Đây là tệp và hàm tôi cần thuyết trình. Hãy giải thích mục đích trước, sau đó đi qua một input cụ thể từng bước. Giải thích từng biến và điều kiện. Cuối cùng hỏi tôi 5 câu để kiểm tra hiểu. Đừng đổi code hoặc bịa kết quả chạy.”
