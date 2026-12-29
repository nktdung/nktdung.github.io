# Hướng dẫn nhanh

## Sửa nội dung
- Thông tin cá nhân, học vấn, kinh nghiệm, kỹ năng: `data/authors/me.yaml` (tìm chữ TODO)
- Email công khai (ngktdung@sch.ac.kr): mục `links:` trong `data/authors/me.yaml`, nút "Get in touch" và khung Contact trong `content/_index.md`
- Ảnh trên thẻ lật ở trang chủ: mọi file jpg / png / webp trong `assets/media/photos/` đều được dùng, xếp theo tên file (`01-...`, `02-...`). Ảnh đầu tiên hiện sẵn, mỗi lần bấm vào thẻ sẽ lật sang ảnh kế tiếp. Thêm hoặc thay ảnh nhanh nhất: mở thư mục đó trên GitHub, bấm Add file > Upload files, kéo ảnh vào rồi Commit (muốn bỏ ảnh nào thì mở ảnh đó, bấm dấu ... > Delete file). Ảnh dọc (khoảng 3:4) là đẹp nhất, web tự cắt và nén. Không dùng HEIC. `02-portrait-bw.jpg` chỉ là ảnh tạm (bản đen trắng của ảnh 01) để xem thử hiệu ứng. Ảnh vuông nhỏ dùng ở chỗ khác: `assets/media/authors/me.png`
- Link mạng xã hội (icon + tooltip): mục `links:` trong `data/authors/me.yaml` (`name`, `handle`, `about` là chữ hiện trong tooltip). Logo gốc của Google Scholar và ORCID nằm ở `assets/media/icons/custom/` (dùng bằng `icon: custom/scholar-logo`, `icon: custom/orcid-logo`). Facebook và Instagram đã gỡ, muốn hiện lại thì thêm lại link (có ví dụ trong file).
- CV: chép file vào `static/uploads/resume.pdf` rồi mở nút "Download CV" trong `content/_index.md`
- Nội dung trang chủ (hero, 3 thẻ Research, Contact): `content/_index.md`
- Tên trên menu: `config/_default/params.yaml` (identity.name)
- Bài báo: mỗi bài là một thư mục trong `content/publications/` (copy một bài có sẵn rồi sửa; ảnh bìa tạp chí lấy tự động từ `static/media/journals/<tên-tạp-chí-viết-thường-nối-gạch>.jpg`, ví dụ `gas-science-and-engineering.jpg`; tạp chí mới thì thêm một ảnh bìa vào thư mục đó, chưa có ảnh thì hiện ô màu ghi tên tạp chí). Hoặc tạo file `publications.bib` ở thư mục gốc, dán BibTeX từ Google Scholar vào rồi push, workflow sẽ tự tạo trang.

## Bài báo mới tự động
- Mỗi sáng khoảng 7 giờ (giờ Hàn Quốc), GitHub tìm bài mới theo mã ORCID trong `data/authors/me.yaml`: các bài trên hồ sơ ORCID, cộng với các bài mà nhà xuất bản đã khai ORCID của bạn cho Crossref. Google Scholar không cho truy cập tự động nên không dùng được.
- Có bài mới thì GitHub gửi thông báo, trong đó có sẵn tên bài, tác giả, nơi đăng và nút để đăng, sửa hoặc bỏ qua. Web không đổi gì cho tới khi bạn đồng ý. Bài đã bỏ qua sẽ không được đề xuất lại.
- Để bài được tìm thấy: khai ORCID khi nộp bài. Nếu bài đã đăng mà vài ngày chưa thấy, thêm bài vào hồ sơ ORCID (mục Works > Add > Add work with a DOI) và để ở chế độ công khai (Everyone).
- Muốn kiểm tra ngay: tab Actions > Check for new publications > Run workflow.
- Mặc định bài mới được báo bằng một issue, bấm link trong đó để tạo pull request rồi Merge. Muốn bớt một bước (GitHub mở sẵn pull request) thì tick "Allow GitHub Actions to create and approve pull requests" trong Settings > Actions > General. Khi đó workflow Upgrade HugoBlox cũng sẽ mở pull request nâng cấp giao diện mỗi tuần, cái đó đừng Merge khi chưa xem thử vì có thể làm hỏng các phần tự viết.
- Nếu repo không có thay đổi nào trong 60 ngày, GitHub sẽ gửi email rồi tạm dừng việc kiểm tra này. Bật lại: tab Actions > Check for new publications > Enable workflow.
- Mã nguồn: `scripts/sync_publications.py`, lịch chạy: `.github/workflows/sync-publications.yml`. Xem thử mà không đăng gì: `python3 scripts/sync_publications.py --dry-run`.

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
- Các block tự viết cho trang chủ: `layouts/_partials/hbx/blocks/` (power-hero, research-grid, pub-showcase, contact-band). CSS riêng: `assets/css/hbx/blocks/power/style.css`.
- Hiệu ứng lấy từ Uiverse.io (MIT, giữ credit ở đầu mỗi file CSS trong `assets/css/hbx/blocks/`):
  - Nút sáng/tối (Galahhad): `theme-switch/style.css`, HTML trong `layouts/_partials/components/headers/navbar.html`
  - Thẻ lật ảnh đại diện (ElSombrero2): `flip-card/style.css`, HTML trong block power-hero và `layouts/_partials/power/flip-face.html`
  - Icon mạng xã hội có tooltip (vinodjangid07, mRcOol7; Scholar và ORCID dùng logo gốc): `social-3d/style.css`, HTML trong `layouts/_partials/power/social-icon.html`
  - Chữ viền tô màu cho tên (satyamchaudharydev): `stroke-text/style.css`
- Hiệu ứng khi cuộn (tự viết, không dùng thư viện): CSS trong `assets/css/hbx/blocks/scroll-fx/style.css`, script trong `layouts/_partials/hooks/body-end/scroll-fx.html`. Gồm thanh tiến độ trên cùng, nội dung trượt hiện dần (thuộc tính `data-sfx` trong các block) và gạch chân mục menu đang xem. Người bật "giảm chuyển động" trên máy sẽ thấy trang đứng yên.
- Ảnh bìa bài báo: `static/media/`.
