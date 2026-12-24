# ADR-0001: Game TsuMIND làm trên web trước, thiết kế sẵn để đóng gói thành app

- **Trạng thái**: ĐÃ THAY bởi [ADR-0002](0002-tro-choi-la-app-android-truoc-bo-choi-tren-trinh-duyet.md) (25/12/2026: bỏ chơi trên trình duyệt, app Android trước bằng Flutter). Giữ làm lịch sử.
- **Ngày**: 12/11/2026
- **Người quyết định**: chủ project TsuMIND (giao phiên `tsumind-game-kit` chọn phương án, chat 12/11/2026)
- **Liên quan**: `khung/web/shared/tsumind-game-core.js` (tên cũ `tsudev-game-core.js` tới TM7; TMNC-EXCEPTION), thí điểm `tsumind-luyen-go-phim/src-tauri/`,
  `.standards/docs/PACKAGING.md`, `.standards/docs/FREE_TIER_STACK.md`

## 1. Bối cảnh

Chủ project hỏi: làm game trên trình duyệt rồi build thành app có tối ưu hơn làm app ngay từ đầu không, và mảng
tsugamelabs nên đi hướng nào.

- Danh mục hiện tại (`danh-muc.json`): 5 game 2D casual / luyện tập (hạng C, D0, phần lớn cho trẻ em), 1 game thế
  giới mở 3D (`nuicam3d`, three.js + Rapier, hạng A). Cả 6 đang chạy ở `<nhan_mien>.<mien.hien_hanh>` (Cloudflare Pages; `danh-muc.json`).
- Ràng buộc kỹ thuật: một người làm, nhiều phiên agent song song. Khung đồng bộ một chiều, không phụ thuộc npm. CSP
  nghiêm (không mã nội tuyến, không tài nguyên ngoài).
- Ràng buộc 0 đồng: không trả phí engine, store hay máy build. Repo private ở org Free nên phút Actions có hạn.
- Dữ liệu: D0. Tiến độ chỉ nằm ở máy người chơi, không analytics bên thứ ba (người chơi có trẻ em).

## 2. Các phương án đã cân nhắc

| Phương án | Ưu | Nhược | Chi phí |
| --- | --- | --- | --- |
| A. Native từ đầu (Godot 4 / Unity / Unreal), xuất ra từng nền tảng | Hiệu năng cao nhất, có editor, lên console / store dễ | Viết lại 6 game. Bản web của engine nặng (Godot 4 khoảng 30-40 MB wasm, Unity hơn nữa) và cần COOP/COEP. Mất lợi thế "mở link là chơi". Unity có điều khoản thu phí | Rất lớn (viết lại) |
| B. Web trước, đóng gói bằng Electron | Một mã nguồn, Chromium đồng nhất mọi máy | Bộ cài khoảng 150 MB mỗi game, tốn RAM, phải tự vá Chromium | Vừa |
| C. **Web trước, thiết kế sẵn để đóng gói**: PWA cho web, **Tauri 2** cho máy tính, Capacitor cho điện thoại khi cần | Một mã nguồn. Bộ cài nhỏ (dùng WebView của hệ điều hành, khoảng 5-10 MB). Rust lo phần hệ thống. Giữ nguyên dây chuyền web và CSP. Khớp kênh phát hành winget / Scoop / APT / Homebrew của `PACKAGING.md` | WebView khác nhau theo hệ điều hành (WebKitGTK trên Linux, WebView2 trên Windows, WKWebView trên macOS) nên phải kiểm trên cả ba. Cần Rust toolchain khi build | Nhỏ (thêm vỏ, không viết lại) |
| D. Không làm gì (chỉ web) | Đơn giản nhất | Không có bản offline cài đặt, không lên được kho ứng dụng | 0 |

## 3. Quyết định

Chọn phương án **C**, kèm phân tầng công nghệ theo hạng game:

| Hạng | Công nghệ chơi | Đóng gói |
| --- | --- | --- |
| C - casual 2D | HTML / CSS / JS thuần hoặc TypeScript + Vite. Đồ hoạ Canvas 2D, khi cần nhiều sprite thì PixiJS v8 (WebGPU, có WebGL dự phòng). PWA để chơi offline | Tauri 2 (máy tính), Capacitor (điện thoại, khi có nhu cầu thật) |
| A - 3D / thế giới mở | three.js + Rapier (giữ). Dần chuyển sang `WebGPURenderer` có WebGL2 dự phòng, texture KTX2, meshopt / Draco, LOD, tính toán trong worker | Tauri 2. Chỉ xét lại phương án A (Godot) nếu cần console hoặc hiệu năng web đo được không đủ |

Vì sao không chọn native từ đầu: với game 2D nhỏ, trình duyệt không phải điểm nghẽn hiệu năng. Lợi thế lớn nhất của
web là mở link là chơi ngay, cập nhật tức thì, chia sẻ dễ, và lợi thế đó mất đi nếu chọn native. Tauri cho ra app
máy tính từ CÙNG bản build `web/` mà không phải viết lại. Electron bị loại vì kích thước. Godot giữ làm đường lui cho
nhóm 3D.

**Điều kiện bắt buộc của "sẵn sàng đóng gói"** (game mới `MUST`, game cũ `SHOULD` khi sửa tới):

1. Không giả định đang chạy trên trình duyệt có địa chỉ `https://<nhan_mien>.<mien.hien_hanh>`: không dùng URL tuyệt đối tới chính
   mình cho tài nguyên, đường dẫn tương đối.
2. Lưu trữ qua kho có phiên bản và di trú (`taoKhoLuu` trong `shared/tsumind-game-core.js`), không đọc / ghi
   `localStorage` rải rác.
3. Vòng lặp bước cố định (`taoVongLap`), không gắn logic vào tần số màn hình. Tự tạm dừng khi ẩn / mất focus
   (`tuTamDung`).
4. Đầu vào qua lớp hợp nhất (`taoDauVao`): bàn phím, chạm, tay cầm. Âm thanh mở khoá ở thao tác đầu (`moKhoaAmThanh`).
5. Offline trước: mọi tài nguyên nằm trong `web/`, không CDN (đã có ở CSP).
6. `data-platform` trên `<body>`: HTML tĩnh ghi `web`, lúc chạy `apNenTang()` đổi thành `desktop` / `mobile`.

## 4. Hệ quả

**Tích cực:** một mã nguồn cho web, máy tính và điện thoại. Không phải viết lại game nào. Kênh phát hành dùng lại
`PACKAGING.md`. Lõi có kiểm thử (`tests/game-core.test.mjs`) nên mọi game nhận cùng một cách lưu, vòng lặp và đầu vào.

**Tiêu cực và chi phí phải trả:** phải kiểm trên ba WebView. Build bản cài cần Rust và một máy hoặc runner theo từng
hệ điều hành (macOS runner tốn gấp 10 lần phút Actions ở repo private). Windows chưa có Authenticode thì SmartScreen
cảnh báo (`PACKAGING.md` mục 4).

**Việc phát sinh cần làm:**
- [x] Lõi `khung/web/shared/tsumind-game-core.js` + kiểm thử, đồng bộ xuống các repo game.
- [x] Thí điểm Tauri 2 ở `tsumind-luyen-go-phim` (`src-tauri/`, bản build Linux deb / rpm 3,4 MiB). Bài học: Tauri
  tự chèn nonce vào CSP làm bundle module không chạy trên WebKitGTK - bật `dangerousDisableAssetCspModification`
  (app không IPC); `productName` phải ASCII vì là tên gói deb / rpm.
- [x] Nơi công bố bản cài cho repo private: mỗi game một repo CÔNG KHAI `TsuGameLabs/tsumind-<id>-releases` (đổi tên 30/11/2026 theo D-18) chỉ chứa
  Releases + `packaging/package.json` (phương án A, phiếu `linux-packages` 20261112-01). Kho gói `pkg.<mien>` (TMNC-EXCEPTION: đang ở `pkg.tsudev.com` tới TM9) dựng deb /
  rpm từ `…-linux-x86-64.tar.gz`, không đổi pipeline. Bản Linux build trên ubuntu-22.04 (glibc thấp nhất kho hỗ trợ).
- [x] Công bố bản đầu tiên của luyen-go-phim: v26.11.1201 (13/11/2026).
- [ ] Kiểm bản Windows (WebView2) và macOS (WKWebView) của thí điểm. Workflow `desktop.yml` của repo thí điểm chạy tay.
- [ ] Sau thí điểm: nhân rộng vỏ Tauri thành mẫu trong game-kit (`tools/` sinh `src-tauri/` từ `danh-muc.json`).
- [ ] Game mới dùng lõi ngay từ đầu. Game cũ chuyển dần khi sửa tới.

## 5. Đường lùi

Dấu hiệu sai: một game cần hiệu năng mà WebView không đạt (đo được: dưới 50 khung hình/giây trên máy tầm trung sau khi
đã tối ưu), cần console, hoặc lỗi riêng của WebView tốn nhiều công hơn chính game. Khi đó riêng game đó chuyển sang
Godot 4 (phương án A). Các game khác không bị ảnh hưởng vì mỗi game một repo. Vỏ Tauri là một thư mục `src-tauri/`
độc lập, gỡ mất vài phút và không đụng mã game.
