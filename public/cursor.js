// Five cursors in one. Double-click an empty part of the page to switch:
//   Doraemon -> neon ribbon -> sleeping Nobita -> Shizuka -> drawing pencil -> back to Doraemon
(function () {
  // keep the normal cursor on phones / touch screens
  if (window.matchMedia('(hover: none)').matches) return;

  var START = 'dora';                       // first cursor: 'dora', 'neon', 'nobita', 'shizuka' or 'pencil'
  var NEXT = { dora: 'neon', neon: 'nobita', nobita: 'shizuka', shizuka: 'pencil', pencil: 'dora' };   // the order of the cursors
  var mode = START;
  try { var saved = localStorage.getItem('cursorMode'); if (NEXT[saved]) mode = saved; } catch (e) {}

  // ----- Doraemon -----
  var H = 104, W = Math.round(H * 272 / 352);
  var HX = W * 0.059, HY = H * 0.511;       // tip of his raised hand = the real mouse point
  // ----- Nobita (sleeping picture + awake picture) -----
  var SH = 112, SW = Math.round(SH * 119 / 224), SHX = SW * 0.968, SHY = SH * 0.2265;   // sleeping: hand behind his head
  var AH = 120, AW = Math.round(AH * 150 / 240), AHX = AW * 0.893, AHY = AH * 0.166;    // awake: raised hand
  // ----- Shizuka (waves with her raised hand) -----
  var ZH = 125, ZW = Math.round(ZH * 139 / 250), ZHX = ZW * 0.90, ZHY = ZH * 0.204;
  // ----- Pencil (the sharp tip is the pointer, and it draws a line as you move) -----
  var PH = 120, PW = Math.round(PH * 168 / 240), PHX = PW * 0.223, PHY = PH * 0.995, PLIFE = 1500;
  // ----- neon ribbon -----
  var LIFE = 1700, WIDTH = 48, SPRING = 0.045, DAMP = 0.87;
  var STRANDS = [
    { h: 150, s: 100, l: 55, ph: 0.0 }, { h: 175, s: 100, l: 60, ph: 1.3 },
    { h: 205, s: 100, l: 66, ph: 2.5 }, { h: 265, s: 90,  l: 76, ph: 3.8 },
    { h: 160, s: 60,  l: 88, ph: 5.0 }
  ];

  var css = `
  body.has-cursor, body.has-cursor * { cursor: none !important; }
  body.has-cursor input, body.has-cursor textarea { cursor: text !important; }
  body:not(.mode-dora) .dora { display: none; }
  body:not(.mode-neon) .ring3d { display: none; }
  body:not(.mode-neon):not(.mode-pencil) .trail3d { display: none; }
  body:not(.mode-nobita) .nob { display: none; }
  body:not(.mode-shizuka) .shz { display: none; }
  body:not(.mode-pencil) .pen { display: none; }
  /* Doraemon */
  .dora { position: fixed; left: 0; top: 0; width: ${W}px; height: ${H}px; transform-origin: 0 0; pointer-events: none; z-index: 99999; opacity: 0; transition: opacity .2s; }
  .dora .bob { width: 100%; height: 100%; animation: cur-bob 2.2s ease-in-out infinite; }
  .dora img { width: 100%; height: 100%; display: block; transform-origin: ${HX}px ${HY}px; filter: drop-shadow(0 6px 8px rgba(0,0,0,.28)); user-select: none; -webkit-user-drag: none; transition: transform .2s cubic-bezier(.3,1.7,.5,1); }
  .dora.hot img  { transform: scale(1.12) rotate(-6deg); }
  .dora.down img { transform: scale(.86) rotate(11deg); transition: transform .07s ease-out; }
  @keyframes cur-bob { 50% { transform: translateY(-3px); } }
  /* Nobita */
  .nob { position: fixed; left: 0; top: 0; width: 0; height: 0; pointer-events: none; z-index: 99999; opacity: 0; transition: opacity .2s; }
  .nob .ns, .nob .na { position: absolute; }
  .nob .ns { width: ${SW}px; height: ${SH}px; left: ${-SHX}px; top: ${-SHY}px; transform-origin: ${SHX}px ${SHY}px; }
  .nob .na { width: ${AW}px; height: ${AH}px; left: ${-AHX}px; top: ${-AHY}px; transform-origin: ${AHX}px ${AHY}px; display: none; }
  .nob img { width: 100%; height: 100%; display: block; filter: drop-shadow(0 6px 8px rgba(0,0,0,.3)); user-select: none; -webkit-user-drag: none; }
  .nob .ns img { animation: nob-breathe 2.6s ease-in-out infinite; transform-origin: 50% 90%; }
  @keyframes nob-breathe { 50% { transform: scale(1.025, 1.03); } }
  .nob.awake .ns { display: none; }
  .nob.awake .na { display: block; animation: nob-wake .22s cubic-bezier(.3,1.8,.5,1); }
  .nob.down .na { transform: scale(.9) rotate(-14deg); transition: transform .07s ease-out; }
  @keyframes nob-wake { from { transform: scale(.82) rotate(8deg); } to { transform: none; } }
  .nob .z { position: absolute; left: ${SW * 0.35 - SHX}px; top: ${-SHY - 4}px; font: 700 14px Georgia, serif; color: #6a5acd; text-shadow: 0 1px 0 #fff; opacity: 0; animation: nob-z 2.6s ease-in infinite; }
  .nob .z.z2 { animation-delay: .85s; font-size: 18px; }
  .nob .z.z3 { animation-delay: 1.7s; font-size: 22px; }
  @keyframes nob-z { 0% { opacity: 0; transform: translate(0,0); } 20% { opacity: 1; } 100% { opacity: 0; transform: translate(14px,-34px); } }
  .nob.awake .z { display: none; }
  /* Shizuka */
  .shz, .pen { position: fixed; left: 0; top: 0; width: 0; height: 0; pointer-events: none; z-index: 99999; opacity: 0; transition: opacity .2s; }
  .shz .sz { position: absolute; width: ${ZW}px; height: ${ZH}px; left: ${-ZHX}px; top: ${-ZHY}px; }
  .shz img { width: 100%; height: 100%; display: block; transform-origin: ${ZHX}px ${ZHY}px; filter: drop-shadow(0 6px 8px rgba(0,0,0,.3)); user-select: none; -webkit-user-drag: none; animation: shz-sway 1.5s ease-in-out infinite alternate; transition: transform .2s cubic-bezier(.3,1.7,.5,1); }
  .shz.down img { animation: none; transform: scale(.88) rotate(-13deg); transition: transform .07s ease-out; }
  @keyframes shz-sway { from { transform: rotate(-4deg); } to { transform: rotate(4deg); } }
  .cur-heart { position: fixed; pointer-events: none; z-index: 99998; color: #ff5f9e; font-size: 18px; text-shadow: 0 1px 0 #fff; animation: cur-heart .95s ease-out forwards; }
  @keyframes cur-heart { from { opacity: 1; transform: translate(0,0) scale(.7); } to { opacity: 0; transform: translate(var(--dx), -64px) scale(1.3); } }
  /* Pencil */
  .pen .pt { position: absolute; width: ${PW}px; height: ${PH}px; left: ${-PHX}px; top: ${-PHY}px; transform-origin: ${PHX}px ${PHY}px; }
  .pen img { width: 100%; height: 100%; display: block; transform-origin: ${PHX}px ${PHY}px; filter: drop-shadow(0 6px 8px rgba(0,0,0,.3)); user-select: none; -webkit-user-drag: none; transition: transform .18s cubic-bezier(.3,1.7,.5,1); }
  .pen.down img { transform: scale(.92) rotate(-9deg); transition: transform .06s ease-out; }
  /* ripples */
  .cur-rip { position: fixed; width: 12px; height: 12px; margin: -6px 0 0 -6px; border-radius: 50%; border: 3px solid #19a7ff; box-shadow: 0 0 0 2px #ffd23f inset; pointer-events: none; z-index: 99998; animation: cur-rip .5s ease-out forwards; }
  .cur-rip.pop { border-color: #ffd23f; box-shadow: 0 0 0 2px #19a7ff inset, 0 0 24px #ffd23f; animation-duration: .7s; }
  @keyframes cur-rip { to { transform: scale(7); opacity: 0; } }
  /* neon ribbon */
  .trail3d { position: fixed; left: 0; top: 0; pointer-events: none; z-index: 99998; }
  .ring3d { position: fixed; left: 0; top: 0; width: 30px; height: 30px; border-radius: 50%; border: 2px solid rgba(255,255,255,.92); background: rgba(0,0,0,.28); box-shadow: 0 0 0 1px rgba(0,0,0,.4), 0 0 12px rgba(80,255,190,.45); pointer-events: none; z-index: 99999; opacity: 0; transition: opacity .25s, width .22s, height .22s, background .22s; }
  body.ring-hot .ring3d { width: 54px; height: 54px; background: rgba(255,255,255,.14); }
  body.ring-down .ring3d { width: 22px; height: 22px; }
  `;
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  function mk(tag, cls, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }
  function pic(src, parent) { var i = mk('img', '', parent); i.src = src; i.alt = ''; i.draggable = false; return i; }

  // Doraemon
  var wrap = mk('div', 'dora'), bob = mk('div', 'bob', wrap); pic('/doraemon.png', bob);
  // Nobita
  var nob = mk('div', 'nob'), ns = mk('div', 'ns', nob), na = mk('div', 'na', nob);
  pic('/nobita-sleep.png', ns); pic('/nobita-wake.png', na);
  ['z z1', 'z z2', 'z z3'].forEach(function (c) { mk('span', c, nob).textContent = 'z'; });
  // Shizuka + pencil
  var shz = mk('div', 'shz'), sz = mk('div', 'sz', shz); pic('/shizuka.png', sz);
  var pen = mk('div', 'pen'), pt = mk('div', 'pt', pen); pic('/pencil.png', pt);
  // neon
  var canvas = mk('canvas', 'trail3d'), ctx = canvas.getContext('2d');
  var off = document.createElement('canvas'), octx = off.getContext('2d');
  var sm = document.createElement('canvas'), sctx = sm.getContext('2d');
  var ring = mk('div', 'ring3d');
  [wrap, nob, shz, pen, canvas, ring].forEach(function (e) { document.body.appendChild(e); });
  document.body.classList.add('has-cursor');

  var VW, VH, dpr = Math.min(window.devicePixelRatio || 1, 2);
  function resize() {
    VW = innerWidth; VH = innerHeight;
    canvas.width = off.width = VW * dpr; canvas.height = off.height = VH * dpr;
    canvas.style.width = VW + 'px'; canvas.style.height = VH + 'px';
    sm.width = Math.ceil(VW / 7); sm.height = Math.ceil(VH / 7);
    octx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize(); addEventListener('resize', resize);

  var mx = VW / 2, my = VH / 2, x = mx, y = my;
  var rx = mx, ry = my, hx = mx, hy = my, vx = 0, vy = 0, pts = [], wakeTimer = null;
  var ptrail = [], pdots = [], tilt = 0;
  var HOT = 'a, button, .chip, .like, .card img, [data-id], label';

  function ripple(px, py, pop) {
    var r = mk('div', 'cur-rip' + (pop ? ' pop' : ''), document.body);
    r.style.left = px + 'px'; r.style.top = py + 'px';
    setTimeout(function () { r.remove(); }, pop ? 750 : 520);
  }
  function hearts(px, py) {
    for (var i = 0; i < 4; i++) {
      var h = mk('span', 'cur-heart', document.body); h.textContent = '♥';
      h.style.left = (px - 6) + 'px'; h.style.top = (py - 10) + 'px';
      h.style.setProperty('--dx', ((i - 1.5) * 18) + 'px'); h.style.animationDelay = (i * 60) + 'ms';
      (function (el) { setTimeout(function () { el.remove(); }, 1100); })(h);
    }
  }
  function setMode(m, px, py) {
    mode = m;
    ['dora', 'neon', 'nobita', 'shizuka', 'pencil'].forEach(function (k) { document.body.classList.toggle('mode-' + k, k === m); });
    try { localStorage.setItem('cursorMode', m); } catch (e) {}
    pts = []; ptrail = []; pdots = []; tilt = 0; rx = hx = x = mx; ry = hy = y = my; vx = vy = 0;
    nob.classList.remove('awake', 'down'); shz.classList.remove('down'); pen.classList.remove('down');
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (px != null) ripple(px, py, true);
  }
  setMode(mode);

  addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; wrap.style.opacity = nob.style.opacity = shz.style.opacity = pen.style.opacity = ring.style.opacity = 1; });
  document.addEventListener('mouseover', function (e) {
    var hot = !!e.target.closest(HOT);
    wrap.classList.toggle('hot', hot); document.body.classList.toggle('ring-hot', hot);
  });
  document.addEventListener('mouseleave', function () { wrap.style.opacity = nob.style.opacity = shz.style.opacity = pen.style.opacity = ring.style.opacity = 0; });
  document.addEventListener('mousedown', function (e) {
    wrap.classList.add('down'); document.body.classList.add('ring-down');
    if (mode === 'dora') ripple(e.clientX, e.clientY);
    if (mode === 'shizuka') { shz.classList.add('down'); ripple(e.clientX, e.clientY); hearts(e.clientX, e.clientY); }
    if (mode === 'pencil') { pen.classList.add('down'); ripple(e.clientX, e.clientY); pdots.push({ x: e.clientX, y: e.clientY, t: performance.now() }); }
    if (mode === 'nobita') {              // Nobita wakes up and clicks with his hand
      clearTimeout(wakeTimer);
      nob.classList.add('awake', 'down');
      ripple(e.clientX, e.clientY);
    }
  });
  document.addEventListener('mouseup', function () {
    wrap.classList.remove('down'); document.body.classList.remove('ring-down'); nob.classList.remove('down'); shz.classList.remove('down'); pen.classList.remove('down');
    clearTimeout(wakeTimer);
    wakeTimer = setTimeout(function () { nob.classList.remove('awake'); }, 550);   // falls back asleep
  });

  // DOUBLE-CLICK on an empty part of the page = next cursor
  document.addEventListener('dblclick', function (e) {
    if (e.target.closest('a, button, input, textarea, label, .like, .chip')) return;
    var sel = window.getSelection && window.getSelection(); if (sel) sel.removeAllRanges();
    setMode(NEXT[mode], e.clientX, e.clientY);
  });

  function loop(now) {
    if (mode === 'dora') {
      x += (mx - x) * 0.6; y += (my - y) * 0.6;
      var flip = x > innerWidth - W - 8 ? -1 : 1;
      wrap.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + flip + ',1) translate(' + (-HX) + 'px,' + (-HY) + 'px)';
    } else if (mode === 'nobita') {
      x += (mx - x) * 0.6; y += (my - y) * 0.6;
      var f2 = x < 90 ? -1 : 1;           // turn around near the left edge so he stays on screen
      nob.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + f2 + ',1)';
    } else if (mode === 'shizuka') {
      x += (mx - x) * 0.6; y += (my - y) * 0.6;
      shz.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + (x < 90 ? -1 : 1) + ',1)';   // turns around near the left edge
    } else if (mode === 'pencil') {
      var ox = x; x += (mx - x) * 0.6; y += (my - y) * 0.6;
      var f4 = x > innerWidth - PW - 10 ? -1 : 1;
      tilt += (Math.max(-16, Math.min(16, (ox - x) * 1.6)) - tilt) * 0.15;       // leans as you move
      pen.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + f4 + ',1)';
      pt.style.transform = 'rotate(' + (tilt * f4) + 'deg)';
      var lp = ptrail[ptrail.length - 1];
      if (!lp || Math.hypot(x - lp.x, y - lp.y) > 1.5) ptrail.push({ x: x, y: y, t: now });
      while (ptrail.length && now - ptrail[0].t > PLIFE) ptrail.shift();
      while (pdots.length && now - pdots[0].t > PLIFE) pdots.shift();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (var j = 1; j < ptrail.length; j++) {                                    // the pencil line, fading away
        var q = ptrail[j], q0 = ptrail[j - 1], kk = 1 - (now - q.t) / PLIFE;
        if (kk <= 0) continue;
        ctx.strokeStyle = 'rgba(255,255,255,' + (kk * 0.55) + ')'; ctx.lineWidth = 4.6;
        ctx.beginPath(); ctx.moveTo(q0.x, q0.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        ctx.strokeStyle = 'rgba(45,45,58,' + (kk * 0.9) + ')'; ctx.lineWidth = 2.1;
        ctx.beginPath(); ctx.moveTo(q0.x, q0.y); ctx.lineTo(q.x, q.y); ctx.stroke();
      }
      pdots.forEach(function (d) {                                                 // a dot where you clicked
        var dk = 1 - (now - d.t) / PLIFE; if (dk <= 0) return;
        ctx.fillStyle = 'rgba(255,255,255,' + (dk * 0.6) + ')'; ctx.beginPath(); ctx.arc(d.x, d.y, 6.5, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(45,45,58,' + dk + ')'; ctx.beginPath(); ctx.arc(d.x, d.y, 4, 0, 7); ctx.fill();
      });
    } else {
      rx += (mx - rx) * 0.5; ry += (my - ry) * 0.5;
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px) translate(-50%,-50%)';
      vx = (vx + (mx - hx) * SPRING) * DAMP; vy = (vy + (my - hy) * SPRING) * DAMP;
      hx += vx; hy += vy;
      var sp = Math.hypot(vx, vy);
      if (sp > 0.25) pts.push({ x: hx, y: hy, t: now, s: Math.min(1, sp / 16) });
      while (pts.length && now - pts[0].t > LIFE) pts.shift();
      octx.clearRect(0, 0, VW, VH);
      var n = pts.length;
      if (n > 3) {
        octx.globalCompositeOperation = 'lighter'; octx.lineCap = 'round';
        var nx = [], ny = [], k = [], env = [], i;
        for (i = 0; i < n; i++) {
          var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
          var dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1;
          nx[i] = -dy / L; ny[i] = dx / L;
          k[i] = Math.max(0, 1 - (now - pts[i].t) / LIFE);
          env[i] = Math.sin(Math.PI * Math.min(1, Math.pow(k[i], 0.55))) * (0.55 + 0.45 * pts[i].s);
        }
        STRANDS.forEach(function (st) {
          var px, py;
          for (var i = 0; i < n; i++) {
            var o = env[i] * WIDTH * Math.sin(i * 0.16 + st.ph + now * 0.002);
            var xx = pts[i].x + nx[i] * o, yy = pts[i].y + ny[i] * o;
            if (i > 0 && k[i] > 0) {
              var al = Math.pow(k[i], 1.4), col = st.h + ',' + st.s + '%,' + st.l + '%,';
              octx.strokeStyle = 'hsla(' + col + (al * 0.2) + ')'; octx.lineWidth = 16; octx.beginPath(); octx.moveTo(px, py); octx.lineTo(xx, yy); octx.stroke();
              octx.strokeStyle = 'hsla(' + col + (al * 0.38) + ')'; octx.lineWidth = 5; octx.beginPath(); octx.moveTo(px, py); octx.lineTo(xx, yy); octx.stroke();
              octx.strokeStyle = 'hsla(' + col + (al * 0.95) + ')'; octx.lineWidth = 1.7; octx.beginPath(); octx.moveTo(px, py); octx.lineTo(xx, yy); octx.stroke();
            }
            px = xx; py = yy;
          }
        });
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (n > 3) {
        sctx.clearRect(0, 0, sm.width, sm.height);
        sctx.drawImage(off, 0, 0, sm.width, sm.height);
        ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(sm, 0, 0, canvas.width, canvas.height);
        ctx.drawImage(off, 0, 0);
      }
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();