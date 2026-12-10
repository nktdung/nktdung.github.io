---
title: ''
summary: ''
date: 2026-12-09
type: landing

# Trang chủ dùng các block tự viết trong layouts/_partials/hbx/blocks/
#   power-hero, marquee-band, research-grid, pub-showcase, contact-band
sections:
  # ── 1. HERO ─────────────────────────────────────────────
  - block: power-hero
    id: about
    content:
      username: me
      eyebrow: Power & Energy Systems
      # Ảnh: bỏ file .jpg/.png vào assets/media/photos/ là tự hiện trong thẻ lật
      # (xếp theo tên file, ảnh đầu hiện sẵn, mỗi lần bấm vào thẻ sẽ lật sang ảnh kế tiếp)
      card:
        badge: Researcher
        footer: 'AGC &nbsp; | &nbsp; Energy hubs &nbsp; | &nbsp; IGDT'
      buttons:
        - text: View publications
          url: "#papers"
          icon: hero/document-text
        - text: Get in touch
          url: mailto:ngktdung@sch.ac.kr
          icon: hero/envelope
        # TODO: khi có CV, chép file vào static/uploads/resume.pdf rồi mở 3 dòng dưới
        # - text: Download CV
        #   url: uploads/resume.pdf
        #   icon: hero/arrow-down-tray
    design:
      spacing:
        padding: [0, 0, 0, 0]

  # ── DẢI CHỮ CHẠY (chạy theo tốc độ cuộn trang; sửa chữ ở items) ──
  - block: marquee-band
    content:
      direction: left
      items: [Power systems, Energy hubs, AGC, IGDT, Renewables, Optimization]
    design:
      spacing:
        padding: [0, 0, 0, 0]

  # ── 2. RESEARCH ─────────────────────────────────────────
  - block: research-grid
    id: research
    content:
      number: '01 / Research'
      title: What I work on
      subtitle: Keeping power grids stable and energy systems efficient as renewable energy takes over.
      items:
        - name: Automatic Generation Control
          description: Frequency and tie-line power control for multi-area power systems with a high share of wind and solar.
          icon: hero/bolt
          topics: [AGC, Load frequency control, Multi-area systems]
        - name: Integrated Energy Hubs
          description: Coordinated scheduling of electricity, gas and heat, including LNG oxy-fuel combined cycles and power-to-gas.
          icon: hero/cpu-chip
          accent: ink
          topics: [Energy hub, P2G, Multi-energy systems]
        - name: Decisions under Uncertainty
          description: Risk-aware, multi-objective optimization with information gap decision theory for renewable and price uncertainty.
          icon: hero/chart-bar
          topics: [IGDT, Multi-objective, Robust optimization]

  # ── 3. PUBLICATIONS ─────────────────────────────────────
  - block: pub-showcase
    id: papers
    content:
      username: me
      number: '02 / Publications'
      title: Publications
      subtitle: Peer-reviewed journal articles. Full list on Google Scholar.

  - block: marquee-band
    content:
      direction: right
      items: [Frequency control, Power-to-gas, Multi-energy, Robust optimization, Renewable integration]
    design:
      spacing:
        padding: [0, 0, '2rem', 0]

  # ── 4. CONTACT ──────────────────────────────────────────
  - block: contact-band
    id: contact
    content:
      number: '03 / Contact'
      title: Let's build resilient energy systems together
      text: I'm open to research collaborations on power system control, energy hubs and renewable integration.
      buttons:
        - text: ngktdung@sch.ac.kr
          url: mailto:ngktdung@sch.ac.kr
          icon: hero/envelope
        - text: Google Scholar
          url: https://scholar.google.com/citations?user=6Jl4zgYAAAAJ
          icon: custom/scholar-logo
        - text: ORCID profile
          url: https://orcid.org/0009-0004-6146-202X
          icon: custom/orcid-logo
    design:
      spacing:
        padding: ['1rem', 0, '4rem', 0]
---
