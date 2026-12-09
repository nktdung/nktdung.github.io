---
title: ''
summary: ''
date: 2026-12-09
type: landing

sections:
  - block: resume-biography-3
    content:
      username: me
      text: ''
      button:
        text: Download CV
        url: uploads/resume.pdf   # thay file static/uploads/resume.pdf bằng CV của bạn
      headings:
        about: 'About Me'
        education: 'Education'
        interests: 'Interests'
    design:
      background:
        gradient_mesh:
          enable: true
      name:
        size: sm
      avatar:
        size: medium
        shape: circle
  - block: markdown
    content:
      title: '📚 My Research'
      subtitle: ''
      text: |-
        My research sits at the intersection of power system control and energy system optimization.
        I study how power grids can stay stable as renewable energy sources grow, through automatic
        generation control, and how integrated energy hubs combining electricity, gas and heat
        (including LNG oxy-fuel combined cycles and power-to-gas) can be scheduled optimally under uncertainty.

        Feel free to reach out if you are interested in collaborating 😃
    design:
      columns: '1'
  - block: collection
    id: papers
    content:
      title: Featured Publications
      filters:
        folders:
          - publications
        featured_only: true
    design:
      view: article-grid
      columns: 2
  - block: collection
    content:
      title: Recent Publications
      text: ''
      count: 5
      filters:
        folders:
          - publications
        exclude_featured: false
    design:
      view: citation
---
