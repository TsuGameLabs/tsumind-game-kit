# ADR-0005: Luyện Gõ Phím phát triển song song Android và Windows; mã nguồn game công khai

- **Trạng thái**: ĐÃ CHẤP NHẬN
- **Ngày**: 01/01/2027
- **Người quyết định**: chủ dự án TsuMIND (yêu cầu trực tiếp 01/01/2027); chi tiết kỹ thuật do agent chọn theo uỷ quyền
- **Thay một phần**: [ADR-0004](0004-luyen-go-phim-chi-phat-hanh-cho-windows.md) mục 2.1, 2.3 và phần dừng Android

## 1. Bối cảnh

ADR-0004 dừng bản Android của Luyện Gõ Phím. Chủ dự án quyết định giữ bản Android và phát triển cả hai song song. Bản Android 1.1.1 đang có
người cài, bản kê phiên bản vẫn ở 1.1.1, nên chưa ai bị ảnh hưởng trong lúc đổi hướng.

## 2. Quyết định

1. **Một mã nguồn Flutter, hai nền tảng**. Chỉ khác ở chỗ nền tảng thật sự khác: mốc tốc độ mục tiêu, phông, viền tiêu điểm, phím tắt, thanh trạng thái.
2. **Một số phiên bản và một bản phát hành** `v<phiên bản>` ở kho `-releases` chứa APK, bộ cài Windows và một `SHA256SUMS.txt`. Bản chung đầu tiên: 1.2.0.
3. **Hai kênh bản kê riêng**: Android ở `github`, Windows ở `windows`. `nang-latest.sh` nâng từng kênh khi nền tảng đó đủ tệp trên website; nền tảng
   chưa có tệp giữ nguyên. Không bao giờ nâng một kênh lên bản chưa có gói của nó: app đang cài sẽ bị khoá.
4. **Danh mục**: các trường của `app` là của Android; `app.windows` có trạng thái, số phiên bản, tệp, mô tả gói và ảnh riêng. Trang của game có hai khối tải.
5. **Repo công khai là chủ ý** của chủ dự án (12/2026): GitHub Actions, secret scanning và push protection miễn phí cho mã công khai. Hệ quả: không ghi
   bí mật hay thông tin riêng vào repo, kể cả `logs/`; khoá ký vẫn chỉ nằm trên máy chủ dự án.

## 3. Phương án đã loại

- Hai repo riêng cho hai nền tảng: phải sửa luật chấm và bài tập ở hai nơi.
- Hai bản phát hành (`v1.2.0-windows`, `v1.2.0-android`): thẻ khác khuôn chung, người dùng khó biết bản nào mới nhất.
- Nâng cả hai kênh cùng lúc: một nền tảng chậm sẽ chặn hoặc khoá nền tảng kia.

## 4. Hệ quả

- Mỗi PR của Luyện Gõ Phím chạy hai workflow (`android.yml`, `windows.yml`); chỉ phát hành khi cả hai xanh.
- `ky-phat-hanh-apk.sh` dừng khi vân tay chứng chỉ ghim trong app trống hoặc khác khoá trên máy (phiếu LO-0126).
