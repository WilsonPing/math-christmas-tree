(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const els = {
    treeStage: $('tree-stage'),
    treeReveal: $('tree-reveal'),
    treeImg: $('tree-img'),
    starHotspot: $('star-hotspot'),
    canvas: $('fx-canvas'),
    btnLight: $('btn-light'),
    btnSnow: $('btn-snow'),
    btnAtmo: $('btn-atmo'),
    atmoLabel: $('atmo-label'),
    btnMusic: $('btn-music'),
    btnWallpaper: $('btn-wallpaper'),
    greetingModal: $('greeting-modal'),
    btnCloseCard: $('btn-close-card'),
    cardToDisplay: $('card-to-display'),
    cardFromDisplay: $('card-from-display'),
    cardPoem: $('card-poem'),
    cardFootnote: $('card-footnote'),
    inputTo: $('input-to'),
    inputFrom: $('input-from'),
    btnCopyLink: $('btn-copy-link'),
    btnCardFirework: $('btn-card-firework'),
    btnSeven: $('btn-seven'),
    sevenBubble: $('seven-bubble'),
    wallpaperModal: $('wallpaper-modal'),
    wpPreviewImg: $('wp-preview-img'),
    btnCloseWp: $('btn-close-wp'),
    btnCloseWp2: $('btn-close-wp-2'),
    toast: $('toast')
  };

  // ── State ──
  const ATMOSPHERES = [
    { key: 'classic', name: '经典纯黑', theme: '#020305' },
    { key: 'aurora', name: '极光夜空', theme: '#030914' },
    { key: 'candlelight', name: '暖金烛光', theme: '#0c0603' }
  ];

  const ANGELINE_PARAGRAPHS = [
    '这学期两篇大论文辛苦了，从一遍遍改结构到卡着字数核对细节，你真的很认真。',
    '用十六层公式和哈密顿方程搭了这棵树，算是把我最熟悉的东西，换成只属于你的圣诞灯。',
    '祝你圣诞快乐，接下来好好歇一歇，少点焦虑，稳稳拿到想要的 First Class，一直开心。'
  ];

  const UNIVERSAL_PARAGRAPHS = [
    '愿你的冬夜如 Stokes 定理般首尾相通，如完备空间般每一份奔赴皆有归处。',
    '十六层手写公式与漫天星尘，此刻在冬夜里为你收束成一束温暖的光。',
    '祝你圣诞快乐，新的一年少些烦恼，一切顺遂，平安喜乐。'
  ];

  const state = {
    atmoIdx: 0,
    musicPlaying: false,
    lightingRaf: null,
    motionBound: false,
    lastShakeAt: 0,
    sevenTimer: null,
    toastTimer: null,
    toParam: '',
    fromParam: ''
  };

  // ── Toast & Clipboard ──
  function showToast(msg, ms) {
    els.toast.textContent = msg;
    els.toast.classList.remove('hidden');
    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      els.toast.classList.add('hidden');
    }, ms || 2400);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {}
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function escHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  // ── Greeting Card Personalization (?to=...&from=...) & Seven Easter Egg ──
  function isAngelineRecipient(name) {
    const t = String(name || '').trim();
    if (!t) return true;
    return /^(宁宁|angeline|ningning|宁宁（angeline）|宁宁\(angeline\))$/i.test(t);
  }

  function renderGreetingCard() {
    const rawTo = state.toParam.trim();
    const rawFrom = state.fromParam.trim();
    const isAngeline = isAngelineRecipient(rawTo);

    els.cardToDisplay.textContent = rawTo || '宁宁（Angeline）';
    els.cardFromDisplay.textContent = rawFrom || 'Wilson';

    const paragraphs = isAngeline ? ANGELINE_PARAGRAPHS : UNIVERSAL_PARAGRAPHS;
    els.cardPoem.innerHTML = paragraphs.map((p) => `<p>${escHtml(p)}</p>`).join('');
    els.cardFootnote.textContent = isAngeline
      ? 'Merry Christmas, Angeline — no deadlines tonight.'
      : 'May every winter path converge in warmth, peace & starlight.';
  }

  function initUrlPersonalization() {
    const params = new URLSearchParams(window.location.search);
    const to = (params.get('to') || '').trim().slice(0, 24);
    const from = (params.get('from') || '').trim().slice(0, 24);
    state.toParam = to;
    state.fromParam = from;
    els.inputTo.value = to;
    els.inputFrom.value = from;
    renderGreetingCard();

    if (to) {
      document.title = `To ${to} · 数学公式圣诞树`;
    }
  }

  function buildShareUrl() {
    const url = new URL(window.location.href);
    url.search = '';
    const to = els.inputTo.value.trim();
    const from = els.inputFrom.value.trim();
    if (to) url.searchParams.set('to', to);
    if (from && from !== 'Wilson') url.searchParams.set('from', from);
    else if (to && from) url.searchParams.set('from', from);
    return url.toString();
  }

  function triggerSevenBubble() {
    els.sevenBubble.classList.add('show');
    if (state.sevenTimer) clearTimeout(state.sevenTimer);
    state.sevenTimer = setTimeout(() => {
      els.sevenBubble.classList.remove('show');
    }, 2800);

    // Subtle champagne-gold micro-sparkles around the Westie icon
    const r = els.btnSeven.getBoundingClientRect();
    spawnSparkleBurst(r.left + r.width / 2, r.top + r.height / 2, 12, ['#ffe6a3', '#f5d078', '#ffffff']);
  }

  // ═══════════════════════════════════════════════════════════
  // ── 60fps Glass Snow Globe + Stardust + Multi-Wave Fireworks
  // ═══════════════════════════════════════════════════════════
  const ctx = els.canvas.getContext('2d');
  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const snowflakes = [];
  const sparks = [];
  let swirlEnergy = 0; // 0 .. 1.8
  let swirlDir = 1;
  let pointerWindX = 0;
  let pointerWindY = 0;
  let lastPtr = { x: 0, y: 0, t: 0, active: false };
  let trailAcc = 0;

  function resizeCanvas() {
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    els.canvas.width = Math.round(viewW * dpr);
    els.canvas.height = Math.round(viewH * dpr);
    els.canvas.style.width = `${viewW}px`;
    els.canvas.style.height = `${viewH}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createSnowflake(randomY) {
    // 3 depth layers: 0 = far, 1 = mid, 2 = near
    const depthRoll = Math.random();
    const layer = depthRoll < 0.48 ? 0 : depthRoll < 0.84 ? 1 : 2;
    const radius = layer === 0 ? 0.9 + Math.random() * 1.0 : layer === 1 ? 1.8 + Math.random() * 1.4 : 2.8 + Math.random() * 2.1;
    const baseVy = layer === 0 ? 0.32 + Math.random() * 0.25 : layer === 1 ? 0.65 + Math.random() * 0.45 : 1.05 + Math.random() * 0.65;
    const alpha = layer === 0 ? 0.28 + Math.random() * 0.24 : layer === 1 ? 0.48 + Math.random() * 0.28 : 0.72 + Math.random() * 0.25;
    return {
      x: Math.random() * viewW,
      y: randomY ? Math.random() * viewH : -10 - Math.random() * 30,
      vx: (Math.random() - 0.5) * 0.35,
      vy: baseVy,
      baseVy,
      r: radius,
      layer,
      alpha,
      phase: Math.random() * Math.PI * 2,
      phaseSpeed: 0.012 + Math.random() * 0.02
    };
  }

  function initSnowflakes() {
    snowflakes.length = 0;
    const count = viewW < 600 ? 96 : 138;
    for (let i = 0; i < count; i++) {
      snowflakes.push(createSnowflake(true));
    }
  }

  function shakeSnowGlobe(intensity) {
    const power = Math.min(1.6, Math.max(0.55, intensity || 1.0));
    swirlEnergy = Math.min(1.85, swirlEnergy + power);
    swirlDir = Math.random() < 0.5 ? 1 : -1;

    const cx = viewW * 0.5;
    const cy = viewH * 0.46;
    for (const f of snowflakes) {
      const dx = f.x - cx;
      const dy = f.y - cy;
      const dist = Math.hypot(dx, dy) + 30;
      const depthBoost = 0.65 + f.layer * 0.38;
      // Tangential vortex + upward snow-globe lift
      f.vx += ((-dy / dist) * 5.2 * swirlDir + (Math.random() - 0.5) * 4.5) * power * depthBoost;
      f.vy += ((dx / dist) * 2.4 * swirlDir - (3.2 + Math.random() * 3.8)) * power * depthBoost;
    }

    // Add shimmering snow-globe crystal dust burst
    for (let i = 0; i < 24; i++) {
      sparks.push({
        x: Math.random() * viewW,
        y: Math.random() * viewH * 0.85,
        vx: (Math.random() - 0.5) * 3.2 * power,
        vy: -1.4 - Math.random() * 2.4 * power,
        r: 1.2 + Math.random() * 1.8,
        life: 1,
        decay: 0.012 + Math.random() * 0.012,
        color: Math.random() < 0.55 ? '#ffffff' : '#ffe6a3',
        gravity: 0.025,
        kind: 'dust'
      });
    }
  }

  function spawnSparkleBurst(x, y, count, palette) {
    const colors = palette || ['#ffe6a3', '#f5d078', '#5eead4', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.38;
      const speed = 1.2 + Math.random() * 3.4;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.4,
        r: 1.3 + Math.random() * 1.9,
        life: 1,
        decay: 0.018 + Math.random() * 0.016,
        color: colors[i % colors.length],
        gravity: 0.04,
        kind: 'star'
      });
    }
  }

  function spawnFireworkWave(x, y, count, speedScale) {
    const colors = ['#ffe6a3', '#f5c451', '#fbbf24', '#5eead4', '#34d399', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (1.6 + Math.random() * 4.8) * (speedScale || 1);
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.9,
        r: 1.4 + Math.random() * 2.4,
        life: 1,
        decay: 0.011 + Math.random() * 0.012,
        color: colors[Math.floor(Math.random() * colors.length)],
        gravity: 0.052,
        kind: 'firework'
      });
    }
  }

  function getStarScreenPos() {
    const r = els.starHotspot.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  function launchStarFireworks() {
    const pos = getStarScreenPos();
    els.starHotspot.classList.remove('star-flash');
    void els.starHotspot.offsetWidth;
    els.starHotspot.classList.add('star-flash');

    spawnFireworkWave(pos.x, pos.y, 44, 1.05);
    setTimeout(() => {
      const p2 = getStarScreenPos();
      spawnFireworkWave(p2.x - 16, p2.y - 10, 34, 0.92);
    }, 240);
    setTimeout(() => {
      const p3 = getStarScreenPos();
      spawnFireworkWave(p3.x + 18, p3.y - 6, 36, 1.12);
    }, 520);
  }

  function spawnTrailDust(x, y) {
    if (sparks.length > 260) return;
    sparks.push({
      x: x + (Math.random() - 0.5) * 6,
      y: y + (Math.random() - 0.5) * 6,
      vx: (Math.random() - 0.5) * 0.6,
      vy: 0.2 + Math.random() * 0.5,
      r: 0.9 + Math.random() * 1.4,
      life: 0.95,
      decay: 0.032 + Math.random() * 0.02,
      color: Math.random() < 0.65 ? '#ffe6a3' : '#5eead4',
      gravity: 0.01,
      kind: 'dust'
    });
  }

  function getSnowColor() {
    const key = ATMOSPHERES[state.atmoIdx].key;
    if (key === 'aurora') return '224, 250, 255';
    if (key === 'candlelight') return '255, 244, 222';
    return '246, 249, 255';
  }

  function drawStarGlyph(x, y, r, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = r * 4;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    // Crisp 4-point cross sparkle
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(0.7, r * 0.45);
    ctx.beginPath();
    ctx.moveTo(x - r * 2.5, y);
    ctx.lineTo(x + r * 2.5, y);
    ctx.moveTo(x, y - r * 2.5);
    ctx.lineTo(x, y + r * 2.5);
    ctx.stroke();
    ctx.restore();
  }

  function tickFx() {
    ctx.clearRect(0, 0, viewW, viewH);

    // Smooth decay of snow-globe swirl & pointer gust
    swirlEnergy *= 0.968;
    if (swirlEnergy < 0.005) swirlEnergy = 0;
    pointerWindX *= 0.92;
    pointerWindY *= 0.92;

    const snowRgb = getSnowColor();
    const cx = viewW * 0.5;
    const cy = viewH * 0.46;

    for (let i = 0; i < snowflakes.length; i++) {
      const f = snowflakes[i];
      f.phase += f.phaseSpeed;

      // Gentle sinusoidal drift + snow-globe swirl vortex
      const driftX = Math.sin(f.phase) * (0.28 + f.layer * 0.14);
      if (swirlEnergy > 0.02) {
        const dx = f.x - cx;
        const dy = f.y - cy;
        const dist = Math.hypot(dx, dy) + 60;
        f.vx += (-dy / dist) * swirlEnergy * 0.16 * swirlDir;
        f.vy += (dx / dist) * swirlEnergy * 0.05 * swirlDir;
      }

      // Smoothly return velocity back toward tranquil terminal fall
      f.vx += (driftX + pointerWindX * (0.4 + f.layer * 0.35) - f.vx) * 0.045;
      f.vy += (f.baseVy + pointerWindY * 0.2 - f.vy) * 0.032;

      f.x += f.vx;
      f.y += f.vy;

      // Wrap seamlessly around viewport
      if (f.y > viewH + 16) {
        f.y = -12;
        f.x = Math.random() * viewW;
        f.vy = f.baseVy;
      } else if (f.y < -36) {
        f.y = viewH + 8;
      }
      if (f.x < -16) f.x = viewW + 12;
      else if (f.x > viewW + 16) f.x = -12;

      ctx.beginPath();
      if (f.layer === 2) {
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.8);
        grad.addColorStop(0, `rgba(${snowRgb}, ${f.alpha})`);
        grad.addColorStop(0.55, `rgba(${snowRgb}, ${f.alpha * 0.45})`);
        grad.addColorStop(1, `rgba(${snowRgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.arc(f.x, f.y, f.r * 1.8, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(${snowRgb}, ${f.alpha})`;
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Sparks (fireworks, tap starbursts, pointer stardust)
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.vx *= 0.972;
      s.vy = s.vy * 0.972 + s.gravity;
      s.x += s.vx;
      s.y += s.vy;
      s.life -= s.decay;

      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }

      const twinkle = 0.72 + 0.28 * Math.sin(s.life * 26);
      const alpha = Math.max(0, Math.min(1, s.life * twinkle));
      if (s.kind === 'star' || (s.kind === 'firework' && s.r > 2.0)) {
        drawStarGlyph(s.x, s.y, s.r * (0.55 + 0.45 * s.life), s.color, alpha);
      } else {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = s.r * 3.5;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * (0.5 + 0.5 * s.life), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    requestAnimationFrame(tickFx);
  }

  // ── 16-Tier Top-to-Bottom Illumination Ceremony ──
  function runIllumination(withStarSparks) {
    if (state.lightingRaf) cancelAnimationFrame(state.lightingRaf);
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      els.treeReveal.classList.remove('is-lighting');
      els.treeReveal.style.setProperty('--reveal-pct', '100%');
      return;
    }

    const totalMs = 2550;
    const starHoldMs = 360;
    const startTime = performance.now();
    let lastTierSpark = -1;

    els.treeReveal.classList.add('is-lighting');
    els.treeReveal.style.setProperty('--reveal-pct', '15.5%');

    els.starHotspot.classList.remove('star-flash');
    void els.starHotspot.offsetWidth;
    els.starHotspot.classList.add('star-flash');

    if (withStarSparks) {
      const sp = getStarScreenPos();
      spawnSparkleBurst(sp.x, sp.y, 18, ['#ffe6a3', '#f5d078', '#ffffff']);
    }

    function step(now) {
      const elapsed = now - startTime;
      if (elapsed < starHoldMs) {
        els.treeReveal.style.setProperty('--reveal-pct', '15.5%');
        state.lightingRaf = requestAnimationFrame(step);
        return;
      }

      const t = Math.min(1, (elapsed - starHoldMs) / (totalMs - starHoldMs));
      // Smooth ease with subtle 16-tier cadence across formulas (16% -> 85%) then Merry Christmas (85% -> 100%)
      const eased = 1 - Math.pow(1 - t, 2.15);
      const pct = 15.5 + eased * 84.5;
      els.treeReveal.style.setProperty('--reveal-pct', `${pct.toFixed(2)}%`);

      // Emit delicate stardust specks as each of the 16 tiers illuminates
      const tier = Math.floor(eased * 16);
      if (tier > lastTierSpark && tier < 16) {
        lastTierSpark = tier;
        const rect = els.treeStage.getBoundingClientRect();
        const yPos = rect.top + (pct / 100) * rect.height;
        const spread = (0.08 + (tier / 16) * 0.4) * rect.width;
        const xPos = rect.left + rect.width * 0.5 + (Math.random() - 0.5) * 2 * spread;
        spawnSparkleBurst(xPos, yPos, 3, ['#5eead4', '#ffe6a3', '#ffffff']);
      }

      if (t < 1) {
        state.lightingRaf = requestAnimationFrame(step);
      } else {
        els.treeReveal.style.setProperty('--reveal-pct', '100%');
        els.treeReveal.classList.remove('is-lighting');
        state.lightingRaf = null;
      }
    }

    state.lightingRaf = requestAnimationFrame(step);
  }

  // ── Atmosphere Switcher ──
  function cycleAtmosphere() {
    state.atmoIdx = (state.atmoIdx + 1) % ATMOSPHERES.length;
    const atmo = ATMOSPHERES[state.atmoIdx];
    document.body.setAttribute('data-atmosphere', atmo.key);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', atmo.theme);
    els.atmoLabel.textContent = atmo.name.slice(0, 2);
    showToast(`氛围已切换 · ${atmo.name}`, 1800);
  }

  // ═══════════════════════════════════════════════════════════
  // ── Crystal Music Box (Web Audio API · We Wish You a Merry Christmas)
  // ═══════════════════════════════════════════════════════════
  const NOTE_FREQ = {
    D4: 293.66, E4: 329.63, Fs4: 369.99, G4: 392.0, A4: 440.0, B4: 493.88,
    C5: 523.25, Cs5: 554.37, D5: 587.33, E5: 659.25, Fs5: 739.99, G5: 783.99, A5: 880.0,
    G3: 196.0, B3: 246.94, C4: 261.63, A3: 220.0, D3: 146.83
  };

  // [melodyNote, beats, harmonyNote] in 3/4 time (G major)
  const MERRY_SCORE = [
    ['D5', 1, null],
    ['G5', 1, 'G3'], ['G5', 0.5, null], ['A5', 0.5, null], ['G5', 0.5, null], ['Fs5', 0.5, null],
    ['E5', 1, 'C4'], ['E5', 1, null], ['E5', 1, 'G4'],
    ['A5', 1, 'A3'], ['A5', 0.5, null], ['B4', 0.5, null], ['A5', 0.5, null], ['G5', 0.5, null],
    ['Fs5', 1, 'D4'], ['D5', 1, null], ['D5', 1, 'A4'],
    ['B4', 1, 'G3'], ['B4', 0.5, null], ['C5', 0.5, null], ['B4', 0.5, null], ['A4', 0.5, null],
    ['G4', 1, 'E4'], ['E4', 1, null], ['D4', 0.5, null], ['D4', 0.5, null],
    ['E4', 1, 'C4'], ['A4', 1, 'D4'], ['Fs4', 1, 'D4'],
    ['G4', 2, 'G3'], ['D5', 1, 'B3'],

    // "Good tidings we bring..."
    ['G5', 1, 'G3'], ['G5', 1, 'B3'], ['G5', 1, 'D4'],
    ['Fs5', 2, 'D4'], ['Fs5', 1, 'A3'],
    ['G5', 1, 'E4'], ['Fs5', 1, 'B3'], ['E5', 1, 'G4'],
    ['D5', 2, 'D4'], ['A5', 1, 'Fs4'],
    ['B4', 1, 'G3'], ['A5', 0.5, null], ['A5', 0.5, null], ['G5', 0.5, null], ['G5', 0.5, null],
    ['D5', 1, 'C4'], ['D4', 1, null], ['D4', 0.5, null], ['D4', 0.5, null],
    ['E4', 1, 'C4'], ['A4', 1, 'D4'], ['Fs4', 1, 'D4'],
    ['G4', 3, 'G3']
  ];

  // Fix octave for "We wish you a Merry Christmas" line 3 (B5/C6 would be high; keep crystal sweet in G4-A5 range!)
  MERRY_SCORE[12] = ['A5', 1, 'A3'];
  MERRY_SCORE[13] = ['A5', 0.5, null];
  MERRY_SCORE[14] = ['G5', 0.5, null];
  MERRY_SCORE[15] = ['Fs5', 0.5, null];
  MERRY_SCORE[16] = ['E5', 0.5, null];

  // Clean, faithful traditional G-major melody (D4 -> G4 -> A4 -> B4 -> C5 -> D5 -> E5 -> Fs5 -> G5)
  const TRADITIONAL_SCORE = [
    ['D4', 1, null],
    ['G4', 1, 'G3'], ['G4', 0.5, null], ['A4', 0.5, null], ['G4', 0.5, null], ['Fs4', 0.5, null],
    ['E4', 1, 'C4'], ['E4', 1, null], ['E4', 1, 'C4'],
    ['A4', 1, 'A3'], ['A4', 0.5, null], ['B4', 0.5, null], ['A4', 0.5, null], ['G4', 0.5, null],
    ['Fs4', 1, 'D4'], ['D4', 1, null], ['D4', 1, 'D4'],
    ['B4', 1, 'G3'], ['B4', 0.5, null], ['C5', 0.5, null], ['B4', 0.5, null], ['A4', 0.5, null],
    ['G4', 1, 'E4'], ['E4', 1, null], ['D4', 0.5, null], ['D4', 0.5, null],
    ['E4', 1, 'C4'], ['A4', 1, 'D4'], ['Fs4', 1, 'D4'],
    ['G4', 2, 'G3'], ['D4', 1, 'B3'],

    // Good tidings we bring...
    ['G4', 1, 'G3'], ['G4', 1, 'B3'], ['G4', 1, 'D4'],
    ['Fs4', 2, 'D4'], ['Fs4', 1, 'A3'],
    ['G4', 1, 'E4'], ['Fs4', 1, 'B3'], ['E4', 1, 'G3'],
    ['D4', 2, 'D4'], ['A4', 1, 'Fs4'],
    ['B4', 1, 'G3'], ['A4', 1, 'D4'], ['G4', 1, 'B3'],
    ['D5', 1, 'G3'], ['D4', 1, null], ['D4', 0.5, null], ['D4', 0.5, null],
    ['E4', 1, 'C4'], ['A4', 1, 'D4'], ['Fs4', 1, 'D4'],
    ['G4', 3, 'G3']
  ];

  let audioCtx = null;
  let masterGain = null;
  let musicStepIdx = 0;
  let musicTimer = null;

  function ensureAudioContext() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.42;

      // Subtle crystal music-box echo tail
      const delay = audioCtx.createDelay();
      delay.delayTime.value = 0.24;
      const fb = audioCtx.createGain();
      fb.gain.value = 0.22;
      const wet = audioCtx.createGain();
      wet.gain.value = 0.28;

      masterGain.connect(audioCtx.destination);
      masterGain.connect(delay);
      delay.connect(fb);
      fb.connect(delay);
      delay.connect(wet);
      wet.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playMusicBoxTone(freq, durationSec, volume, octaveShift) {
    if (!audioCtx || !masterGain || !freq) return;
    const now = audioCtx.currentTime;
    const f = freq * (octaveShift || 2); // +1 octave for sparkling music-box register

    // Fundamental crystal chime
    const osc1 = audioCtx.createOscillator();
    const g1 = audioCtx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(f, now);

    // Delicate metallic celesta overtone
    const osc2 = audioCtx.createOscillator();
    const g2 = audioCtx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(f * 2.0, now);

    const gMain = audioCtx.createGain();
    gMain.gain.setValueAtTime(0.0001, now);
    gMain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gMain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.55, durationSec * 1.9));

    g1.gain.value = 0.85;
    g2.gain.value = 0.14;

    osc1.connect(g1);
    osc2.connect(g2);
    g1.connect(gMain);
    g2.connect(gMain);
    gMain.connect(masterGain);

    const stopAt = now + Math.max(0.6, durationSec * 2.0);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
  }

  function scheduleNextMusicNote() {
    if (!state.musicPlaying) return;
    const beatMs = 430; // ~140 BPM waltz feel
    const [mel, beats, harm] = TRADITIONAL_SCORE[musicStepIdx];
    const durSec = (beats * beatMs) / 1000;

    if (mel && NOTE_FREQ[mel]) {
      playMusicBoxTone(NOTE_FREQ[mel], durSec, 0.34, 2);
    }
    if (harm && NOTE_FREQ[harm]) {
      playMusicBoxTone(NOTE_FREQ[harm], durSec * 1.2, 0.16, 1);
    }

    musicStepIdx = (musicStepIdx + 1) % TRADITIONAL_SCORE.length;
    musicTimer = setTimeout(scheduleNextMusicNote, beats * beatMs);
  }

  function toggleMusicBox() {
    if (state.musicPlaying) {
      state.musicPlaying = false;
      if (musicTimer) clearTimeout(musicTimer);
      musicTimer = null;
      els.btnMusic.classList.remove('active', 'playing');
      els.btnMusic.setAttribute('aria-pressed', 'false');
      showToast('八音盒已暂停', 1400);
    } else {
      const ctxReady = ensureAudioContext();
      if (!ctxReady) {
        showToast('当前浏览器不支持音频合成');
        return;
      }
      state.musicPlaying = true;
      musicStepIdx = 0;
      els.btnMusic.classList.add('active', 'playing');
      els.btnMusic.setAttribute('aria-pressed', 'true');
      scheduleNextMusicNote();
      showToast('♪ 水晶八音盒 · We Wish You a Merry Christmas', 2200);
    }
  }

  // ── DeviceMotion Shake Support (iOS 13+ compatible) ──
  function handleDeviceMotion(ev) {
    const acc = ev.accelerationIncludingGravity || ev.acceleration;
    if (!acc) return;
    const mag = Math.hypot(acc.x || 0, acc.y || 0, acc.z || 0);
    const now = Date.now();
    if (mag > 19.5 && now - state.lastShakeAt > 900) {
      state.lastShakeAt = now;
      shakeSnowGlobe(1.15);
    }
  }

  function bindDeviceMotion() {
    if (state.motionBound) return;
    state.motionBound = true;
    window.addEventListener('devicemotion', handleDeviceMotion, { passive: true });
  }

  async function handleSnowButtonClick() {
    // Request iOS 13+ DeviceMotion permission inside user gesture if needed
    const isMobileDevice = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || '');
    if (
      typeof window.DeviceMotionEvent !== 'undefined' &&
      typeof window.DeviceMotionEvent.requestPermission === 'function' &&
      !state.motionBound
    ) {
      try {
        const res = await window.DeviceMotionEvent.requestPermission();
        if (res === 'granted') {
          bindDeviceMotion();
          if (isMobileDevice) showToast('已开启手机摇一摇 · 漫天飞雪来啦', 2200);
        }
      } catch (_) {}
    } else if ('DeviceMotionEvent' in window && !state.motionBound) {
      bindDeviceMotion();
    }
    shakeSnowGlobe(1.2);
  }

  // ── 4K Wallpaper Save (Desktop Direct Download / WeChat & Mobile Long-Press Preview) ──
  function isRestrictedDownloadEnv() {
    const ua = navigator.userAgent || '';
    const isInApp = /MicroMessenger|QQ\/|Weibo|DingTalk/i.test(ua);
    const isIOS = /iPhone|iPad|iPod/i.test(ua);
    return isInApp || isIOS;
  }

  function openWallpaperModal() {
    if (!els.wpPreviewImg.getAttribute('src')) {
      els.wpPreviewImg.src = 'assets/tree-4k.png';
    }
    els.wallpaperModal.classList.remove('hidden');
  }

  function handleWallpaperClick() {
    if (isRestrictedDownloadEnv()) {
      openWallpaperModal();
      return;
    }
    const a = document.createElement('a');
    a.href = 'assets/tree-4k.png';
    a.download = 'math-christmas-tree-4k.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('已开始下载 4K 超清壁纸 (2160 × 3840)', 2600);
  }

  // ── Pointer Interactions (Swirl Velocity, Stardust Trail, Blank-Space Tap Starburst) ──
  function onPointerMove(ev) {
    const now = performance.now();
    const x = ev.clientX;
    const y = ev.clientY;
    if (lastPtr.active) {
      const dt = Math.max(8, now - lastPtr.t);
      const dx = x - lastPtr.x;
      const dy = y - lastPtr.y;
      const speed = Math.hypot(dx, dy) / dt; // px/ms

      // Fast swipe whips up snow-globe flurry!
      if (speed > 0.9) {
        const gust = Math.min(1.1, (speed - 0.8) * 0.45);
        pointerWindX = Math.max(-7, Math.min(7, pointerWindX + dx * 0.08));
        pointerWindY = Math.max(-4, Math.min(4, pointerWindY + dy * 0.04));
        swirlEnergy = Math.min(1.5, swirlEnergy + gust * 0.14);
        swirlDir = dx >= 0 ? 1 : -1;
      }

      trailAcc += Math.hypot(dx, dy);
      if (trailAcc > 16) {
        trailAcc = 0;
        spawnTrailDust(x, y);
      }
    }
    lastPtr = { x, y, t: now, active: true };
  }

  function onStageClick(ev) {
    // Ignore clicks on buttons, modals, or the star hotspot
    if (
      ev.target.closest('.dock') ||
      ev.target.closest('#star-hotspot') ||
      ev.target.closest('.greeting-card') ||
      ev.target.closest('.wallpaper-card')
    ) {
      return;
    }
    if (!els.greetingModal.classList.contains('hidden') || !els.wallpaperModal.classList.contains('hidden')) {
      return;
    }
    spawnSparkleBurst(ev.clientX, ev.clientY, 16, ['#ffe6a3', '#5eead4', '#f5d078', '#ffffff']);
  }

  // ── Event Binding ──
  function bindEvents() {
    window.addEventListener('resize', () => {
      resizeCanvas();
      if (snowflakes.length < (viewW < 600 ? 85 : 120)) initSnowflakes();
    });

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', () => { lastPtr.active = false; }, { passive: true });
    document.addEventListener('click', onStageClick);

    // Tree-Top Star -> Fireworks + Hidden Black-Gold Greeting Card
    els.starHotspot.addEventListener('click', (ev) => {
      ev.stopPropagation();
      launchStarFireworks();
      setTimeout(() => {
        els.greetingModal.classList.remove('hidden');
      }, 260);
    });

    // Greeting Card Controls
    els.btnCloseCard.addEventListener('click', () => {
      els.greetingModal.classList.add('hidden');
      els.sevenBubble.classList.remove('show');
    });
    els.greetingModal.addEventListener('click', (ev) => {
      if (ev.target === els.greetingModal) {
        els.greetingModal.classList.add('hidden');
        els.sevenBubble.classList.remove('show');
      }
    });

    els.inputTo.addEventListener('input', () => {
      state.toParam = els.inputTo.value;
      renderGreetingCard();
    });
    els.inputFrom.addEventListener('input', () => {
      state.fromParam = els.inputFrom.value;
      renderGreetingCard();
    });

    els.btnCopyLink.addEventListener('click', async () => {
      const shareUrl = buildShareUrl();
      const ok = await copyText(shareUrl);
      const who = els.inputTo.value.trim() || '宁宁（Angeline）';
      showToast(ok ? `已复制给 ${who} 的专属链接，发去微信吧` : '复制失败，请手动复制地址栏链接', 2600);
    });

    els.btnCardFirework.addEventListener('click', () => {
      launchStarFireworks();
      const cx = viewW * 0.5;
      const cy = viewH * 0.24;
      spawnFireworkWave(cx, cy, 42, 1.1);
    });

    // Mini Westie Seven Easter Egg
    els.btnSeven.addEventListener('click', (ev) => {
      ev.stopPropagation();
      triggerSevenBubble();
    });

    // Bottom Dock Buttons
    els.btnLight.addEventListener('click', () => {
      runIllumination(true);
    });
    els.btnSnow.addEventListener('click', () => {
      void handleSnowButtonClick();
    });
    els.btnAtmo.addEventListener('click', cycleAtmosphere);
    els.btnMusic.addEventListener('click', toggleMusicBox);
    els.btnWallpaper.addEventListener('click', handleWallpaperClick);

    // 4K Wallpaper Modal
    const closeWp = () => els.wallpaperModal.classList.add('hidden');
    els.btnCloseWp.addEventListener('click', closeWp);
    els.btnCloseWp2.addEventListener('click', closeWp);
    els.wallpaperModal.addEventListener('click', (ev) => {
      if (ev.target === els.wallpaperModal) closeWp();
    });

    // Escape closes active modal
    document.addEventListener('keydown', (ev) => {
      if (ev.key !== 'Escape') return;
      if (!els.greetingModal.classList.contains('hidden')) {
        els.greetingModal.classList.add('hidden');
        els.sevenBubble.classList.remove('show');
      } else if (!els.wallpaperModal.classList.contains('hidden')) {
        closeWp();
      }
    });

    // Auto-bind devicemotion on non-iOS devices that don't require permission prompt
    if (
      typeof window.DeviceMotionEvent !== 'undefined' &&
      typeof window.DeviceMotionEvent.requestPermission !== 'function'
    ) {
      bindDeviceMotion();
    }
  }

  // ── Bootstrap ──
  function init() {
    initUrlPersonalization();
    resizeCanvas();
    initSnowflakes();
    bindEvents();
    requestAnimationFrame(tickFx);

    // Start top-to-bottom illumination as soon as image is ready (with 450ms safety fallback so it never stays dark)
    let started = false;
    const startReveal = () => {
      if (started) return;
      started = true;
      runIllumination(false);
    };

    if (els.treeImg.complete && els.treeImg.naturalWidth > 0) {
      startReveal();
    } else {
      els.treeImg.addEventListener('load', startReveal, { once: true });
      els.treeImg.addEventListener('error', startReveal, { once: true });
      setTimeout(startReveal, 450);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
