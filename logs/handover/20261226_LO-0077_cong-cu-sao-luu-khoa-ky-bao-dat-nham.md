# PHIẾU TRAO ĐỔI LIÊN DỰ ÁN - Công cụ sao lưu khoá ký báo đạt nhầm

- **Mã phiếu**: LO-0077
- **Từ**: tsumind-standards (phiên điều phối, máy `vp`) - **Đến**: tsumind-game-kit
- **Thời điểm**: 26/12/2026
- **Trạng thái**: MỞ
- **Ưu tiên / hạn**: cao - làm trước lần tạo khoá ký kế tiếp
- **AKB**: không

## 1. Bối cảnh

Bộ quy ước nhận `tools/sao-luu-khoa-ky.sh` theo KN-0079. Khi rà để đưa vào dùng chung, thấy bốn lỗi làm công cụ báo đạt trong khi bản sao không dùng được. Bản đã sửa nằm ở
`scripts/sao-luu/sao-luu-khoa-ky.sh` của bộ quy ước `v13.164.0`, kèm 35 ca thử.

## 2. Việc / đề xuất cụ thể

- [ ] Đồng bộ bộ quy ước lên `v13.164.0`.
- [ ] Đổi mọi chỗ gọi `tools/sao-luu-khoa-ky.sh` sang `.standards/scripts/sao-luu/sao-luu-khoa-ky.sh`, rồi xoá bản cũ. Nếu bản đồng bộ chưa mang tệp này thì báo lại phiên điều phối.
- [ ] 👤 Trên `lm` và máy nào đã cài bản cũ: chủ dự án chạy lại `--cai-dat` bằng bản mới. Phải còn `sao-luu-ngoai-may.key` cũ trên máy lúc chạy. Bản mới đọc tiếp các bản `.age` đã có.
- [ ] Sau khi cài: `--kiem` trả mã 0. Agent chỉ được chạy `--kiem`.

## 3. Bằng chứng

Đã tái hiện bằng thư mục nhà giả:

1. Xoá hết bản `.age` hoặc bản cuối rỗng: vẫn báo "Không có gì đổi", `--kiem` mã 0, không tạo lại.
2. Dọn bản cũ: có thể xoá chính bản vừa tạo khi thư mục có nhiều bản mang giờ tương lai; nhãn `vp` khớp cả bản của `vp-2`.
3. Lượt lỗi (khoá công khai lệch, tệp nguồn không đọc được) không ghi trạng thái, `--kiem` vẫn theo lượt đạt trước.
4. `--cai-dat` khi mất khoá giải mã mà còn khoá công khai: tạo cặp mới và ghi đè, không hỏi.

## 4. Bài học rút ra

- Công cụ sao lưu phải kiểm bản sao đang có, không chỉ kiểm nguồn có đổi hay không.
- Trạng thái "đạt" chỉ có nghĩa khi mọi đường thoát lỗi đều ghi trạng thái lỗi.

## 6. Tiêu chí xong

- Repo không còn bản riêng của công cụ; máy đã cài báo `--kiem` mã 0 bằng bản mới.

## 7. Kết quả (phiên nhận điền)

- **Đã làm**:
- **Ngày**:
- **Ghi chú cho phiên gửi**:
