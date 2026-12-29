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
---

## Try it: frequency control after a loss of solar power {#demo}

The paper tests its AGC scheme on a 106-bus, two-area network in DIgSILENT PowerFactory. The demo below is much smaller: a textbook two-area model that runs in your browser. It follows the story of the paper's first scenario. Solar output in Area 1 drops, the frequency falls, governors catch it within seconds, and 45 s later AGC brings the frequency and the tie-line flow back to their set-points.

Drag the sliders to change the size of the loss and the share of wind and solar.

{{< agc-demo >}}
