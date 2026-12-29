---
title: "Two-Area Automatic Generation Control for Power Systems with Highly Penetrating Renewable Energy Sources"
authors:
  - L. H. Lam
  - L. K. Nam
  - me
  - N. H. Hieu
date: "2024-07-23T00:00:00Z"
publication_types: ["article-journal"]
publication:
  name: "Electronics"
  volume: 13
  issue: 15
  pages: "2907"
summary: Automatic generation control for a two-area power system with high penetration of renewable energy sources.
tags:
  - Automatic Generation Control
  - Renewable Energy Integration
featured: true
# Trang này có demo tương tác (shortcode agc-demo bên dưới): hiện nút "Interactive demo" ở trang chủ.
demo: true
hugoblox:
  ids:
    doi: 10.3390/electronics13152907
links:
  - type: pdf
    url: https://www.mdpi.com/2079-9292/13/15/2907
# Tóm tắt của bài, chép nguyên văn. Bài này là open access (CC BY 4.0) nên được phép đăng lại
# kèm nguồn. Google Scholar chỉ nhận trang nào HIỆN tóm tắt.
abstract: >-
  Currently, renewable energy sources (RESs) are gradually replacing traditional power sources that
  use fossil fuels. In some countries, such as Vietnam, RESs are developed on a massive scale and are
  concentrated in some key areas. This causes negative impacts on a power system when its transmission
  system is not deployed synchronously to release their capacity from these new renewable energy
  plants. An important challenge today is to ensure frequency stability in power systems with high
  uncertainty in RES output power. Additionally, the system requires solutions to prevent transmission
  line overloads during periods when RESs make a substantial contribution to the electricity
  generation capacity. Therefore, this paper builds an automatic generation control (AGC) system for a
  two-area power system with high penetration of RESs. This AGC system model aims to maintain system
  frequency stability amid unpredictable changes in RESs while also ensuring that tie-lines transmit
  the predetermined power levels to mitigate frequent congestion. By continuously monitoring and
  adjusting the system’s frequency, the challenges posed by the inherent variability of RESs can be
  effectively mitigated. The AGC model is simulated on DIgSILENT PowerFactory software and tested with
  a 106-bus system. The simulation results of this study show that the AGC system operates
  effectively, ensuring that the frequency returns to the rated value and maintaining the exchange
  capacity on the tie-lines after occurrences of RES power decrease events.
license: "CC BY 4.0. © 2024 by the authors, licensee MDPI."
# Thẻ trích dẫn cho Google Scholar, Zotero... (xem layouts/_partials/hooks/head-end/citation-meta.html).
# authors: họ tên đầy đủ, dạng "Họ, Tên", đúng như nhà xuất bản đã đăng ký với Crossref.
citation:
  authors:
    - "Lam, Le Hong"
    - "Nam, Le Khoa"
    - "Dung, Nguyen Khac Tien"
    - "Hieu, Nguyen Huu"
  issn: 2079-9292
  publisher: MDPI
  keywords:
    - automatic generation control
    - power generation control
    - power system stability
    - renewable energy
    - power system frequency
---

## Try it: frequency control after a loss of solar power {#demo}

The paper tests its AGC scheme on a 106-bus, two-area network in DIgSILENT PowerFactory. The demo below is much smaller: a textbook two-area model that runs in your browser. It follows the story of the paper's first scenario. Solar output in Area 1 drops, the frequency falls, governors catch it within seconds, and 45 s later AGC brings the frequency and the tie-line flow back to their set-points.

Drag the sliders to change the size of the loss and the share of wind and solar.

{{< agc-demo >}}
