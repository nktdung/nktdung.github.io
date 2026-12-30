# Hướng dẫn nhanh

## Sửa nội dung
- Thông tin cá nhân, học vấn, kinh nghiệm, phương pháp và công cụ, ngoại ngữ: `data/authors/me.yaml` (tìm chữ TODO)
- Email công khai (ngktdung@sch.ac.kr): mục `links:` trong `data/authors/me.yaml`, nút "Get in touch" và khung Contact trong `content/_index.md`
- Ảnh trên thẻ lật ở trang chủ: mọi file jpg / png / webp trong `assets/media/photos/` đều được dùng, xếp theo tên file (`01-...`, `02-...`). Ảnh đầu tiên hiện sẵn, mỗi lần bấm vào thẻ sẽ lật sang ảnh kế tiếp. Thêm hoặc thay ảnh nhanh nhất: mở thư mục đó trên GitHub, bấm Add file > Upload files, kéo ảnh vào rồi Commit (muốn bỏ ảnh nào thì mở ảnh đó, bấm dấu ... > Delete file). Ảnh dọc (khoảng 3:4) là đẹp nhất, web tự cắt và nén. Không dùng HEIC. `02-portrait-bw.jpg` chỉ là ảnh tạm (bản đen trắng của ảnh 01) để xem thử hiệu ứng. Ảnh vuông nhỏ dùng ở chỗ khác: `assets/media/authors/me.png`
- Link mạng xã hội (icon + tooltip): mục `links:` trong `data/authors/me.yaml` (`name`, `handle`, `about` là chữ hiện trong tooltip). Logo gốc của Google Scholar và ORCID nằm ở `assets/media/icons/custom/` (dùng bằng `icon: custom/scholar-logo`, `icon: custom/orcid-logo`). Facebook và Instagram đã gỡ, muốn hiện lại thì thêm lại link (có ví dụ trong file).
- Trang CV và file PDF: xem mục "Trang CV và file PDF" bên dưới
- Nội dung trang chủ (hero, 3 thẻ Research, Contact): `content/_index.md`. Mỗi thẻ Research có `diagram:` (`agc`, `hub` hoặc `igdt`: sơ đồ nét mảnh ở đầu thẻ, bỏ dòng này thì thẻ hiện lại icon) và có thể có `link:` (dòng liên kết nhỏ dưới mô tả, gồm `text` và `url`)
- Tên trên menu: `config/_default/params.yaml` (identity.name)
- Bài báo: mỗi bài là một thư mục trong `content/publications/` (copy một bài có sẵn rồi sửa; ảnh bìa tạp chí lấy tự động từ `static/media/journals/<tên-tạp-chí-viết-thường-nối-gạch>.jpg`, ví dụ `gas-science-and-engineering.jpg`; tạp chí mới thì thêm một ảnh bìa vào thư mục đó, chưa có ảnh thì hiện ô màu ghi tên tạp chí). Hoặc tạo file `publications.bib` ở thư mục gốc, dán BibTeX từ Google Scholar vào rồi push, workflow sẽ tự tạo trang.

## Trang CV và file PDF
- Trang `/cv/` (`content/cv.md`) tự ghép từ `data/authors/me.yaml` và các bài trong `content/publications/`. Sửa ở hai chỗ đó là trang chủ, trang CV và file PDF cùng đổi theo, không phải sửa CV riêng.
- Mục nào chưa có nội dung thì tự ẩn. Hiện đang ẩn: giải thưởng (`awards`), báo cáo hội nghị (`talks`), hoạt động học thuật như phản biện (`service`). Mẫu điền có sẵn ở cuối `me.yaml`, bỏ dấu `#` và điền là mục đó hiện ra. Thứ tự các mục: `order:` trong `content/cv.md`.
- Phương pháp và công cụ: `skills:` trong `me.yaml`. Mỗi dòng có `label`, có thể thêm `note` (ghi chú ngắn) và `used_in` (tên thư mục bài báo, ví dụ `2024-electronics-agc`: trang CV sẽ ghi mã bài J1, J2... bên cạnh và dẫn tới bài đó). Không còn thanh phần trăm hay vòng tròn điểm vì các con số đó không có căn cứ.
- Hai dòng `MATLAB / Simulink` và `Python` trong nhóm Tools, và dòng mô tả tiếng Anh trong `languages:`, là do Claude tạm điền. Tìm chữ TODO trong `me.yaml` để xác nhận hoặc sửa.
- Nút "Download PDF": GitHub in lại file PDF từ chính trang CV mỗi lần web được dựng (bước "Print the CV page to PDF" trong `.github/workflows/build.yml`, script `scripts/make-cv-pdf.sh`), nên file luôn khớp với web. Nếu bước này lỗi, web vẫn lên và dùng bản dự phòng `static/uploads/Nguyen-Khac-Tien-Dung-CV.pdf`. Bố cục in (A4) nằm ở phần `@media print` trong `assets/css/hbx/blocks/cv/style.css`.
- Trang `/experience/` cũ tự chuyển sang `/cv/` (`content/experience.md`), link cũ không bị hỏng.

## Trang bài báo: tóm tắt, thẻ trích dẫn, demo
- Thẻ trích dẫn (`citation_*`): mỗi trang bài báo tự có các thẻ mà Google Scholar và Zotero đọc (tên bài, từng tác giả, ngày, tạp chí, tập, số, trang, ISSN, DOI). Mã: `layouts/_partials/hooks/head-end/citation-meta.html`. Việc duy nhất phải điền là khối `citation:` trong file của bài: `authors` ghi họ tên đầy đủ dạng `"Họ, Tên"`, đúng như nhà xuất bản đăng ký. Bài do tính năng "Bài báo mới tự động" đề xuất đã có sẵn khối này.
- Tóm tắt: Google Scholar chỉ nhận trang nào hiện tóm tắt do tác giả viết. Thêm `abstract:` vào file của bài là trang hiện mục Abstract. Bài AGC (open access, CC BY 4.0) đã có. Bài energy hub (Elsevier, không open access) chưa có. Theo [chính sách chia sẻ của Elsevier](https://www.elsevier.com/about/policies-and-standards/sharing), tác giả được đăng bản thảo đã chấp nhận (accepted manuscript, trong đó có tóm tắt) trên trang cá nhân phi thương mại, kèm link DOI và giấy phép CC BY-NC-ND. Khi muốn, dán tóm tắt của bản đó vào `abstract:` trong `content/publications/2026-gse-energy-hub/index.md` và thêm dòng `license: "Accepted manuscript abstract, CC BY-NC-ND 4.0"`.
- `citation_pdf_url` chỉ được thêm khi file PDF nằm ngay trong thư mục của bài (`citation: pdf: ten-file.pdf`). Chỉ làm vậy với bài được phép đăng lại toàn văn (ví dụ bài open access).
- Demo AGC: trang bài AGC có khối mô phỏng `{{< agc-demo >}}` (kéo công suất mất và tỷ lệ gió, mặt trời, so sánh có AGC với chỉ có bộ điều tốc). Mô hình và tham số: `assets/js/agc-demo.js` (khối `MODEL` ở đầu file), giao diện: `layouts/_shortcodes/agc-demo.html` và `assets/css/agc-demo.css`. Đây là mô hình hai vùng rút gọn kiểu sách giáo khoa, không phải mô hình 106 nút trong bài: phần "Model and assumptions" ngay dưới demo ghi rõ số nào lấy từ bài, số nào giả định. Dòng `demo: true` trong file của bài làm hiện nút "Interactive demo" ở trang chủ.

## Ảnh xem trước khi gửi link
- Khi dán link web vào Zalo, Messenger, Slack, LinkedIn..., ảnh hiện ra là `assets/media/sharing.png` (1200x630: tên, chức danh, trường, 3 hướng nghiên cứu kèm sơ đồ).
- Ảnh này chụp từ trang ẩn `/share-card/` (`content/share-card.md`), trang đó tự lấy tên, chức danh, trường và 3 thẻ Research của trang chủ. GitHub tự chụp lại mỗi lần web được dựng (bước "Take the link preview picture" trong `.github/workflows/build.yml`, script `scripts/make-sharing-image.sh`), nên đổi các thông tin đó là ảnh đổi theo. Nếu bước này lỗi, web vẫn lên và dùng bản dự phòng `assets/media/sharing.png`.
- Các mạng xã hội lưu ảnh cũ một thời gian nên không thấy ảnh mới ngay.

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
Ghi chú: `layouts/_partials/functions/build_links.html` là bản vá lỗi của theme với Hugo 0.162, đừng xoá. Hugo tự sửa file `assets/jsconfig.json` mỗi lần chạy trên máy, không cần commit thay đổi đó.

## Giao diện (đã tuỳ biến)
- Bảng màu đen / trắng kem / cam (#121212, #FDF9EA, #FE5105): `data/themes/blackorange.yaml`. Font: gói `developer` (Space Grotesk + IBM Plex Sans + Fira Code) trong `config/_default/params.yaml`.
- File font nằm ngay trong web (`assets/dist/font/`, khai báo thêm ở `layouts/_partials/hooks/head-end/fonts.html`), web không gọi Google Fonts nữa. Lý do và cách thay font: `assets/dist/font/README.md`.
- Các block tự viết: `layouts/_partials/hbx/blocks/` (trang chủ: power-hero, research-grid, pub-showcase, contact-band; trang CV: cv; ảnh xem trước: share-card). CSS riêng: `assets/css/hbx/blocks/power/style.css` và các thư mục cùng tên block.
- Sơ đồ nét mảnh của 3 thẻ Research (lưới hai vùng, energy hub, IGDT): `layouts/_partials/power/diagrams/`, màu và nét trong `assets/css/hbx/blocks/research-diagrams/style.css`. Đây là sơ đồ minh hoạ, không phải hình kết quả.
- Khối Contact màu cam ở cuối trang chủ là một dải thấp (block contact-band). Nút thứ nhất ở đầu trang màu cam, nút thứ hai màu đen, từ nút thứ ba trở đi chỉ có viền.
- Dòng "Made with Hugo Blox" ở chân trang đã được bỏ theo lựa chọn của chủ trang (29/12/2026). File `layouts/_partials/site_footer.html` là chân trang của giao diện, chỉ thiếu khối ghi công đó. Giấy phép MIT của giao diện cho phép việc này (bản quyền của giao diện vẫn ghi trong `LICENSE.md`), dù tác giả giao diện đề nghị người dùng giữ dòng đó hoặc mua gói Premium. Muốn hiện lại: xoá file `site_footer.html` nói trên.
- Hiệu ứng lấy từ Uiverse.io (MIT, giữ credit ở đầu mỗi file CSS trong `assets/css/hbx/blocks/`):
  - Nút sáng/tối (Galahhad): `theme-switch/style.css`, HTML trong `layouts/_partials/components/headers/navbar.html`
  - Thẻ lật ảnh đại diện (ElSombrero2): `flip-card/style.css`, HTML trong block power-hero và `layouts/_partials/power/flip-face.html`
  - Icon mạng xã hội có tooltip (vinodjangid07, mRcOol7; Scholar và ORCID dùng logo gốc): `social-3d/style.css`, HTML trong `layouts/_partials/power/social-icon.html`
  - Chữ viền tô màu cho tên (satyamchaudharydev): `stroke-text/style.css`
- Hiệu ứng khi cuộn (tự viết, không dùng thư viện): CSS trong `assets/css/hbx/blocks/scroll-fx/style.css`, script trong `layouts/_partials/hooks/body-end/scroll-fx.html`. Gồm thanh tiến độ trên cùng, nội dung trượt hiện dần (thuộc tính `data-sfx` trong các block) và gạch chân mục menu đang xem. Người bật "giảm chuyển động" trên máy sẽ thấy trang đứng yên.
- Nền lưới điện động (tự viết, không dùng thư viện): script trong `layouts/_partials/hooks/body-end/grid-bg.html`, CSS trong `assets/css/hbx/blocks/grid-bg/style.css`. Mạng đường dây kiểu sơ đồ một sợi nằm sau mọi trang, có xung màu cam chạy dọc đường dây; đường dây gần con trỏ chuột sáng lên, bấm chuột thì nút gần nhất phát ra một loạt xung. Chỉnh độ dày lưới, số xung, tốc độ trong `CONFIG` ở đầu script. Xoá file script là tắt nền. Không in ra giấy, và đứng yên với người bật "giảm chuyển động".
- Ảnh bìa bài báo: `static/media/`.
