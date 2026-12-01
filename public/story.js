// Scroll journey for Kalalaya (inspired by the "smooth scroll animated website" video)
// One continuous painted world: scroll to travel from scene to scene. Your drawings stay on the right.
(function () {
  var main = document.querySelector('main');
  var header = document.querySelector('header');
  if (!main) return;

  // ----- the text of each scene (change these freely) -----
  var PANELS = [
    { label: 'Welcome', title: 'KALALAYA', big: true, text: 'A little corner of the world for my sketches, portraits and doodles.', cta: 'Start the journey', scene: sunset },
    { label: 'Chapter 01', title: 'Where thoughts become lines', text: 'Every drawing begins as a quiet thought that slowly finds its way onto paper.', cta: 'Learn more', scene: waterfall },
    { label: 'Chapter 02', title: 'and feelings find their voice.', text: 'Colour, shape and shadow say what words never could. Keep scrolling and meet them all.', cta: 'See the drawings', scene: meadow }
  ];
  var SPEEDS = [0.35, 0.55, 0.8, 1.25];   // how fast each painted layer moves (depth effect)

  // ---------- tiny drawing helpers ----------
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function ridge(r, base, amp, steps) {
    var ph = r() * 6, d = 'M0 900', i, x, y;
    for (i = 0; i <= steps; i++) {
      x = 1600 * i / steps;
      y = base - amp * (Math.pow(Math.abs(Math.sin(i * 0.22 + ph)), 1.2) * 0.75 + 0.25 * r());
      d += ' L' + x.toFixed(0) + ' ' + y.toFixed(0);
    }
    return d + ' L1600 900Z';
  }
  function stars(r, n, ymax) {
    var s = '', i;
    for (i = 0; i < n; i++) s += '<circle class="tw" style="animation-delay:' + (r() * 4).toFixed(1) + 's" cx="' + (r() * 1600).toFixed(0) + '" cy="' + (r() * ymax).toFixed(0) + '" r="' + (0.6 + r() * 1.5).toFixed(1) + '" fill="#fff"/>';
    return s;
  }
  function grass(r, n, baseY, minH, maxH, cols) {
    var s = '', i, x, h, w, b;
    for (i = 0; i < n; i++) {
      x = r() * 1700 - 50; h = minH + r() * (maxH - minH); w = 6 + r() * 9; b = (r() - 0.5) * 70;
      s += '<path fill="' + cols[Math.floor(r() * cols.length)] + '" d="M' + (x - w / 2).toFixed(0) + ' ' + baseY + ' Q' + (x + b * 0.2).toFixed(0) + ' ' + (baseY - h * 0.6).toFixed(0) + ' ' + (x + b).toFixed(0) + ' ' + (baseY - h).toFixed(0) + ' Q' + (x + b * 0.3 + w / 2).toFixed(0) + ' ' + (baseY - h * 0.5).toFixed(0) + ' ' + (x + w / 2).toFixed(0) + ' ' + baseY + 'Z"/>';
    }
    return s;
  }
  function fern(x, y, len, col) {
    var s = '', k, a, ex, ey;
    for (k = -3; k <= 3; k++) {
      a = (-90 + k * 22) * Math.PI / 180; ex = x + Math.cos(a) * len; ey = y + Math.sin(a) * len;
      s += '<path fill="' + col + '" d="M' + x + ' ' + y + ' Q' + (x + Math.cos(a) * len * 0.5 + 16).toFixed(0) + ' ' + (y + Math.sin(a) * len * 0.5).toFixed(0) + ' ' + ex.toFixed(0) + ' ' + ey.toFixed(0) + ' Q' + (x + Math.cos(a) * len * 0.5 - 16).toFixed(0) + ' ' + (y + Math.sin(a) * len * 0.5 + 10).toFixed(0) + ' ' + x + ' ' + y + 'Z"/>';
    }
    return s;
  }
  var V = 'viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"';
  function stop(o, c, op) { return '<stop offset="' + o + '" stop-color="' + c + '"' + (op != null ? ' stop-opacity="' + op + '"' : '') + '/>'; }

  // ---------- scene 1: sunset mountains ----------
  function sunset() {
    var r = rng(11), far = ridge(r, 640, 250, 56), c, i, st = '';
    for (i = 0; i < 16; i++) st += '<rect x="' + (900 + r() * 400).toFixed(0) + '" y="' + (790 + i * 5.5).toFixed(0) + '" width="' + (40 + r() * 160).toFixed(0) + '" height="3" fill="#fff" opacity=".2"/>';
    return [
      '<svg ' + V + '><defs><linearGradient id="s1" x1="0" y1="0" x2="0" y2="1">' + stop(0, '#1b0d46') + stop(0.38, '#5b2a86') + stop(0.66, '#d0599a') + stop(0.86, '#ff9d6a') + stop(1, '#ffd08a') + '</linearGradient><radialGradient id="s2">' + stop(0, '#fff1c9') + stop(0.25, '#ffc27a', 0.8) + stop(1, '#ff9d6a', 0) + '</radialGradient><filter id="s3"><feGaussianBlur stdDeviation="16"/></filter></defs><rect width="1600" height="900" fill="url(#s1)"/>' + stars(r, 60, 300) + '<circle cx="1050" cy="590" r="300" fill="url(#s2)"/><circle cx="1050" cy="590" r="80" fill="#fff1c9"/><g filter="url(#s3)" fill="#ffc0d9" opacity=".4"><ellipse cx="400" cy="300" rx="220" ry="34"/><ellipse cx="700" cy="380" rx="260" ry="30"/><ellipse cx="1250" cy="280" rx="240" ry="36"/></g></svg>',
      '<svg ' + V + '><defs><linearGradient id="s4" x1="0" y1="0" x2="0" y2="1">' + stop(0, '#9a5cc4') + stop(1, '#4a2a8a') + '</linearGradient><clipPath id="s5"><rect x="900" width="700" height="900"/></clipPath></defs><path d="' + far + '" fill="url(#s4)"/><path d="' + far + '" fill="#ffb27a" opacity=".35" clip-path="url(#s5)"/></svg>',
      '<svg ' + V + '><defs><linearGradient id="s6" x1="0" y1="0" x2="0" y2="1">' + stop(0, '#ff9d6a') + stop(1, '#2b1055') + '</linearGradient></defs><path d="' + ridge(r, 730, 170, 50) + '" fill="#35206f"/><rect y="770" width="1600" height="130" fill="url(#s6)"/>' + st + '</svg>',
      '<svg ' + V + '><path d="' + ridge(r, 860, 50, 40) + '" fill="#0f0830"/>' + grass(r, 150, 900, 70, 230, ['#1c0f52', '#150a40', '#0f0830']) + '</svg>'
    ];
  }

  // ---------- scene 2: waterfall ----------
  function waterfall() {
    var r = rng(23), i, rays = '', streaks = '', rocks = '', plants = '', glow = '', birds = '';
    for (i = 0; i < 6; i++) rays += '<polygon points="300,-60 ' + (500 + i * 170) + ',960 ' + (600 + i * 170) + ',960" fill="#ffe6b4" opacity=".07"/>';
    for (i = 0; i < 14; i++) streaks += '<rect x="' + (565 + i * 13 + r() * 6).toFixed(0) + '" y="-50" width="3" height="780" fill="#fff" opacity="' + (0.25 + r() * 0.4).toFixed(2) + '"/>';
    [[200, 900, 330], [700, 930, 260], [1250, 900, 340]].forEach(function (b) {
      rocks += '<path d="M' + (b[0] - b[2]) + ' 900 Q' + (b[0] - b[2] * 0.6) + ' ' + (b[1] - 260) + ' ' + b[0] + ' ' + (b[1] - 230) + ' Q' + (b[0] + b[2] * 0.7) + ' ' + (b[1] - 250) + ' ' + (b[0] + b[2]) + ' 900Z" fill="#150b42" stroke="#ff9d6a" stroke-opacity=".45" stroke-width="4"/>';
    });
    [120, 330, 980, 1180, 1420, 1540].forEach(function (x) { plants += fern(x, 900, 150 + r() * 120, i % 2 ? '#1d1057' : '#120a38'); i++; });
    for (i = 0; i < 9; i++) { var gx = r() * 1500 + 50, gy = 760 + r() * 120; glow += '<circle cx="' + gx.toFixed(0) + '" cy="' + gy.toFixed(0) + '" r="13" fill="#ff8ae0" filter="url(#w4)" opacity=".8"/><circle cx="' + gx.toFixed(0) + '" cy="' + gy.toFixed(0) + '" r="4" fill="#fff"/>'; }
    for (i = 0; i < 7; i++) { var bx = 420 + r() * 700, by = 120 + r() * 260; birds += '<path class="tw" style="animation-delay:' + (r() * 3).toFixed(1) + 's" d="M' + bx.toFixed(0) + ' ' + by.toFixed(0) + ' q9 -9 18 0 q9 -9 18 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>'; }
    return [
      '<svg ' + V + '><defs><linearGradient id="w1" x1="0" y1="0" x2="0" y2="1">' + stop(0, '#0a0524') + stop(0.5, '#261468') + stop(1, '#3d2a9a') + '</linearGradient></defs><rect width="1600" height="900" fill="url(#w1)"/>' + rays + '</svg>',
      '<svg ' + V + '><path d="M0 0 L520 0 L470 120 Q430 260 470 420 L380 560 Q330 700 380 900 L0 900Z" fill="#5b3f9e"/><path d="M520 0 L470 120 Q430 260 470 420 L380 560 Q330 700 380 900" fill="none" stroke="#ffb27a" stroke-opacity=".7" stroke-width="5"/><path d="M1600 0 L900 0 Q860 200 920 380 Q980 560 930 720 L960 900 L1600 900Z" fill="#130a38"/></svg>',
      '<svg ' + V + '><defs><linearGradient id="w2" x1="0" y1="0" x2="0" y2="1">' + stop(0, '#e8f4ff') + stop(0.6, '#9ec5ff') + stop(1, '#6a8cff') + '</linearGradient><linearGradient id="w3" x1="0" y1="0" x2="0" y2="1">' + stop(0, '#2a3fb0') + stop(1, '#120a45') + '</linearGradient><filter id="w4"><feGaussianBlur stdDeviation="9"/></filter></defs><rect x="560" y="-50" width="190" height="780" fill="url(#w2)"/>' + streaks + '<rect y="720" width="1600" height="180" fill="url(#w3)"/><ellipse cx="655" cy="725" rx="210" ry="46" fill="#fff" opacity=".55" filter="url(#w4)"/><ellipse cx="655" cy="770" rx="150" ry="14" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/><ellipse cx="655" cy="780" rx="260" ry="24" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="2"/>' + birds + '</svg>',
      '<svg ' + V + '>' + rocks + plants + glow + '</svg>'
    ];
  }

  // ---------- scene 3: night meadow ----------
  function meadow() {
    var r = rng(37), i, trees = '', lotus = '', flies = '', refl = '', hills = ridge(r, 650, 140, 44);
    for (i = 0; i < 26; i++) { var tx = r() * 1600, ty = 600 + r() * 60, th = 70 + r() * 80; trees += '<path d="M' + (tx - 22) + ' ' + ty + ' L' + tx + ' ' + (ty - th) + ' L' + (tx + 22) + ' ' + ty + 'Z" fill="#0f0836"/>'; }
    for (i = 0; i < 8; i++) refl += '<rect x="' + (1180 - 60 + r() * 120 - 80).toFixed(0) + '" y="' + (730 + i * 20) + '" width="' + (60 + r() * 160).toFixed(0) + '" height="3" fill="#fff" opacity=".22"/>';
    [[330, 800], [560, 840], [820, 790], [1050, 850], [1330, 810], [200, 860], [1480, 860]].forEach(function (p) {
      lotus += '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><circle r="34" fill="#ff9ad5" opacity=".35" filter="url(#m4)"/>';
      [-70, -35, 0, 35, 70].forEach(function (a) { lotus += '<ellipse cy="-13" rx="8" ry="16" transform="rotate(' + a + ')" fill="#ff9ad5"/>'; });
      lotus += '<circle r="5" fill="#fff4c9"/></g>';
    });
    for (i = 0; i < 26; i++) flies += '<g class="ff" style="animation-delay:-' + (r() * 8).toFixed(1) + 's;animation-duration:' + (5 + r() * 5).toFixed(1) + 's"><circle cx="' + (r() * 1600).toFixed(0) + '" cy="' + (480 + r() * 400).toFixed(0) + '" r="8" fill="#ffe58a" opacity=".4" filter="url(#m4)"/><circle cx="' + (r() * 1600).toFixed(0) + '" cy="' + (480 + r() * 400).toFixed(0) + '" r="0"/></g>';
    var flies2 = '';
    for (i = 0; i < 26; i++) { var fx = (r() * 1600).toFixed(0), fy = (480 + r() * 400).toFixed(0); flies2 += '<g class="ff" style="animation-delay:-' + (r() * 8).toFixed(1) + 's;animation-duration:' + (5 + r() * 5).toFixed(1) + 's"><circle cx="' + fx + '" cy="' + fy + '" r="9" fill="#ffe58a" opacity=".35" filter="url(#m4)"/><circle cx="' + fx + '" cy="' + fy + '" r="3" fill="#fff6c9"/></g>'; }
    return [
      '<svg ' + V + '><defs><linearGradient id="m1" x1="0" y1="0" x2="0" y2="1">' + stop(0, '#060218') + stop(0.5, '#140a52') + stop(1, '#3a1f94') + '</linearGradient><radialGradient id="m2">' + stop(0, '#fff4d6', 0.5) + stop(1, '#fff4d6', 0) + '</radialGradient></defs><rect width="1600" height="900" fill="url(#m1)"/>' + stars(r, 90, 420) + '<circle cx="1180" cy="210" r="210" fill="url(#m2)"/><circle cx="1180" cy="210" r="60" fill="#fff4d6"/></svg>',
      '<svg ' + V + '><path d="' + hills + '" fill="#1b0f5a"/>' + trees + '</svg>',
      '<svg ' + V + '><defs><linearGradient id="m3" x1="0" y1="0" x2="0" y2="1">' + stop(0, '#2f2a99') + stop(1, '#0b0630') + '</linearGradient><filter id="m4"><feGaussianBlur stdDeviation="8"/></filter></defs><rect y="700" width="1600" height="200" fill="url(#m3)"/>' + refl + lotus + '</svg>',
      '<svg ' + V + '>' + grass(r, 170, 900, 90, 300, ['#2a1a6a', '#1a0f50', '#0e0730', '#5a3fc0']) + flies2 + '</svg>'
    ];
  }

  // ---------- page styles ----------
  var css = `
  .story { position: relative; }
  .story-stick { position: sticky; top: var(--hh, 0px); height: calc(100vh - var(--hh, 0px)); overflow: hidden; background: #0a0524; color: #fff; }
  .st-world { position: absolute; left: 0; top: 0; width: 100%; height: 100%; will-change: transform; }
  .pn { position: absolute; left: 0; width: 100%; height: 100%; overflow: hidden; }
  .ly { position: absolute; left: 0; width: 100%; will-change: transform; }
  .ly svg { width: 100%; height: 100%; display: block; }
  .pn::after { content: ''; position: absolute; inset: 0; z-index: 0; pointer-events: none; background: linear-gradient(#0a0524, transparent 16%, transparent 80%, #0a0524); }
  .pn-shade { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(8,4,28,.6), rgba(8,4,28,.1) 55%, transparent); pointer-events: none; }
  .pn-in { position: absolute; z-index: 1; inset: 0; display: flex; align-items: center; justify-content: space-between; padding: 0 7vw; }
  .pn-text { max-width: 52%; will-change: transform, opacity; }
  .pn-label { font-size: .72rem; letter-spacing: .22em; text-transform: uppercase; opacity: .85; margin-bottom: 14px; }
  .pn-title { font-family: Georgia, 'Times New Roman', serif; font-weight: 400; font-size: clamp(2.3rem, 5.6vw, 4.8rem); line-height: 1.05; margin: 0; text-shadow: 0 4px 30px rgba(0,0,0,.45); }
  .pn-title.big { font-size: clamp(3.2rem, 9vw, 8rem); letter-spacing: .03em; font-weight: 700; color: rgba(255,255,255,.93); }
  .pn-line { width: 90px; height: 1px; background: rgba(255,255,255,.6); margin: 20px 0 16px; }
  .pn-p { max-width: 430px; font-size: .95rem; line-height: 1.7; opacity: .88; margin: 0; }
  .pn-cta { display: inline-flex; align-items: center; gap: 10px; margin-top: 24px; font-size: .78rem; letter-spacing: .08em; cursor: pointer; border: 0; background: none; color: #fff; padding: 0; font-family: inherit; }
  .pn-cta::before { content: ''; width: 22px; height: 1px; background: #fff; }
  .pn-cta.btn1 { background: #fff; color: #14083a; padding: 10px 18px; border-radius: 6px; font-weight: 700; }
  .pn-cta.btn1::before { display: none; }
  .pn-card { width: min(30vw, 360px); aspect-ratio: 4 / 5; padding: 10px; background: #faf7f2; border-radius: 14px; box-shadow: 0 30px 60px rgba(0,0,0,.55); will-change: transform; }
  .pn-card img { width: 100%; height: 100%; object-fit: contain; display: block; border-radius: 6px; }
  .tw { animation: st-tw 3s ease-in-out infinite alternate; }
  .ff { animation: st-ff 7s ease-in-out infinite; }
  @keyframes st-tw { from { opacity: .2; } to { opacity: 1; } }
  @keyframes st-ff { 0%, 100% { transform: translate(0,0); opacity: .3; } 50% { transform: translate(26px,-34px); opacity: 1; } }
  .st-hint { position: absolute; left: 50%; bottom: 20px; transform: translateX(-50%); z-index: 3; font-size: .72rem; letter-spacing: .2em; text-transform: uppercase; opacity: .85; animation: st-bob 1.6s ease-in-out infinite; pointer-events: none; }
  @keyframes st-bob { 50% { transform: translate(-50%, 6px); } }
  .st-dots { position: absolute; right: 16px; top: 50%; transform: translateY(-50%); z-index: 3; display: flex; flex-direction: column; gap: 10px; }
  .st-dots i { width: 8px; height: 8px; border-radius: 50%; background: rgba(255,255,255,.35); transition: background .3s, transform .3s; }
  .st-dots i.on { background: #fff; transform: scale(1.5); }
  @media (max-width: 760px) {
    .pn-in { flex-direction: column; justify-content: center; gap: 22px; text-align: center; padding: 0 6vw; }
    .pn-text { max-width: 100%; } .pn-line { margin-left: auto; margin-right: auto; } .pn-p { margin: 0 auto; }
    .pn-card { width: min(48vw, 220px); }
    .pn-shade { background: rgba(8,4,28,.35); }
  }
  `;
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  function el(tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; return e; }

  function build(list) {
    if (!Array.isArray(list)) list = [];
    var N = PANELS.length;
    var section = el('section', 'story'), stick = el('div', 'story-stick'), world = el('div', 'st-world');
    stick.appendChild(world); section.appendChild(stick);

    var panels = PANELS.map(function (P, i) {
      var pn = el('div', 'pn');
      pn.style.top = (i * 100) + '%';
      var layers = P.scene().map(function (svg, k) {
        var oh = (Math.abs(1 - SPEEDS[k]) * 0.8 + 0.04) * 100;       // extra height so layers never show gaps
        var ly = el('div', 'ly'); ly.style.top = (-oh) + '%'; ly.style.height = (100 + 2 * oh) + '%';
        ly.innerHTML = svg; pn.appendChild(ly); return ly;
      });
      pn.appendChild(el('div', 'pn-shade'));
      var inn = el('div', 'pn-in'), text = el('div', 'pn-text');
      var lab = el('div', 'pn-label'); lab.textContent = P.label;
      var h = el('h2', 'pn-title' + (P.big ? ' big' : '')); h.textContent = P.title;
      var ln = el('div', 'pn-line');
      var p = el('p', 'pn-p'); p.textContent = P.text;
      var cta = el('button', 'pn-cta' + (i === 0 ? ' btn1' : '')); cta.type = 'button'; cta.textContent = P.cta;
      cta.addEventListener('click', function () { window.scrollTo({ top: main.getBoundingClientRect().top + scrollY - hh(), behavior: 'smooth' }); });
      [lab, h, ln, p, cta].forEach(function (n) { text.appendChild(n); });
      inn.appendChild(text);
      var d = list.length ? list[i % list.length] : null, card = null;
      if (d) {
        card = el('div', 'pn-card');
        var img = document.createElement('img'); img.src = d.url; img.alt = d.title;
        card.appendChild(img); inn.appendChild(card);
      }
      pn.appendChild(inn); world.appendChild(pn);
      return { pn: pn, layers: layers, text: text, card: card };
    });

    var hint = el('div', 'st-hint'); hint.textContent = 'Scroll ↓';
    var dots = el('div', 'st-dots');
    var dotEls = PANELS.map(function () { var d = el('i'); dots.appendChild(d); return d; });
    stick.appendChild(hint); stick.appendChild(dots);
    main.parentNode.insertBefore(section, main);

    var STEP = 1.2;                                   // scroll distance per scene (in screens)
    function hh() { return header ? header.offsetHeight : 0; }
    function vh() { return innerHeight - hh(); }
    function layout() {
      document.documentElement.style.setProperty('--hh', hh() + 'px');
      section.style.height = (vh() * (1 + (N - 1) * STEP)) + 'px';
    }
    function target() {
      var total = section.offsetHeight - vh();
      var p = (hh() - section.getBoundingClientRect().top) / total;
      return Math.min(1, Math.max(0, p)) * (N - 1);
    }
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var cur = 0, running = false;

    function render(f) {
      var H = vh();
      world.style.transform = 'translate3d(0,' + (-f * H) + 'px,0)';
      panels.forEach(function (P, i) {
        var rel = f - i;
        if (Math.abs(rel) > 1.25) { P.pn.style.visibility = 'hidden'; return; }
        P.pn.style.visibility = 'visible';
        P.layers.forEach(function (ly, k) { ly.style.transform = 'translate3d(0,' + (rel * H * (1 - SPEEDS[k])) + 'px,0)'; });
        P.text.style.opacity = Math.max(0, Math.min(1, 1 - Math.abs(rel) * 1.7));
        P.text.style.transform = 'translate3d(0,' + (-rel * H * 0.12) + 'px,0)';
        if (P.card) P.card.style.transform = 'translate3d(0,' + (-rel * H * 0.3) + 'px,0) rotate(' + (rel * 4) + 'deg)';
      });
      hint.style.opacity = Math.max(0, 0.85 - f * 6);
      var a = Math.min(N - 1, Math.round(f));
      dotEls.forEach(function (e, i) { e.classList.toggle('on', i === a); });
    }
    function tick() {
      var t = target();
      cur += (t - cur) * (reduce ? 1 : 0.1);       // smooth, glide-like scrolling
      render(cur);
      if (Math.abs(t - cur) > 0.0008) requestAnimationFrame(tick); else running = false;
    }
    function kick() { if (!running) { running = true; requestAnimationFrame(tick); } }

    layout(); cur = target(); render(cur);
    addEventListener('scroll', kick, { passive: true });
    addEventListener('resize', function () { layout(); kick(); });
  }

  fetch('/api/drawings')
    .then(function (r) { return r.json(); })
    .catch(function () { return []; })
    .then(build);
})();