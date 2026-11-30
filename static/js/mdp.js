/* Policy Forcing: step-by-step animation of the sequential masking MDP (phase 1)
   and the counterfactual group used for training (phase 2). Inline SVG, no dependencies. */
(function () {
  'use strict';
  var root = document.getElementById('mdp');
  if (!root) return;

  var NS = 'http://www.w3.org/2000/svg';
  function S(tag, attrs, parent, text) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  // text with _{sub} and ^{sup}
  function rich(el, str) {
    while (el.firstChild) el.removeChild(el.firstChild);
    var re = /([_^])\{([^}]*)\}/g, last = 0, m;
    while ((m = re.exec(str))) {
      if (m.index > last) S('tspan', {}, el, str.slice(last, m.index));
      var sub = m[1] === '_';
      S('tspan', { dy: sub ? 4 : -6, 'font-size': '0.72em' }, el, m[2]);
      S('tspan', { dy: sub ? -4 : 6 }, el, '​');
      last = re.lastIndex;
    }
    if (last < str.length) S('tspan', {}, el, str.slice(last));
    return el;
  }
  function on(el, v) { el.classList.toggle('on', !!v); }

  var NAMES = ['sink 1', 'sink 2', 'memory 1', 'memory 2', 'recent 1', 'recent 2', 'recent 3'];
  var KIND = ['s', 's', 'm', 'm', 'r', 'r', 'r'];
  var FILL = { s: '#F6AEA9', m: 'url(#mdp-memg)', r: '#AECBFA' };
  var TAU = ['τ₁', 'τ₂', 'τ₃', 'τ₄'];

  var svg = S('svg', { viewBox: '0 0 760 330', width: '760', height: '330', role: 'img',
    'aria-label': 'Animation: the policy drops one cache entry at a time until STOP, and during training compares a group of candidate drops' });
  root.querySelector('.mdp-stage').appendChild(svg);
  var defs = S('defs', {}, svg);
  var lg = S('linearGradient', { id: 'mdp-memg', x1: 0, x2: 1 }, defs);
  S('stop', { offset: 0, 'stop-color': '#D7AEFB' }, lg);
  S('stop', { offset: 1, 'stop-color': '#FDE293' }, lg);
  var mk = S('marker', { id: 'mdp-arr', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' }, defs);
  S('path', { d: 'M0 0L10 5L0 10z', fill: '#9AA0A6' }, mk);

  /* ------------------------------------------------ phase 1: sequential masking */
  var g1 = S('g', { 'class': 'mdp-ph' }, svg);
  var X1 = [200, 246, 304, 350, 408, 454, 500], Y1 = [90, 126, 162, 198], CW = 40, CH = 30;
  var head1 = S('text', { x: 370, y: 50, 'text-anchor': 'middle', 'class': 'mdp-h' }, g1);
  [['sink', 243], ['memory', 347], ['recent', 474]].forEach(function (a) {
    S('text', { x: a[1], y: 78, 'text-anchor': 'middle', 'class': 'mdp-g' }, g1, a[0]);
  });
  S('text', { x: 120, y: 80, 'class': 'mdp-g' }, g1, 'step');
  var cells1 = {};
  Y1.forEach(function (y, d) {
    S('text', { x: 188, y: y + 20, 'text-anchor': 'end', 'class': 'mdp-t' }, g1, TAU[d] + (d === 0 ? ' (noisy)' : d === 3 ? ' (clean)' : ''));
    X1.forEach(function (x, c) {
      cells1[d + '-' + c] = S('rect', { x: x, y: y, width: CW, height: CH, rx: 5, fill: FILL[KIND[c]], 'class': 'mdp-cell' }, g1);
    });
  });
  var selLine = S('line', { x1: 598, y1: 86, x2: 598, y2: 86, 'class': 'mdp-f mdp-selline' }, g1);
  S('rect', { x: 600, y: 66, width: 124, height: 40, rx: 10, fill: '#1A73E8' }, g1);
  rich(S('text', { x: 662, y: 91, 'text-anchor': 'middle', 'class': 'mdp-pol' }, g1), 'policy π_{θ}');
  var stop1 = S('g', { 'class': 'mdp-stop' }, g1);
  S('rect', { x: 624, y: 116, width: 76, height: 24, rx: 12 }, stop1);
  S('text', { x: 662, y: 132, 'text-anchor': 'middle' }, stop1, 'STOP');
  var logs = [0, 1, 2, 3].map(function (j) { return S('text', { x: 596, y: 172 + 24 * j, 'class': 'mdp-log' }, g1); });
  var reward = S('g', { 'class': 'mdp-f' }, g1);
  S('text', { x: 40, y: 262, 'class': 'mdp-g' }, reward, 'reward of a drop');
  rich(S('text', { x: 40, y: 284, 'class': 'mdp-log' }, reward), 'r_{k} = R(m_{k+1}) − R(m_{k})');
  var gen = S('g', { 'class': 'mdp-f' }, g1);
  S('line', { x1: 370, y1: 234, x2: 370, y2: 256, stroke: '#9AA0A6', 'stroke-width': 1.5, 'marker-end': 'url(#mdp-arr)' }, gen);
  S('rect', { x: 300, y: 260, width: 140, height: 32, rx: 8, fill: '#F1F3F4', stroke: '#9AA0A6' }, gen);
  rich(S('text', { x: 370, y: 281, 'text-anchor': 'middle', 'class': 'mdp-t' }, gen), 'frozen generator G');
  S('line', { x1: 442, y1: 276, x2: 484, y2: 276, stroke: '#9AA0A6', 'stroke-width': 1.5, 'marker-end': 'url(#mdp-arr)' }, gen);
  S('rect', { x: 490, y: 262, width: 60, height: 28, rx: 6, fill: '#E8F0FE', stroke: '#1A73E8' }, gen);
  rich(S('text', { x: 520, y: 281, 'text-anchor': 'middle', 'class': 'mdp-t' }, gen), 'chunk t');

  /* ------------------------------------------------ phase 2: counterfactual group */
  var g2 = S('g', { 'class': 'mdp-ph' }, svg);
  var X2 = [40, 61, 90, 111, 140, 161, 182], Y2 = [140, 156, 172, 188];
  var PRE = '2-6';                                   // drop already in m_k
  rich(S('text', { x: 120, y: 126, 'text-anchor': 'middle', 'class': 'mdp-h2' }, g2), 'state s_{k}');
  Y2.forEach(function (y, d) {
    X2.forEach(function (x, c) {
      S('rect', { x: x, y: y, width: 18, height: 13, rx: 3, fill: FILL[KIND[c]], 'class': 'mdp-cell' + (d + '-' + c === PRE ? ' drop' : '') }, g2);
    });
  });
  rich(S('text', { x: 120, y: 222, 'text-anchor': 'middle', 'class': 'mdp-g' }, g2), 'mask m_{k}');

  var XC = [300, 313, 331, 344, 362, 375, 388], RY = [40, 92, 144, 196, 248];
  var CANDS = [{ drop: '3-6', q: 0.82 }, { drop: '0-0', q: 0.30 }, { drop: '1-2', q: 0.64 }, { drop: '0-4', q: 0.42 }, { stop: true, q: 0.50 }];
  var B = 0.52, BX = 430, BW = 200;
  var cand = S('g', { 'class': 'mdp-f' }, g2);
  S('text', { x: 350, y: 24, 'text-anchor': 'middle', 'class': 'mdp-g' }, cand, 'M sampled actions');
  var bars = [], advs = [];
  CANDS.forEach(function (cd, r) {
    var y0 = RY[r];
    S('line', { x1: 206, y1: 170, x2: 292, y2: y0 + 19, stroke: '#BDC1C6', 'stroke-width': 1.3, 'marker-end': 'url(#mdp-arr)' }, cand);
    if (cd.stop) {
      var st = S('g', { 'class': 'mdp-stop on' }, cand);
      S('rect', { x: 318, y: y0 + 8, width: 62, height: 22, rx: 11 }, st);
      S('text', { x: 349, y: y0 + 23, 'text-anchor': 'middle' }, st, 'STOP');
    } else {
      [0, 10, 20, 30].forEach(function (dy, d) {
        XC.forEach(function (x, c) {
          var key = d + '-' + c, cls = 'mdp-cell' + (key === PRE ? ' drop' : key === cd.drop ? ' new' : '');
          S('rect', { x: x, y: y0 + dy, width: 11, height: 8, rx: 2, fill: FILL[KIND[c]], 'class': cls }, cand);
        });
      });
    }
    S('rect', { x: BX, y: y0 + 12, width: BW, height: 14, rx: 4, fill: '#F1F3F4' }, g2);
    bars.push(S('rect', { x: BX, y: y0 + 12, width: BW * cd.q, height: 14, rx: 4, 'class': 'mdp-bar' }, g2));
    var a = S('g', { 'class': 'mdp-f' }, g2), pos = cd.q > B;
    S('rect', { x: 650, y: y0 + 9, width: 78, height: 20, rx: 10, fill: pos ? '#E6F4EA' : '#FCE8E6' }, a);
    S('text', { x: 689, y: y0 + 23, 'text-anchor': 'middle', 'class': 'mdp-adv', fill: pos ? '#137333' : '#C5221F' }, a, pos ? 'A > 0' : 'A < 0');
    advs.push(a);
  });
  var qlab = S('g', { 'class': 'mdp-f' }, g2);
  rich(S('text', { x: BX, y: 24, 'class': 'mdp-g' }, qlab), 'Q = r + V̄(s′)');
  var base = S('g', { 'class': 'mdp-f' }, g2);
  S('line', { x1: BX + BW * B, y1: 32, x2: BX + BW * B, y2: 292, stroke: '#202124', 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, base);
  rich(S('text', { x: BX + BW * B, y: 306, 'text-anchor': 'middle', 'class': 'mdp-g' }, base), 'baseline b_{k}');
  var foot = S('g', { 'class': 'mdp-f' }, g2);
  rich(S('text', { x: 380, y: 326, 'text-anchor': 'middle', 'class': 'mdp-log' }, foot),
    'advantages → PPO update of π_{θ}     b_{k} and λ-returns → TD update of V_{φ}');

  /* ------------------------------------------------ frames */
  var LOG = ['a_{0} = drop (τ₃, recent 3)', 'a_{1} = drop (τ₄, recent 3)', 'a_{2} = drop (τ₂, memory 1)', 'a_{3} = STOP'];
  var FR = [
    { p: 1, drops: [], head: 'mask m_{0} = full cache', log: 0, dur: 1800,
      cap: 'Start from the full KV cache. Each cell is one cached frame at one denoising step.' },
    { p: 1, drops: [], sel: '2-6', head: 'mask m_{0} = full cache', log: 0, dur: 1100,
      cap: 'The policy picks <b>one</b> entry to drop.' },
    { p: 1, drops: ['2-6'], head: 'mask m_{1}', log: 1, dur: 1700,
      cap: 'The drop is applied. Its reward is the change it causes, r<sub>k</sub> = R(m<sub>k+1</sub>) − R(m<sub>k</sub>).' },
    { p: 1, drops: ['2-6'], sel: '3-6', head: 'mask m_{1}', log: 1, dur: 1100,
      cap: 'The next choice is conditioned on the drops already made.' },
    { p: 1, drops: ['2-6', '3-6'], head: 'mask m_{2}', log: 2, dur: 1300,
      cap: 'The next choice is conditioned on the drops already made.' },
    { p: 1, drops: ['2-6', '3-6'], sel: '1-2', head: 'mask m_{2}', log: 2, dur: 1000,
      cap: 'One entry at a time, so each drop can be credited on its own.' },
    { p: 1, drops: ['2-6', '3-6', '1-2'], head: 'mask m_{3}', log: 3, dur: 1300,
      cap: 'One entry at a time, so each drop can be credited on its own.' },
    { p: 1, drops: ['2-6', '3-6', '1-2'], stop: true, head: 'final mask m^{t}', log: 4, dur: 1900,
      cap: '<b>STOP</b> ends the episode. The final mask can hide different frames at different denoising steps.' },
    { p: 1, drops: ['2-6', '3-6', '1-2'], stop: true, gen: true, head: 'final mask m^{t}', log: 4, dur: 2600,
      cap: 'The frozen generator denoises chunk t, and each step attends only to its unmasked frames.' },
    { p: 2, st: 0, dur: 1800, cap: '<b>Training.</b> At a state s<sub>k</sub>, the policy samples a group of M actions.' },
    { p: 2, st: 1, dur: 2000, cap: 'Each candidate adds one drop to m<sub>k</sub>, or STOPs. All share the <b>same cache and the same noise</b>.' },
    { p: 2, st: 2, dur: 2200, cap: 'Each drop is scored by regenerating the chunk, Q = r + V̄(s′). STOP needs no rollout.' },
    { p: 2, st: 3, dur: 2800, cap: 'Comparing with the group baseline b<sub>k</sub> gives <b>each drop its own advantage</b>.' },
    { p: 2, st: 4, dur: 2800, cap: 'Advantages update π<sub>θ</sub> with PPO, and the value V<sub>φ</sub> is trained with TD learning.' }
  ];

  var capEl = root.querySelector('.mdp-cap');
  var tabs = root.querySelectorAll('[data-phase]');
  var bPlay = root.querySelector('[data-act="play"]');
  var ICON_PAUSE = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="1" width="3" height="10" fill="currentColor"/><rect x="7" y="1" width="3" height="10" fill="currentColor"/></svg>';
  var ICON_PLAY = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1l8 5-8 5z" fill="currentColor"/></svg>';

  function render(i) {
    var f = FR[i];
    on(g1, f.p === 1); on(g2, f.p === 2);
    Array.prototype.forEach.call(tabs, function (t) { on(t, +t.dataset.phase === f.p); });
    capEl.innerHTML = f.cap;
    if (f.p === 1) {
      for (var key in cells1) {
        cells1[key].classList.toggle('drop', f.drops.indexOf(key) >= 0);
        cells1[key].classList.toggle('sel', f.sel === key);
      }
      if (f.sel) {
        var c = cells1[f.sel];
        selLine.setAttribute('x2', +c.getAttribute('x') + CW + 2);
        selLine.setAttribute('y2', +c.getAttribute('y') + CH / 2);
      }
      on(selLine, !!f.sel);
      rich(head1, f.head);
      logs.forEach(function (el, j) { if (j < f.log) rich(el, LOG[j]); else rich(el, ''); });
      on(stop1, f.stop); on(reward, f.log >= 1); on(gen, f.gen);
    } else {
      on(cand, f.st >= 1); on(qlab, f.st >= 2);
      bars.forEach(function (b, r) {
        on(b, f.st >= 2);
        b.classList.toggle('pos', f.st >= 3 && CANDS[r].q > B);
        b.classList.toggle('neg', f.st >= 3 && CANDS[r].q <= B);
      });
      on(base, f.st >= 3);
      advs.forEach(function (a) { on(a, f.st >= 3); });
      on(foot, f.st >= 4);
    }
  }

  var idx = 0, playing = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var visible = false, timer = null;
  function schedule() {
    clearTimeout(timer);
    if (playing && visible) timer = setTimeout(function () { go(idx + 1); schedule(); }, FR[idx].dur);
  }
  function go(i) { idx = (i + FR.length) % FR.length; render(idx); }
  function setPlaying(v) {
    playing = v;
    bPlay.innerHTML = v ? ICON_PAUSE : ICON_PLAY;
    bPlay.setAttribute('aria-label', v ? 'Pause' : 'Play');
    schedule();
  }
  bPlay.onclick = function () { setPlaying(!playing); };
  root.querySelector('[data-act="prev"]').onclick = function () { setPlaying(false); go(idx - 1); };
  root.querySelector('[data-act="next"]').onclick = function () { setPlaying(false); go(idx + 1); };
  Array.prototype.forEach.call(tabs, function (t) {
    t.onclick = function () {
      var p = +t.dataset.phase;
      for (var i = 0; i < FR.length; i++) if (FR[i].p === p) { go(i); break; }
      schedule();
    };
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { visible = e.isIntersecting; schedule(); });
    }, { threshold: 0.3 }).observe(root);
  } else { visible = true; }

  // the page can be opened from disk or with a frozen clock (screenshots): ?mdp=<frame> shows one frame
  var q = /[?&]mdp=(\d+)/.exec(location.search);
  if (q) { playing = false; go(+q[1]); }
  else go(0);
  setPlaying(playing);
})();
