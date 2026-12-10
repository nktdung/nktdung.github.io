# Hướng dẫn nhanh

## Sửa nội dung
- Thông tin cá nhân, học vấn, kinh nghiệm, kỹ năng: `data/authors/me.yaml` (tìm chữ TODO)
- Email công khai (ngktdung@sch.ac.kr): mục `links:` trong `data/authors/me.yaml`, nút "Get in touch" và khung Contact trong `content/_index.md`
- Ảnh trên thẻ lật ở trang chủ: mọi file jpg / png / webp trong `assets/media/photos/` đều được dùng, xếp theo tên file (`01-...`, `02-...`). Ảnh đầu tiên hiện sẵn, mỗi lần bấm vào thẻ sẽ lật sang ảnh kế tiếp. Thêm hoặc thay ảnh nhanh nhất: mở thư mục đó trên GitHub, bấm Add file > Upload files, kéo ảnh vào rồi Commit (muốn bỏ ảnh nào thì mở ảnh đó, bấm dấu ... > Delete file). Ảnh dọc (khoảng 3:4) là đẹp nhất, web tự cắt và nén. Không dùng HEIC. `02-portrait-bw.jpg` chỉ là ảnh tạm (bản đen trắng của ảnh 01) để xem thử hiệu ứng. Ảnh vuông nhỏ dùng ở chỗ khác: `assets/media/authors/me.png`
- Link mạng xã hội (icon + tooltip): mục `links:` trong `data/authors/me.yaml` (`name`, `handle`, `about` là chữ hiện trong tooltip). Logo gốc của Google Scholar và ORCID nằm ở `assets/media/icons/custom/` (dùng bằng `icon: custom/scholar-logo`, `icon: custom/orcid-logo`). Facebook và Instagram đã gỡ, muốn hiện lại thì thêm lại link (có ví dụ trong file).
- CV: chép file vào `static/uploads/resume.pdf` rồi mở nút "Download CV" trong `content/_index.md`
- Nội dung trang chủ (hero, 3 thẻ Research, Contact): `content/_index.md`
- Tên trên menu: `config/_default/params.yaml` (identity.name)
- Bài báo: mỗi bài là một thư mục trong `content/publications/` (copy một bài có sẵn rồi sửa; `thumb:` là ảnh bìa trong `static/`). Hoặc tạo file `publications.bib` ở thư mục gốc, dán BibTeX từ Google Scholar vào rồi push, workflow sẽ tự tạo trang.

## Đưa lên GitHub Pages
1. Tạo repo **Public** tên `nktdung.github.io` trên GitHub (để trống, không tạo README), push toàn bộ thư mục này lên nhánh `main`.
2. `baseURL` đã đặt sẵn là `https://nktdung.github.io/`.
3. Repo > Settings > Pages > Source: chọn **GitHub Actions**.
4. Repo > Settings > Actions > General > Workflow permissions: chọn **Read and write** và tick "Allow GitHub Actions to create and approve pull requests" (để workflow import bài báo chạy được).
5. Mỗi lần push, web tự build và cập nhật sau 1 đến 2 phút.

## Chạy thử trên máy
Cần Hugo extended 0.162+, Go, Node 22, pnpm:
    pnpm install
    hugo server
Ghi chú: `layouts/_partials/functions/build_links.html` là bản vá lỗi của theme với Hugo 0.162, đừng xoá.

## Giao diện (đã tuỳ biến)
- Bảng màu đen / trắng kem / cam (#121212, #FDF9EA, #FE5105): `data/themes/blackorange.yaml`. Font: gói `developer` (Space Grotesk + IBM Plex Sans) trong `config/_default/params.yaml`.
- Các block tự viết cho trang chủ: `layouts/_partials/hbx/blocks/` (power-hero, marquee-band, research-grid, pub-showcase, contact-band). CSS riêng: `assets/css/hbx/blocks/power/style.css`.
- Hiệu ứng lấy từ Uiverse.io (MIT, giữ credit ở đầu mỗi file CSS trong `assets/css/hbx/blocks/`):
  - Nút sáng/tối (Galahhad): `theme-switch/style.css`, HTML trong `layouts/_partials/components/headers/navbar.html`
  - Thẻ lật ảnh đại diện (ElSombrero2): `flip-card/style.css`, HTML trong block power-hero và `layouts/_partials/power/flip-face.html`
  - Icon mạng xã hội có tooltip (vinodjangid07, mRcOol7; Scholar và ORCID dùng logo gốc): `social-3d/style.css`, HTML trong `layouts/_partials/power/social-icon.html`
  - Chữ viền tô màu cho tên (satyamchaudharydev): `stroke-text/style.css`
- Hiệu ứng khi cuộn (tự viết, không dùng thư viện): CSS trong `assets/css/hbx/blocks/scroll-fx/style.css`, script trong `layouts/_partials/hooks/body-end/scroll-fx.html`. Gồm thanh tiến độ trên cùng, nội dung trượt hiện dần (thuộc tính `data-sfx` trong các block), gạch chân mục menu đang xem, và dải chữ chạy (block `marquee-band`, sửa chữ ở `items` trong `content/_index.md`, xoá cả block nếu không thích). Người bật "giảm chuyển động" trên máy sẽ thấy trang đứng yên.
- Ảnh bìa bài báo và sóng điện 3 pha: `static/media/`.
