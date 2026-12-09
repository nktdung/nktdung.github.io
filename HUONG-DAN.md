# Hướng dẫn nhanh

## Sửa nội dung
- Thông tin cá nhân, học vấn, kinh nghiệm, kỹ năng: `data/authors/me.yaml` (tìm chữ TODO)
- Ảnh chân dung ở trang chủ: `assets/media/portrait.jpg` (tỉ lệ 4:5). Ảnh vuông nhỏ dùng ở chỗ khác: `assets/media/authors/me.png`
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
- Bảng màu "Power Grid" (teal + amber): `data/themes/powergrid.yaml`. Font: gói `developer` (Space Grotesk + IBM Plex Sans) trong `config/_default/params.yaml`.
- Các block tự viết cho trang chủ: `layouts/_partials/hbx/blocks/` (power-hero, research-grid, pub-showcase, contact-band). CSS riêng: `assets/css/hbx/blocks/power/style.css`.
- Nút sáng/tối (Uiverse.io, Galahhad, MIT): HTML trong `layouts/_partials/components/headers/navbar.html`, CSS trong `assets/css/hbx/blocks/theme-switch/style.css`.
- Ảnh bìa bài báo và sóng điện 3 pha: `static/media/`.
