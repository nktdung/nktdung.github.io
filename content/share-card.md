---
title: 'Sharing image'
summary: 'The picture shown when a link to this site is pasted in a chat or on a social network.'
type: landing

# Trang ẩn: chỉ dùng để chụp ảnh xem trước khi gửi link (assets/media/sharing.png).
# Không nằm trong menu, sơ đồ trang hay kết quả tìm kiếm.
# Tên, chức danh, trường lấy từ data/authors/me.yaml; 3 hướng nghiên cứu lấy từ trang chủ.
# Đổi các thông tin đó xong thì chạy lại scripts/make-sharing-image.sh (xem HUONG-DAN.md).
private: true
build:
  list: never
sitemap:
  disable: true

sections:
  - block: share-card
    content:
      username: me
      eyebrow: Power & Energy Systems
---
