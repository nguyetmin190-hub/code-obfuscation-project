# Nguồn gốc bản tích hợp

Bản tích hợp nằm trên nhánh riêng, không tự merge PR đang mở vào main.

| Phần nguồn | Nguồn lấy vào bản tích hợp |
|---|---|
| family01 | PR #5, nhánh source/family01-bach, fe262c87bc687dc4fbe12aac1c5b5f81f7c1003c |
| family02 | Nhánh source/family02-thu, commit ghi trong evidence/source_refs.json |
| family03 | Nhánh source/family03-minh, f39d1bfa80953e56278a749eaf277973148c2e41 |
| family04 | main, 5fe4acddad7874c8f0e66af94cc82758f1ffc8ab |
| family05 | PR #6, fix/family05-tuong, 0ea34733f853574b70cbffa781817dddd3107804 |

family03 được sửa thêm việc kiểm tra khoảng trắng giữa hai số, dòng bị cắt và không đọc được số thứ hai. Các thông báo mới có ca kiểm thử riêng.

Các nguồn thành viên được giữ làm nền. Bộ biến thể, detector, UI, runner và tài liệu tích hợp được AI hỗ trợ triển khai theo yêu cầu nhóm.

Nếu nhập bản tích hợp vào main, đối chiếu các PR nguồn đang mở và chọn một hướng tích hợp để tránh đưa cùng thay đổi hai lần. Không cần xoá nguồn hay PR cũ trước khi đối chiếu.
