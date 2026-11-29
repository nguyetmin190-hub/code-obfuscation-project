"""Bộ luật phát hiện dấu hiệu làm rối trên dữ liệu thực nghiệm nhỏ; không phân loại mã độc."""


def classify(features, config):
    candidates = []
    reasons = []
    h = features["executable_segment_entropy_max"]
    if (
        features["upx_magic"]
        and h is not None
        and h >= config["upx_min_segment_entropy"]
    ):
        return "UPX", ["Có chữ ký byte UPX! và entropy vùng thực thi đạt ngưỡng."]
    if (
        features["code_feature_status"] != "OK"
        or features["decoded_ratio"] < config["min_decoded_ratio"]
    ):
        return "UNKNOWN", ["Không có đủ mã .text giải mã được để áp dụng luật."]
    high = features["rodata_high_byte_ratio"]
    if (
        high is not None
        and high >= config["strings_min_high_byte_ratio"]
        and features["xor_count"] >= config["strings_min_xor_count"]
    ):
        candidates.append("Strings")
        reasons.append("Vùng .rodata có nhiều byte cao và mã có lệnh XOR.")
    if features["indirect_jump_count"] >= config["flat_min_indirect_jumps"] or (
        features["max_immediate_compare_values"] is not None
        and features["max_immediate_compare_values"]
        >= config["flat_min_compare_values"]
    ):
        candidates.append("Flat")
        reasons.append(
            "Mã có nhiều nhảy gián tiếp hoặc nhiều giá trị so sánh trong một hàm, phù hợp luật dispatcher."
        )
    if len(candidates) > 1:
        return "UNKNOWN", [
            "Nhiều luật cùng khớp, chưa đủ bằng chứng để chọn một lớp.",
            *reasons,
        ]
    if candidates:
        return candidates[0], reasons
    if features["max_immediate_compare_values"] is None:
        return "UNKNOWN", [
            "Thiếu phạm vi hàm từ bảng ký hiệu để kiểm tra đầy đủ luật Flat."
        ]
    if high is None:
        return "UNKNOWN", ["Thiếu vùng .rodata để áp dụng bộ luật đầy đủ."]
    return "Clean", [
        "Chưa thấy dấu hiệu theo các luật hiện tại. Kết quả này không xác nhận tệp an toàn."
    ]
