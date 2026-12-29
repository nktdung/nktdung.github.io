/*
 * AGC demo: frequency of a small two-area power system after a sudden loss of power.
 *
 * Used by the `agc-demo` shortcode (layouts/_shortcodes/agc-demo.html) on the page of the
 * Electronics 2024 paper. It is a textbook two-area load frequency control model, NOT the
 * 106-bus PowerFactory model of the paper. Every parameter is listed in MODEL below and is
 * repeated, with its source, in the "Model and assumptions" box under the charts. If you
 * change a value here, change it there as well.
 *
 * No dependencies. The model part also runs in Node (see `module.exports` below), which is
 * how its numbers were checked against an independent implementation.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.AGCDemo = api;
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', api.mountAll);
    } else {
      api.mountAll();
    }
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ------------------------------------------------------------------ model */

  var F0 = 50; // Hz, nominal frequency

  var MODEL = {
    demand: [1500, 1200], // MW, demand of Area 1 and Area 2 (assumed)
    inertia: 4,           // s, inertia constant of the synchronous units (assumed)
    droop: 0.05,          // governor droop, 5 % (paper)
    lag: 1,               // s, governor and turbine as one first-order lag (paper, hydro units)
    damping: 1,           // % of load per % of frequency (assumed)
    tie: 60,              // MW/rad, synchronising coefficient of the tie-line (assumed)
    schedule: 125,        // MW, scheduled flow from Area 1 to Area 2 (paper)
    kp: 0.1,              // AGC proportional gain on the area control error (tuned for this model)
    ki: 0.12,             // 1/s, AGC integral gain (tuned for this model)
    lead: 5,              // s shown before the event
    agcDelay: 45,         // s, AGC takes over this long after the event (paper)
    after: 100,           // s shown after the event
    dt: 0.02,             // s, integration step (4th-order Runge-Kutta)
    every: 5              // keep one point out of five, so one point per 0.1 s
  };

  var DEFAULTS = { loss: 90, share: 70 }; // MW lost in Area 1, % of wind and solar (paper, scenario 1)
  var BAND = 0.01; // Hz, "back at 50 Hz" means within this band for the rest of the run

  /**
   * Simulate one event.
   * @param {number} loss   MW of generation lost in Area 1 at t = 0
   * @param {number} share  share of wind and solar, 0..1 (they give no inertia and no governor response)
   * @param {boolean} useAgc  false = governors only
   * @returns {{t:Float64Array,f:Float64Array,f1:Float64Array,f2:Float64Array,tie:Float64Array,pm1:Float64Array,pm2:Float64Array}}
   */
  function simulate(loss, share, useAgc, model) {
    var m = model || MODEL;
    share = Math.min(Math.max(share, 0), 0.95);

    var s1 = (1 - share) * m.demand[0];      // MW of synchronous units in Area 1
    var s2 = (1 - share) * m.demand[1];
    var M1 = 2 * m.inertia * s1 / F0;        // MW s / Hz
    var M2 = 2 * m.inertia * s2 / F0;
    var G1 = s1 / (m.droop * F0);            // governor gain 1/R, MW / Hz
    var G2 = s2 / (m.droop * F0);
    var D1 = m.damping * m.demand[0] / F0;   // load damping, MW / Hz
    var D2 = m.damping * m.demand[1] / F0;
    var B1 = G1 + D1;                        // frequency bias = the area's own response
    var B2 = G2 + D2;
    var Ks = 2 * Math.PI * m.tie;            // MW / (Hz s)
    var T = m.lag, kp = m.kp, ki = m.ki, dt = m.dt;

    var n = Math.round((m.lead + m.after) / dt);
    var kEvent = Math.round(m.lead / dt);
    var kAgc = Math.round((m.lead + m.agcDelay) / dt);
    var nOut = Math.floor(n / m.every) + 1;

    var out = {
      t: new Float64Array(nOut), f: new Float64Array(nOut),
      f1: new Float64Array(nOut), f2: new Float64Array(nOut),
      tie: new Float64Array(nOut), pm1: new Float64Array(nOut), pm2: new Float64Array(nOut)
    };

    // state: [df1, df2, pm1, pm2, ptie, i1, i2]
    var x = [0, 0, 0, 0, 0, 0, 0];
    var a = [0, 0, 0, 0, 0, 0, 0], b = a.slice(), c = a.slice(), d = a.slice(), y = a.slice();

    function deriv(s, dP, agc, r) {
      var ace1 = s[4] + B1 * s[0];
      var ace2 = -s[4] + B2 * s[1];
      var pc1 = -ki * s[5];
      var pc2 = -ki * s[6];
      if (agc) { pc1 -= kp * ace1; pc2 -= kp * ace2; }
      r[0] = (s[2] - dP - s[4] - D1 * s[0]) / M1;
      r[1] = (s[3] + s[4] - D2 * s[1]) / M2;
      r[2] = (-s[2] + pc1 - G1 * s[0]) / T;
      r[3] = (-s[3] + pc2 - G2 * s[1]) / T;
      r[4] = Ks * (s[0] - s[1]);
      r[5] = agc ? ace1 : 0;
      r[6] = agc ? ace2 : 0;
    }

    var j, k, o = 0;
    for (k = 0; k <= n; k++) {
      if (k % m.every === 0) {
        out.t[o] = k * dt - m.lead;
        out.f1[o] = F0 + x[0];
        out.f2[o] = F0 + x[1];
        out.f[o] = F0 + (M1 * x[0] + M2 * x[1]) / (M1 + M2); // inertia-weighted average
        out.tie[o] = m.schedule + x[4];
        out.pm1[o] = x[2];
        out.pm2[o] = x[3];
        o++;
      }
      var dP = k >= kEvent ? loss : 0;
      var agc = !!useAgc && k >= kAgc;
      deriv(x, dP, agc, a);
      for (j = 0; j < 7; j++) y[j] = x[j] + 0.5 * dt * a[j];
      deriv(y, dP, agc, b);
      for (j = 0; j < 7; j++) y[j] = x[j] + 0.5 * dt * b[j];
      deriv(y, dP, agc, c);
      for (j = 0; j < 7; j++) y[j] = x[j] + dt * c[j];
      deriv(y, dP, agc, d);
      for (j = 0; j < 7; j++) x[j] += dt / 6 * (a[j] + 2 * b[j] + 2 * c[j] + d[j]);
    }
    return out;
  }

  /** The handful of numbers the page quotes, taken from two runs of `simulate`. */
  function describe(withAgc, govOnly, model) {
    var m = model || MODEL;
    var t = withAgc.t, f = withAgc.f, i, iMin = 0;
    for (i = 1; i < f.length; i++) if (f[i] < f[iMin]) iMin = i;

    var iAgc = indexAt(t, m.agcDelay);          // last point before AGC acts
    var restored = null;                         // s after AGC starts
    var last = f.length - 1;
    if (Math.abs(f[last] - F0) <= BAND) {
      var jOut = -1;
      for (i = last; i >= 0; i--) { if (Math.abs(f[i] - F0) > BAND) { jOut = i; break; } }
      restored = jOut < 0 ? 0 : Math.max(0, t[Math.min(jOut + 1, last)] - m.agcDelay);
    }
    return {
      nadir: f[iMin],
      nadirTime: t[iMin],
      held: govOnly.f[govOnly.f.length - 1],     // where governors alone leave the frequency
      support: m.schedule - govOnly.tie[govOnly.tie.length - 1], // MW that Area 2 keeps sending
      tieAtAgc: withAgc.tie[iAgc],
      restored: restored,
      endFrequency: f[last],
      endTie: withAgc.tie[last],
      area1: withAgc.pm1[last],                  // extra generation at the end, with AGC
      area2: withAgc.pm2[last]
    };
  }

  function indexAt(t, value) {
    var lo = 0, hi = t.length - 1;
    while (lo < hi) {
      var mid = (lo + hi) >> 1;
      if (t[mid] < value) lo = mid + 1; else hi = mid;
    }
    if (lo > 0 && Math.abs(t[lo - 1] - value) <= Math.abs(t[lo] - value)) lo--;
    return lo;
  }

  /* ---------------------------------------------------------------- display */

  var SVG = 'http://www.w3.org/2000/svg';
  var X_DOMAIN = [-MODEL.lead, MODEL.after];
  var X_TICKS = [0, 15, 30, 45, 60, 75, 90];

  // Fixed axes on purpose: when a slider moves, the curve moves, not the scale.
  // They hold the worst case the sliders allow (120 MW lost at 80 % wind and solar: 49.26 Hz, 39 MW).
  var CHARTS = {
    freq: {
      key: 'f', unit: 'Hz', height: 218, top: 24,
      domain: [49.2, 50.07], ticks: [49.2, 49.4, 49.6, 49.8, 50],
      format: function (v) { return v.toFixed(2); },
      tick: function (v) { return v.toFixed(1); },
      markers: true
    },
    tie: {
      key: 'tie', unit: 'MW', height: 178, top: 12,
      domain: [0, 150], ticks: [0, 50, 100, 150],
      format: function (v) { return String(Math.round(v)); },
      tick: function (v) { return String(v); },
      reference: { value: MODEL.schedule, label: 'schedule ' + MODEL.schedule + ' MW' }
    }
  };
  var MARGIN = { left: 44, right: 12, bottom: 24 };

  function el(name, attrs, parent) {
    var node = document.createElementNS(SVG, name);
    for (var key in attrs) if (Object.prototype.hasOwnProperty.call(attrs, key)) node.setAttribute(key, attrs[key]);
    if (parent) parent.appendChild(node);
    return node;
  }

  function text(parent, x, y, cls, value, anchor) {
    var node = el('text', { x: x, y: y, class: cls }, parent);
    if (anchor) node.setAttribute('text-anchor', anchor);
    node.textContent = value;
    return node;
  }

  function round1(v) { return Math.round(v * 10) / 10; }

  function Chart(host, spec, id) {
    this.host = host;
    this.spec = spec;
    this.id = id;
    this.width = 0;
  }

  Chart.prototype.x = function (t) {
    var w = this.width - MARGIN.left - MARGIN.right;
    return MARGIN.left + (t - X_DOMAIN[0]) / (X_DOMAIN[1] - X_DOMAIN[0]) * w;
  };

  Chart.prototype.y = function (v) {
    var s = this.spec, h = s.height - s.top - MARGIN.bottom;
    return s.top + (s.domain[1] - v) / (s.domain[1] - s.domain[0]) * h;
  };

  Chart.prototype.build = function (width, lossLabel) {
    var s = this.spec, i, yy, xx;
    this.width = width;
    while (this.host.firstChild) this.host.removeChild(this.host.firstChild);

    var svg = el('svg', {
      class: 'agc-svg', width: width, height: s.height,
      viewBox: '0 0 ' + width + ' ' + s.height, 'aria-hidden': 'true', focusable: 'false'
    }, this.host);
    this.svg = svg;

    var x0 = this.x(X_DOMAIN[0]), x1 = this.x(X_DOMAIN[1]);
    var yTop = s.top, yBottom = s.height - MARGIN.bottom;

    var clip = el('clipPath', { id: this.id + '-clip' }, el('defs', {}, svg));
    this.clipRect = el('rect', { x: x0 - 2, y: 0, width: x1 - x0 + 4, height: s.height }, clip);

    for (i = 0; i < s.ticks.length; i++) {
      yy = round1(this.y(s.ticks[i])) ;
      el('line', { x1: x0, x2: x1, y1: yy, y2: yy, class: 'agc-grid' }, svg);
      text(svg, x0 - 8, yy + 4, 'agc-tick', s.tick(s.ticks[i]), 'end');
    }
    el('line', { x1: x0, x2: x1, y1: yBottom, y2: yBottom, class: 'agc-axis' }, svg);
    for (i = 0; i < X_TICKS.length; i++) {
      xx = round1(this.x(X_TICKS[i]));
      el('line', { x1: xx, x2: xx, y1: yBottom, y2: yBottom + 4, class: 'agc-axis' }, svg);
      text(svg, xx, yBottom + 17, 'agc-tick', String(X_TICKS[i]), 'middle');
    }

    // the two moments of the story: the loss at t = 0 and the start of AGC
    var marks = [[0, lossLabel], [MODEL.agcDelay, 'AGC starts']];
    this.lossLabel = null;
    for (i = 0; i < marks.length; i++) {
      xx = round1(this.x(marks[i][0]));
      el('line', { x1: xx, x2: xx, y1: yTop - (s.markers ? 6 : 0), y2: yBottom, class: 'agc-mark' }, svg);
      if (s.markers) {
        var label = text(svg, xx + 5, yTop - 10, 'agc-note', marks[i][1]);
        if (i === 0) this.lossLabel = label;
      }
    }

    if (s.reference) {
      yy = round1(this.y(s.reference.value));
      el('line', { x1: x0, x2: x1, y1: yy, y2: yy, class: 'agc-ref' }, svg);
      text(svg, x1, yy - 6, 'agc-note', s.reference.label, 'end');
    }

    var plot = el('g', { 'clip-path': 'url(#' + this.id + '-clip)' }, svg);
    this.pathGov = el('path', { class: 'agc-line agc-line--gov' }, plot);
    this.pathAgc = el('path', { class: 'agc-line agc-line--agc' }, plot);

    this.cross = el('line', { y1: yTop, y2: yBottom, class: 'agc-cross', visibility: 'hidden' }, svg);
    this.dotGov = el('circle', { r: 4, class: 'agc-dot agc-dot--gov', visibility: 'hidden' }, svg);
    this.dotAgc = el('circle', { r: 4, class: 'agc-dot agc-dot--agc', visibility: 'hidden' }, svg);
  };

  Chart.prototype.path = function (run) {
    var s = this.spec, t = run.t, v = run[s.key], parts = new Array(t.length), i;
    var lo = s.domain[0] - (s.domain[1] - s.domain[0]) * 0.2;
    for (i = 0; i < t.length; i++) {
      parts[i] = (i ? 'L' : 'M') + round1(this.x(t[i])) + ' ' + round1(this.y(Math.max(v[i], lo)));
    }
    return parts.join('');
  };

  Chart.prototype.draw = function (runs) {
    this.pathGov.setAttribute('d', this.path(runs.gov));
    this.pathAgc.setAttribute('d', this.path(runs.agc));
  };

  Chart.prototype.reveal = function (fraction) {
    var x0 = this.x(X_DOMAIN[0]), x1 = this.x(X_DOMAIN[1]);
    this.clipRect.setAttribute('width', Math.max(0, (x1 - x0 + 4) * fraction));
  };

  Chart.prototype.point = function (runs, index) {
    var s = this.spec, xx;
    if (index < 0) {
      this.cross.setAttribute('visibility', 'hidden');
      this.dotGov.setAttribute('visibility', 'hidden');
      this.dotAgc.setAttribute('visibility', 'hidden');
      return;
    }
    xx = round1(this.x(runs.agc.t[index]));
    this.cross.setAttribute('x1', xx);
    this.cross.setAttribute('x2', xx);
    this.cross.setAttribute('visibility', 'visible');
    this.dotGov.setAttribute('cx', xx);
    this.dotGov.setAttribute('cy', round1(this.y(runs.gov[s.key][index])));
    this.dotGov.setAttribute('visibility', 'visible');
    this.dotAgc.setAttribute('cx', xx);
    this.dotAgc.setAttribute('cy', round1(this.y(runs.agc[s.key][index])));
    this.dotAgc.setAttribute('visibility', 'visible');
  };

  /* ------------------------------------------------------------------ texts */

  function hz(v) { return v.toFixed(2) + ' Hz'; }
  function mw(v) { return Math.round(v) + ' MW'; }
  function seconds(v) { return (v < 10 ? v.toFixed(1) : String(Math.round(v))) + ' s'; }

  function sentence(state, d) {
    if (state.loss === 0) {
      return 'Nothing is lost, so the frequency stays at 50 Hz and the tie-line keeps its ' +
        MODEL.schedule + ' MW schedule. Move the first slider to disturb the grid.';
    }
    var s = 'With ' + state.share + ' % wind and solar, losing ' + state.loss + ' MW in Area 1 pulls the frequency down to ' +
      hz(d.nadir) + ' within ' + seconds(d.nadirTime) + '. ';
    s += 'The governors of both areas stop the fall and hold ' + hz(d.held) + ', with Area 2 sending ' +
      mw(d.support) + ' of support over the tie-line. ';
    if (d.restored === null) {
      s += 'AGC then raises generation in Area 1, but the frequency is not yet back within ' + BAND + ' Hz of 50 Hz at the end of the window.';
    } else if (d.restored === 0) {
      s += 'That is already within ' + BAND + ' Hz of 50 Hz. AGC then removes the rest and puts the tie-line back on its ' + MODEL.schedule + ' MW schedule.';
    } else {
      s += 'AGC then raises generation in Area 1 alone: ' + seconds(d.restored) + ' after it starts, the frequency is back at 50 Hz, and the tie-line returns to its ' +
        MODEL.schedule + ' MW schedule.';
    }
    return s;
  }

  function timeLabel(t) {
    var a = Math.abs(t);
    var value = (a < 10 && a % 1 !== 0 ? a.toFixed(1) : String(Math.round(a))) + ' s';
    if (Math.abs(t) < 0.05) return 'The moment of the loss';
    return t < 0 ? value + ' before the loss' : value + ' after the loss';
  }

  /* ------------------------------------------------------------------ mount */

  function mount(rootEl) {
    if (rootEl.getAttribute('data-agc') === 'ready') return;
    rootEl.setAttribute('data-agc', 'ready');

    function q(sel) { return rootEl.querySelector(sel); }
    var ui = {
      loss: q('[data-agc-input="loss"]'), share: q('[data-agc-input="share"]'),
      lossOut: q('[data-agc-out="loss"]'), shareOut: q('[data-agc-out="share"]'),
      replay: q('[data-agc-replay]'), reset: q('[data-agc-reset]'),
      charts: q('[data-agc-charts]'), tip: q('[data-agc-tip]'),
      summary: q('[data-agc-summary]'), live: q('[data-agc-live]'),
      table: q('[data-agc-table]')
    };
    var stat = {};
    Array.prototype.forEach.call(rootEl.querySelectorAll('[data-agc-stat]'), function (node) {
      stat[node.getAttribute('data-agc-stat')] = node;
    });

    var uid = 'agc' + Math.random().toString(36).slice(2, 8);
    var charts = [
      new Chart(q('[data-agc-plot="freq"]'), CHARTS.freq, uid + 'f'),
      new Chart(q('[data-agc-plot="tie"]'), CHARTS.tie, uid + 't')
    ];
    var reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var state = { loss: Number(ui.loss.value), share: Number(ui.share.value) };
    var runs = null, info = null, cursor = -1, frame = 0, played = false, liveTimer = 0;

    function compute() {
      runs = {
        agc: simulate(state.loss, state.share / 100, true),
        gov: simulate(state.loss, state.share / 100, false)
      };
      info = describe(runs.agc, runs.gov);
    }

    function lossLabel() { return state.loss + ' MW lost'; }

    function layout() {
      var width = Math.floor(ui.charts.clientWidth);
      if (!width) return;
      charts.forEach(function (chart) {
        chart.build(width, lossLabel());
        chart.draw(runs);
        chart.point(runs, cursor);
      });
    }

    function renderTexts() {
      ui.lossOut.textContent = state.loss + ' MW';
      ui.shareOut.textContent = state.share + ' %';
      ui.loss.setAttribute('aria-valuetext', state.loss + ' megawatts');
      ui.share.setAttribute('aria-valuetext', state.share + ' percent');

      stat.nadir.textContent = hz(info.nadir);
      stat.nadirNote.textContent = state.loss === 0 ? 'lowest frequency' : 'lowest frequency, ' + seconds(info.nadirTime) + ' after the loss';
      stat.held.textContent = hz(info.held);
      stat.restored.textContent = state.loss === 0 || info.restored === 0 ? '0 s' : (info.restored === null ? 'over ' + (MODEL.after - MODEL.agcDelay) + ' s' : seconds(info.restored));
      ui.summary.textContent = sentence(state, info);
      if (charts[0].lossLabel) charts[0].lossLabel.textContent = lossLabel();

      var body = ui.table, i, t = runs.agc.t, row, cells, c;
      while (body.firstChild) body.removeChild(body.firstChild);
      for (i = 0; i < t.length; i += 50) {
        row = document.createElement('tr');
        cells = [String(Math.round(t[i])).replace('-', '\u2212'), runs.agc.f[i].toFixed(2), runs.gov.f[i].toFixed(2),
          String(Math.round(runs.agc.tie[i])), String(Math.round(runs.gov.tie[i]))];
        for (c = 0; c < cells.length; c++) {
          var cell = document.createElement(c ? 'td' : 'th');
          if (!c) cell.setAttribute('scope', 'row');
          cell.textContent = cells[c];
          row.appendChild(cell);
        }
        body.appendChild(row);
      }
    }

    function announce() {
      clearTimeout(liveTimer);
      liveTimer = setTimeout(function () { ui.live.textContent = ui.summary.textContent; }, 600);
    }

    function update() {
      compute();
      charts.forEach(function (chart) { chart.draw(runs); chart.point(runs, cursor); });
      renderTexts();
      if (cursor >= 0) showTip(cursor);
    }

    /* the sweep: the trace is drawn from left to right, like a recorder */
    function stopSweep() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      charts.forEach(function (chart) { chart.reveal(1); });
      rootEl.classList.remove('agc--playing');
    }

    function sweep() {
      stopSweep();
      if (reduce) return;
      var start = 0, duration = 5200;
      rootEl.classList.add('agc--playing');
      charts.forEach(function (chart) { chart.reveal(0); });
      frame = requestAnimationFrame(function step(now) {
        if (!start) start = now;
        var p = Math.min(1, (now - start) / duration);
        charts.forEach(function (chart) { chart.reveal(p); });
        if (p < 1) { frame = requestAnimationFrame(step); } else { stopSweep(); }
      });
    }

    /* hover, touch and keyboard read-out */
    function showTip(index, pointerX, pointerY) {
      cursor = index;
      charts.forEach(function (chart) { chart.point(runs, index); });
      var tip = ui.tip, t = runs.agc.t[index];
      tip.querySelector('[data-agc-cell="time"]').textContent = timeLabel(t);
      tip.querySelector('[data-agc-cell="f-agc"]').textContent = hz(runs.agc.f[index]);
      tip.querySelector('[data-agc-cell="f-gov"]').textContent = hz(runs.gov.f[index]);
      tip.querySelector('[data-agc-cell="tie-agc"]').textContent = mw(runs.agc.tie[index]);
      tip.querySelector('[data-agc-cell="tie-gov"]').textContent = mw(runs.gov.tie[index]);
      tip.hidden = false;

      var box = ui.charts.getBoundingClientRect();
      var x = charts[0].x(t);
      var w = tip.offsetWidth, h = tip.offsetHeight;
      var right = x + 14 + w <= box.width - 4;
      var left, top;
      if (right || x - 14 - w >= 4) {
        // beside the line that marks the time, never on top of it
        var y = pointerY === undefined ? 44 : pointerY - box.top;
        left = right ? x + 14 : x - 14 - w;
        top = Math.min(Math.max(y - h - 12, 4), box.height - h - 4);
      } else {
        // narrow screens: parked above the first chart, so that it never covers the lines
        left = Math.min(Math.max(x - w / 2, 0), box.width - w);
        top = charts[0].host.offsetTop - h - 4;
      }
      tip.style.left = Math.round(left) + 'px';
      tip.style.top = Math.round(top) + 'px';
    }

    function hideTip() {
      cursor = -1;
      ui.tip.hidden = true;
      charts.forEach(function (chart) { chart.point(runs, -1); });
    }

    function indexFromPointer(event) {
      var box = ui.charts.getBoundingClientRect();
      var chart = charts[0];
      var w = chart.width - MARGIN.left - MARGIN.right;
      var t = X_DOMAIN[0] + (event.clientX - box.left - MARGIN.left) / w * (X_DOMAIN[1] - X_DOMAIN[0]);
      t = Math.min(Math.max(t, X_DOMAIN[0]), X_DOMAIN[1]);
      return indexAt(runs.agc.t, t);
    }

    ui.charts.addEventListener('pointermove', function (event) {
      if (frame) return;
      showTip(indexFromPointer(event), event.clientX, event.clientY);
    });
    ui.charts.addEventListener('pointerdown', function (event) {
      if (frame) stopSweep();
      showTip(indexFromPointer(event), event.clientX, event.clientY);
    });
    ui.charts.addEventListener('pointerleave', function (event) {
      if (event.pointerType === 'mouse') hideTip();
    });
    document.addEventListener('pointerdown', function (event) {
      if (cursor >= 0 && !ui.charts.contains(event.target)) hideTip();
    });
    ui.charts.addEventListener('keydown', function (event) {
      var step = event.shiftKey ? 100 : 10, last = runs.agc.t.length - 1, next = cursor;
      if (event.key === 'ArrowRight') next = cursor < 0 ? indexAt(runs.agc.t, 0) : Math.min(last, cursor + step);
      else if (event.key === 'ArrowLeft') next = cursor < 0 ? indexAt(runs.agc.t, 0) : Math.max(0, cursor - step);
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = last;
      else if (event.key === 'Escape') { hideTip(); return; }
      else return;
      event.preventDefault();
      if (frame) stopSweep();
      showTip(next);
    });
    ui.charts.addEventListener('blur', hideTip);

    function onInput() {
      state.loss = Number(ui.loss.value);
      state.share = Number(ui.share.value);
      if (frame) stopSweep();
      update();
      announce();
    }
    ui.loss.addEventListener('input', onInput);
    ui.share.addEventListener('input', onInput);
    ui.replay.addEventListener('click', function () { hideTip(); sweep(); });
    ui.reset.addEventListener('click', function () {
      ui.loss.value = DEFAULTS.loss;
      ui.share.value = DEFAULTS.share;
      onInput();
    });
    if (reduce) ui.replay.hidden = true;

    compute();
    renderTexts();
    layout();

    if (typeof ResizeObserver === 'function') {
      var lastWidth = ui.charts.clientWidth;
      new ResizeObserver(function () {
        var width = ui.charts.clientWidth;
        if (width === lastWidth) return;
        lastWidth = width;
        hideTip();
        layout();
      }).observe(ui.charts);
    } else {
      window.addEventListener('resize', layout);
    }

    // play the trace once, the first time the charts are really on screen
    if (!reduce && typeof IntersectionObserver === 'function') {
      var seen = new IntersectionObserver(function (entries) {
        if (played || !entries[0].isIntersecting) return;
        played = true;
        seen.disconnect();
        sweep();
      }, { threshold: 0.45 });
      seen.observe(ui.charts);
    }
  }

  function mountAll() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-agc]'), mount);
  }

  return { MODEL: MODEL, DEFAULTS: DEFAULTS, simulate: simulate, describe: describe, mount: mount, mountAll: mountAll };
});
