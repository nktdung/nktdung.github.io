---
title: 'Curriculum Vitae'
summary: 'Education, research experience, publications, methods and tools.'
date: 2026-12-29
type: landing

# Trang CV. Nội dung lấy từ data/authors/me.yaml và các bài trong content/publications/,
# nên sửa ở hai chỗ đó là cả trang web lẫn file PDF cùng đổi theo.
sections:
  - block: cv
    content:
      username: me
      # File PDF của nút "Download PDF" (nằm trong static/). GitHub tự in lại file này
      # từ chính trang CV mỗi lần web được dựng, không cần làm bằng tay.
      pdf: uploads/Nguyen-Khac-Tien-Dung-CV.pdf
      # Thứ tự các mục. Xoá một dòng để ẩn mục đó.
      # Mục nào chưa có nội dung (ví dụ talks, awards, service) sẽ tự ẩn.
      order:
        - interests
        - education
        - experience
        - publications
        - talks
        - awards
        - service
        - skills
        - languages
    design:
      spacing:
        padding: ['2.5rem', 0, '1rem', 0]
---
