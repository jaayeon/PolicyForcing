/* Policy Forcing: the paper's method figure, revealed step by step.
   (a) the mask of chunk t is built one drop at a time, (b) the training loop runs in pipeline order,
   with advantage bars and the PPO / TD updates drawn on top of the figure.
   Layers: method_base.png (figure with animated regions blanked) + method_full.png clipped per region.
   Regions come from static/js/mdp_regions.js (tools/build_method_anim.py), in PDF points. */
(function () {
  'use strict';
  var root = document.getElementById('mdp');
  var R = window.MDP_REGIONS;
  if (!root || !R) return;
  var W = R.w, H = R.h, IMG = 'static/images/';
  var NS = 'http://www.w3.org/2000/svg';
  function S(tag, attrs, parent, text) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function on(el, v) { el.classList.toggle('on', !!v); }
  function pct(v, t) { return (100 * v / t).toFixed(3) + '%'; }

  var stage = root.querySelector('.mf-stage');
  var base = document.createElement('img');
  base.className = 'mf-base'; base.src = IMG + 'method_base.png?v=2';
  base.alt = 'Overview of the cache masking policy (a) and its training (b)';
  stage.appendChild(base);

  // one clipped copy of the full figure per region rectangle
  var layers = R.steps.map(function (st) {
    return st.rects.map(function (r) {
      var im = document.createElement('img');
      im.className = 'mf-layer'; im.src = IMG + 'method_full.png?v=2'; im.alt = '';
      im.style.clipPath = 'inset(' + pct(r[1], H) + ' ' + pct(W - r[2], W) + ' ' + pct(H - r[3], H) + ' ' + pct(r[0], W) + ')';
      stage.appendChild(im);
      return im;
    });
  });

  /* ---------------- overlays, in PDF points ---------------- */
  var svg = S('svg', { 'class': 'mf-ov', viewBox: '0 0 ' + W + ' ' + H, preserveAspectRatio: 'none', 'aria-hidden': 'true' });
  stage.appendChild(svg);
  var defs = S('defs', {}, svg);
  var mk = S('marker', { id: 'mf-arr', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto' }, defs);
  S('path', { d: 'M0 0L10 5L0 10z', fill: '#5F6368' }, mk);

  function box(g, r, color, w) {
    return S('rect', { x: r[0], y: r[1], width: r[2] - r[0], height: r[3] - r[1], rx: 6, fill: 'none', stroke: color, 'stroke-width': w || 2.5 }, g);
  }
  // (a) the final mask m_T is the m^t used for chunk t
  var glowA = S('g', { 'class': 'mf-fx mf-glow' }, svg);
  box(glowA, [141, 38, 221, 99], '#1A73E8', 3);
  box(glowA, [466, 188, 552, 236], '#1A73E8', 3);

  // (b) candidates coloured by the sign of their advantage
  var GREEN = '#34A853', RED = '#EA4335';
  var cand = S('g', { 'class': 'mf-fx' }, svg);
  box(cand, [773, 40, 833, 80], GREEN);
  box(cand, [773, 109, 833, 151], RED);
  box(cand, [769, 179, 840, 220], RED);

  // (b) Q of each candidate against the group baseline, drawn above the Advantage box
  var chart = S('g', { 'class': 'mf-fx' }, svg);
  S('rect', { x: 977, y: 16, width: 93, height: 108, rx: 7, fill: '#fff', stroke: '#DADCE0' }, chart);
  var BX = 1008, BW = 55, BASE = 0.55;
  var ROWS = [['a⁽¹⁾', 0.84, GREEN], ['a⁽²⁾', 0.30, RED], ['a⁽ᵍ⁾', 0.44, RED]];
  var bars = ROWS.map(function (row, i) {
    var y = 32 + 28 * i;
    S('text', { x: 982, y: y + 9, 'class': 'mf-lab' }, chart, row[0]);
    S('rect', { x: BX, y: y, width: BW, height: 10, rx: 3, fill: '#F1F3F4' }, chart);
    return S('rect', { x: BX, y: y, width: BW * row[1], height: 10, rx: 3, fill: row[2], 'class': 'mf-bar' }, chart);
  });
  S('line', { x1: BX + BW * BASE, y1: 26, x2: BX + BW * BASE, y2: 104, stroke: '#202124', 'stroke-width': 1, 'stroke-dasharray': '3 2' }, chart);
  S('text', { x: BX + BW * BASE, y: 118, 'text-anchor': 'middle', 'class': 'mf-lab' }, chart, 'bₖ');
  S('line', { x1: 1027, y1: 125, x2: 1027, y2: 144, stroke: '#5F6368', 'stroke-width': 1.4, 'marker-end': 'url(#mf-arr)' }, chart);

  // (b) the updates land on the policy (PPO) and the value (TD)
  var glowPV = S('g', { 'class': 'mf-fx mf-glow' }, svg);
  box(glowPV, [619, 103, 723, 156], '#C5221F', 3);
  box(glowPV, [869, 178, 971, 230], '#C5221F', 3);

  /* ---------------- timeline ---------------- */
  var N = R.steps.length;           // 16 steps: 7 in (a), 9 in (b)
  var FR = [{ upto: 0, dur: 1000 }];
  for (var i = 1; i <= 7; i++) FR.push({ upto: i, dur: 850 });
  FR.push({ upto: 7, fx: ['A'], dur: 1700 });
  for (i = 8; i <= 14; i++) FR.push({ upto: i, dur: 850 });
  FR.push({ upto: 14, fx: ['C'], dur: 2300 });
  FR.push({ upto: 15, fx: ['C'], dur: 1100 });
  FR.push({ upto: 16, fx: ['C', 'U'], dur: 2800 });
  FR.push({ upto: 16, fx: ['C'], dur: 1800 });

  function render(k) {
    var f = FR[k], fx = f.fx || [];
    layers.forEach(function (ls, j) { ls.forEach(function (im) { on(im, j < f.upto); }); });
    on(glowA, fx.indexOf('A') >= 0);
    on(cand, fx.indexOf('C') >= 0); on(chart, fx.indexOf('C') >= 0);
    bars.forEach(function (b) { on(b, fx.indexOf('C') >= 0); });
    on(glowPV, fx.indexOf('U') >= 0);
  }

  var bPlay = root.querySelector('[data-act="play"]');
  var ICON_PAUSE = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="1" width="3" height="10" fill="currentColor"/><rect x="7" y="1" width="3" height="10" fill="currentColor"/></svg>';
  var ICON_PLAY = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1l8 5-8 5z" fill="currentColor"/></svg>';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var idx = 0, playing = !reduce, visible = false, timer = null;

  function go(k) { idx = (k + FR.length) % FR.length; render(idx); }
  function schedule() {
    clearTimeout(timer);
    if (playing && visible) timer = setTimeout(function () { go(idx + 1); schedule(); }, FR[idx].dur);
  }
  function setPlaying(v) {
    playing = v;
    bPlay.innerHTML = v ? ICON_PAUSE : ICON_PLAY;
    bPlay.setAttribute('aria-label', v ? 'Pause' : 'Play');
    schedule();
  }
  bPlay.onclick = function () { setPlaying(!playing); };
  root.querySelector('[data-act="prev"]').onclick = function () { setPlaying(false); go(idx - 1); };
  root.querySelector('[data-act="next"]').onclick = function () { setPlaying(false); go(idx + 1); };

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { visible = e.isIntersecting; schedule(); });
    }, { threshold: 0.3 }).observe(root);
  } else { visible = true; }

  var q = /[?&]mdp=(\d+)/.exec(location.search);   // ?mdp=<frame> freezes one frame (screenshots)
  if (q) { playing = false; go(+q[1]); }
  else go(reduce ? FR.length - 1 : 0);
  setPlaying(playing);
})();
