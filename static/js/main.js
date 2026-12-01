/* Policy Forcing project page: comparison players, story-rail scroll spy, BibTeX copy. */
(function () {
  'use strict';
  var SAMPLES = window.SAMPLES || [];
  var V = 'static/videos/';
  var SPEED = 2; // videos are encoded at 2x; playbackRate 0.5 gives real time

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }

  /* ---------------- comparison player ---------------- */
  function buildPlayer(root) {
    var groups = root.getAttribute('data-groups').split(',');
    var items = SAMPLES.filter(function (s) { return groups.indexOf(s.group) >= 0; });
    if (!items.length) { root.textContent = 'Videos not found. Run tools/build_assets.py.'; return; }

    root.appendChild(el('div', 'col-heads', '<span>Baseline<small>original cache</small></span><span>+ Fixed-rule cache<small>MemRoPE</small></span><span class="ours">+ Ours<small>learned policy</small></span>'));
    var video = el('video');
    video.muted = true; video.loop = true; video.playsInline = true;
    video.setAttribute('muted', ''); video.setAttribute('playsinline', ''); video.setAttribute('preload', 'none');
    root.appendChild(video);

    var meta = el('div', 'p-meta');
    var gen = el('span', 'p-gen'), cap = el('span', 'p-cap'), tag = el('span', 'p-tag');
    var ctrl = el('span', 'p-ctrl');
    var bPlay = el('button', '', 'Pause'), b2 = el('button', 'on', '2&times;'), b1 = el('button', '', '1&times;');
    [bPlay, b2, b1].forEach(function (b) { b.type = 'button'; ctrl.appendChild(b); });
    meta.appendChild(gen); meta.appendChild(cap); meta.appendChild(tag); meta.appendChild(ctrl);
    root.appendChild(meta);

    var segWrap = el('div', 'segs'), segNow = el('div', 'seg-now');
    var full = el('details', 'p-full');
    root.appendChild(segWrap); root.appendChild(segNow); root.appendChild(full);

    var thumbs = el('div', 'thumbs');
    root.appendChild(thumbs);

    var cur = null, segBtns = [], visible = false, userPaused = false;

    function setRate(r) {
      video.playbackRate = r;
      b2.classList.toggle('on', r === 1); b1.classList.toggle('on', r !== 1);
    }
    b2.onclick = function () { setRate(1); };
    b1.onclick = function () { setRate(1 / SPEED); };
    bPlay.onclick = function () {
      if (video.paused) { userPaused = false; video.play().catch(function () {}); }
      else { userPaused = true; video.pause(); }
    };
    video.addEventListener('play', function () { bPlay.textContent = 'Pause'; });
    video.addEventListener('pause', function () { bPlay.textContent = 'Play'; });

    function load(s, autoplay) {
      cur = s;
      var rate = video.playbackRate || 1;
      video.poster = V + s.id + '.jpg';
      video.src = V + s.id + '.mp4';
      video.playbackRate = rate;
      gen.textContent = s.gen;
      tag.textContent = s.tag;
      Array.prototype.forEach.call(thumbs.children, function (t) { t.classList.toggle('on', t.dataset.id === s.id); });

      segWrap.innerHTML = ''; segBtns = [];
      if (s.segments) {
        cap.textContent = '';
        cap.style.display = 'none';
        s.segments.forEach(function (txt, k) {
          var b = el('button', 'seg', '<b>PROMPT ' + (k + 1) + '</b><span>' + esc(txt) + '</span><i class="bar"></i>');
          b.type = 'button';
          b.title = 'Jump to prompt ' + (k + 1);
          b.onclick = function () {
            if (isFinite(video.duration)) video.currentTime = video.duration * k / 6 + 0.05;
            if (video.paused && !userPaused) video.play().catch(function () {});
          };
          segWrap.appendChild(b); segBtns.push(b);
        });
        segWrap.style.display = ''; segNow.style.display = '';
        full.innerHTML = '<summary>Full prompts</summary><ol>' + s.prompts.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ol>';
        updateSeg();
      } else {
        cap.style.display = '';
        cap.textContent = s.caption;
        segWrap.style.display = 'none'; segNow.style.display = 'none';
        full.innerHTML = '<summary>Full prompt</summary><p>' + esc(s.prompt) + '</p>';
      }
      full.open = false;
      if (autoplay && visible && !userPaused) video.play().catch(function () {});
    }

    function updateSeg() {
      if (!cur || !cur.segments) return;
      var d = isFinite(video.duration) && video.duration > 0 ? video.duration : 30;
      var t = video.currentTime, k = Math.min(5, Math.floor(t / (d / 6)));
      segBtns.forEach(function (b, j) {
        b.classList.toggle('on', j === k);
        var bar = b.querySelector('.bar');
        bar.style.width = j < k ? '100%' : j > k ? '0' : (100 * (t - k * d / 6) / (d / 6)).toFixed(1) + '%';
      });
      segNow.innerHTML = '<b>Prompt ' + (k + 1) + '/6</b><i>“…' + esc(cur.segments[k]) + '…”</i>';
    }
    video.addEventListener('timeupdate', updateSeg);

    items.forEach(function (s) {
      var t = el('button', 'thumb');
      t.type = 'button'; t.dataset.id = s.id;
      var label = s.segments ? s.segments[0] : s.caption.replace(/^“…|…”$/g, '');
      t.innerHTML = '<img src="' + V + s.id + '_t.jpg" alt="" loading="lazy"><span>' + esc(s.gen) + '</span><span>' + esc(label) + '</span>';
      t.onclick = function () { load(s, true); };
      thumbs.appendChild(t);
    });

    load(items[0], false);

    // play only while on screen
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          visible = e.isIntersecting;
          if (visible && !userPaused) { video.preload = 'auto'; video.play().catch(function () {}); }
          else if (!visible) video.pause();
        });
      }, { threshold: 0.25 }).observe(video);
    } else {
      visible = true; video.preload = 'auto';
    }
  }

  Array.prototype.forEach.call(document.querySelectorAll('.player'), buildPlayer);

  /* ---------------- teaser: pause when off screen ---------------- */
  var tv = document.querySelector('.teaser-video video');
  if (tv && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) tv.play().catch(function () {}); else tv.pause(); });
    }, { threshold: 0.2 }).observe(tv);
  }

  /* ---------------- story rail scroll spy ---------------- */
  var rail = Array.prototype.slice.call(document.querySelectorAll('.story-rail a'));
  var targets = rail.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  function spy() {
    var y = window.innerHeight * 0.35, idx = -1;
    targets.forEach(function (t, i) { if (t && t.getBoundingClientRect().top < y) idx = i; });
    rail.forEach(function (a, i) { a.classList.toggle('is-active', i === idx); });
  }
  window.addEventListener('scroll', spy, { passive: true });
  spy();

  /* ---------------- BibTeX copy ---------------- */
  Array.prototype.forEach.call(document.querySelectorAll('.copy'), function (b) {
    b.onclick = function () {
      var txt = document.getElementById(b.dataset.target).innerText;
      var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1500); };
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, function () {});
      else {
        var r = document.createRange(); r.selectNodeContents(document.getElementById(b.dataset.target));
        var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
        try { document.execCommand('copy'); done(); } catch (e) {}
      }
    };
  });
})();
