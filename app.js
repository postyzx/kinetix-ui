'use strict';

/* ============================================================================
   Kinetix UI — Interactive Motion Lab & Token Studio Engine
   - 4 Live CSS Custom Property Theme Palettes + Token Export
   - 6 Zero-Dependency Interactive Micro-Interactions + 1-Click Code Copy
   - High-DPI Draggable Cubic-Bezier Canvas Editor & Physics Synchronizer
   ============================================================================ */

(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  async function copyToClipboard(text, label) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    spawnToast({
      type: 'info',
      title: `Copied ${label}`,
      body: 'Standalone snippet is ready on your clipboard.',
    });
  }

  // ==========================================================================
  // THEME PALETTE ENGINE & LIVE TOKEN INSPECTOR
  // ==========================================================================
  const THEME_LABELS = {
    obsidian: 'OBSIDIAN STUDIO',
    alabaster: 'ALABASTER LIGHT',
    cobalt: 'COBALT TECH',
    forest: 'FOREST INK',
  };

  const INSPECTED_TOKENS = [
    '--kx-bg',
    '--kx-surface',
    '--kx-surface-2',
    '--kx-ink',
    '--kx-ink-muted',
    '--kx-accent',
  ];

  function getActiveTokens() {
    const cs = getComputedStyle(document.documentElement);
    return INSPECTED_TOKENS.map((name) => ({
      name,
      value: cs.getPropertyValue(name).trim(),
    }));
  }

  function renderTokenSwatches() {
    const tokens = getActiveTokens();
    const list = $('#token-swatch-list');
    list.innerHTML = tokens
      .map(
        (t) => `
      <div class="token-row" data-copy-token="${t.name}: ${t.value};" title="Click to copy CSS declaration">
        <span class="token-chip" style="background:${t.value}"></span>
        <span class="token-meta">
          <span class="token-name">${t.name}</span>
          <span class="token-val">${t.value}</span>
        </span>
      </div>`
      )
      .join('');

    $$('.token-row', list).forEach((row) => {
      row.addEventListener('click', () => copyToClipboard(row.dataset.copyToken, 'CSS Token'));
    });
  }

  function setTheme(themeId) {
    if (!THEME_LABELS[themeId]) return;
    document.documentElement.setAttribute('data-theme', themeId);
    localStorage.setItem('kinetix-theme', themeId);
    $('#active-theme-label').textContent = THEME_LABELS[themeId];
    $$('.palette-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.themePick === themeId);
    });
    requestAnimationFrame(() => {
      renderTokenSwatches();
      drawBezierCanvas();
    });
  }

  $$('.palette-btn').forEach((btn) => {
    btn.addEventListener('click', () => setTheme(btn.dataset.themePick));
  });

  $('#btn-copy-tokens').addEventListener('click', () => {
    const theme = document.documentElement.getAttribute('data-theme') || 'obsidian';
    const tokens = getActiveTokens();
    const block = [
      `/* Kinetix UI — ${THEME_LABELS[theme]} Palette */`,
      ':root {',
      ...tokens.map((t) => `  ${t.name}: ${t.value};`),
      '  --kx-ease-spring: cubic-bezier(0.22, 1.36, 0.36, 1);',
      '  --kx-ease-expo: cubic-bezier(0.16, 1, 0.3, 1);',
      '}',
    ].join('\n');
    copyToClipboard(block, `${THEME_LABELS[theme]} :root CSS`);
  });

  // ==========================================================================
  // SPECIMEN 01: MAGNETIC CURSOR BUTTON
  // ==========================================================================
  let magStrength = 0.32;
  const magSlider = $('#mag-strength');
  const magReadout = $('#mag-strength-val');
  const magTelemetry = $('#mag-telemetry');

  magSlider.addEventListener('input', (e) => {
    magStrength = Number(e.target.value) / 100;
    magReadout.textContent = magStrength.toFixed(2);
  });

  $$('[data-magnetic]').forEach((btn) => {
    const inner = $('.mag-inner', btn);
    const state = { tx: 0, ty: 0, cx: 0, cy: 0, raf: null };

    function animate() {
      state.cx += (state.tx - state.cx) * 0.18;
      state.cy += (state.ty - state.cy) * 0.18;
      btn.style.transform = `translate3d(${state.cx.toFixed(2)}px, ${state.cy.toFixed(2)}px, 0)`;
      if (inner) {
        inner.style.transform = `translate3d(${(state.cx * 0.45).toFixed(2)}px, ${(state.cy * 0.45).toFixed(2)}px, 0)`;
      }
      if (Math.abs(state.tx - state.cx) > 0.05 || Math.abs(state.ty - state.cy) > 0.05) {
        state.raf = requestAnimationFrame(animate);
      } else {
        state.raf = null;
      }
    }

    function kick() {
      if (!state.raf) state.raf = requestAnimationFrame(animate);
    }

    btn.addEventListener('pointermove', (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * magStrength;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * magStrength;
      state.tx = dx;
      state.ty = dy;
      magTelemetry.textContent = `dx: ${dx.toFixed(1)} · dy: ${dy.toFixed(1)}`;
      kick();
    });

    btn.addEventListener('pointerleave', () => {
      state.tx = 0;
      state.ty = 0;
      magTelemetry.textContent = 'dx: 0.0 · dy: 0.0';
      kick();
    });

    btn.addEventListener('click', () => {
      spawnToast({
        type: 'success',
        title: 'Magnetic Impulse Triggered',
        body: `Executed at pull coefficient ${magStrength.toFixed(2)}.`,
      });
    });
  });

  // ==========================================================================
  // SPECIMEN 02: CURSOR-TRACKED SPOTLIGHT GLASS CARD
  // ==========================================================================
  const spotGrid = $('#spotlight-grid');
  const spotCards = $$('.spot-card', spotGrid);
  const spotRadiusSlider = $('#spot-radius');
  const spotRadiusVal = $('#spot-radius-val');
  const spotTelemetry = $('#spot-telemetry');

  spotRadiusSlider.addEventListener('input', (e) => {
    const r = `${e.target.value}px`;
    spotGrid.style.setProperty('--spot-r', r);
    spotRadiusVal.textContent = r;
  });

  spotGrid.addEventListener('pointermove', (e) => {
    spotCards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mx', `${x.toFixed(1)}px`);
      card.style.setProperty('--my', `${y.toFixed(1)}px`);
    });
    const gridRect = spotGrid.getBoundingClientRect();
    spotTelemetry.textContent = `x: ${Math.round(e.clientX - gridRect.left)}px · y: ${Math.round(e.clientY - gridRect.top)}px`;
  });

  spotGrid.addEventListener('pointerleave', () => {
    spotCards.forEach((card) => {
      card.style.setProperty('--mx', '-400px');
      card.style.setProperty('--my', '-400px');
    });
    spotTelemetry.textContent = 'pointer: idle';
  });

  // ==========================================================================
  // SPECIMEN 03: 3D PERSPECTIVE TILT FOIL CARD
  // ==========================================================================
  const tiltCard = $('#tilt-card');
  const tiltMaxSlider = $('#tilt-max');
  const tiltMaxVal = $('#tilt-max-val');
  const tiltTelemetry = $('#tilt-telemetry');
  let maxTiltDeg = 15;

  tiltMaxSlider.addEventListener('input', (e) => {
    maxTiltDeg = Number(e.target.value);
    tiltMaxVal.textContent = `${maxTiltDeg}°`;
  });

  tiltCard.addEventListener('pointerenter', () => {
    tiltCard.style.transition = 'transform 110ms ease-out';
    tiltCard.classList.add('is-tilting');
  });

  tiltCard.addEventListener('pointermove', (e) => {
    const rect = tiltCard.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width; // 0..1
    const py = (e.clientY - rect.top) / rect.height; // 0..1
    const rx = (0.5 - py) * 2 * maxTiltDeg;
    const ry = (px - 0.5) * 2 * maxTiltDeg;
    const angle = Math.round(Math.atan2(py - 0.5, px - 0.5) * (180 / Math.PI) + 135);

    tiltCard.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`;
    tiltCard.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
    tiltCard.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
    tiltCard.style.setProperty('--ga', `${angle}deg`);
    tiltTelemetry.textContent = `rx: ${rx.toFixed(1)}° · ry: ${ry.toFixed(1)}°`;
  });

  tiltCard.addEventListener('pointerleave', () => {
    tiltCard.classList.remove('is-tilting');
    tiltCard.style.transition = 'transform 520ms cubic-bezier(0.22, 1.36, 0.36, 1)';
    tiltCard.style.transform = 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    tiltTelemetry.textContent = 'rx: 0.0° · ry: 0.0°';
  });

  // ==========================================================================
  // SPECIMEN 04: TACTILE PILL TAB SWITCHER
  // ==========================================================================
  const TAB_COPY = [
    {
      title: 'Modular Swiss Grid Architecture',
      body: 'Every component adheres to an 8px baseline rhythm with explicit hairline framing and predictable optical balance across all four palettes.',
    },
    {
      title: 'Interruptible Spring Dynamics',
      body: 'The indicator pill measures live offsetLeft and offsetWidth so mid-flight retargeting stays fluid even across responsive viewport resizes.',
    },
    {
      title: 'Zero-Runtime CSS Custom Properties',
      body: 'Theme palettes swap atomically via [data-theme] token overrides with zero JavaScript re-renders or stylesheet injection overhead.',
    },
    {
      title: 'Drop-In Production Portability',
      body: 'Every specimen exports self-contained HTML, CSS, and vanilla JS snippets ready for React, Vue, Svelte, Astro, or static pages.',
    },
  ];

  const pillContainer = $('#demo-pill-tabs');
  const pillIndicator = $('#pill-indicator');
  const pillTabs = $$('.pill-tab', pillContainer);
  const pillPanel = $('#pill-panel');
  const tabTelemetry = $('#tab-telemetry');
  let activeTabIdx = 0;

  function movePillTo(idx, announce = true) {
    activeTabIdx = (idx + pillTabs.length) % pillTabs.length;
    const target = pillTabs[activeTabIdx];
    pillTabs.forEach((t, i) => {
      const on = i === activeTabIdx;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
    });
    const x = target.offsetLeft;
    const w = target.offsetWidth;
    pillIndicator.style.width = `${w}px`;
    pillIndicator.style.transform = `translate3d(${x}px, 0, 0)`;
    tabTelemetry.textContent = `x: ${Math.round(x)}px · w: ${Math.round(w)}px`;

    if (announce) {
      $('#pill-panel-title').textContent = TAB_COPY[activeTabIdx].title;
      $('#pill-panel-body').textContent = TAB_COPY[activeTabIdx].body;
      pillPanel.style.animation = 'none';
      void pillPanel.offsetWidth;
      pillPanel.style.animation = '';
    }
  }

  pillTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => movePillTo(idx, true));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        movePillTo(activeTabIdx + 1, true);
        pillTabs[activeTabIdx].focus();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        movePillTo(activeTabIdx - 1, true);
        pillTabs[activeTabIdx].focus();
      }
    });
  });

  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => movePillTo(activeTabIdx, false)).observe(pillContainer);
  }
  window.addEventListener('load', () => movePillTo(activeTabIdx, false));

  // ==========================================================================
  // SPECIMEN 05: ANIMATED COMMAND TOAST STACK
  // ==========================================================================
  const toastStackEl = $('#toast-stack');
  const toastCountEl = $('#toast-count-telemetry');
  const toastRecords = [];
  let toastSeq = 0;
  let stackHovered = false;

  const TOAST_PRESETS = {
    success: {
      title: 'Production Build Deployed',
      body: 'Edge bundle published globally in 1.4s (zero regressions).',
      dot: 'dot-ok',
      duration: 4200,
    },
    info: {
      title: 'Design Tokens Synchronized',
      body: '4 theme palettes & 18 semantic tokens exported to CSS.',
      dot: 'dot-info',
      duration: 3800,
    },
    warn: {
      title: 'Frame Budget Warning',
      body: 'Main-thread paint spike (19.2ms) detected in canvas pass.',
      dot: 'dot-warn',
      duration: 4800,
    },
    undo: {
      title: 'Snapshot Archived',
      body: 'Release v2.4.1 moved to cold archive.',
      dot: 'dot-undo',
      duration: 5400,
      undo: true,
    },
  };

  function layoutToasts() {
    toastCountEl.textContent = `active stack: ${toastRecords.length}`;
    let expandedOffset = 0;
    toastRecords.forEach((rec, i) => {
      // i = 0 is newest (front)
      if (stackHovered) {
        rec.el.style.transform = `translate3d(0, -${expandedOffset}px, 0) scale(1)`;
        rec.el.style.opacity = '1';
        rec.el.style.zIndex = String(100 - i);
        expandedOffset += rec.el.offsetHeight + 10;
      } else {
        const clamped = Math.min(i, 3);
        const y = clamped * 12;
        const scale = 1 - clamped * 0.05;
        const opacity = i > 3 ? 0 : 1 - clamped * 0.16;
        rec.el.style.transform = `translate3d(0, -${y}px, 0) scale(${scale.toFixed(3)})`;
        rec.el.style.opacity = String(opacity);
        rec.el.style.zIndex = String(100 - i);
      }
    });
    toastStackEl.style.height = stackHovered ? `${Math.max(80, expandedOffset)}px` : '100px';
  }

  function removeToast(id) {
    const idx = toastRecords.findIndex((r) => r.id === id);
    if (idx === -1) return;
    const rec = toastRecords[idx];
    clearTimeout(rec.timer);
    toastRecords.splice(idx, 1);
    rec.el.style.opacity = '0';
    rec.el.style.transform = 'translate3d(24px, 0, 0) scale(0.95)';
    setTimeout(() => rec.el.remove(), 240);
    layoutToasts();
  }

  function spawnToast({ type = 'info', title, body, undo = false, duration = 4000 }) {
    const preset = TOAST_PRESETS[type] || TOAST_PRESETS.info;
    const id = ++toastSeq;
    const el = document.createElement('div');
    el.className = 'kx-toast';
    el.innerHTML = `
      <div class="kx-toast-top">
        <div>
          <div class="kx-toast-title"><span class="dot ${preset.dot}"></span> ${title || preset.title}</div>
          <div class="kx-toast-body">${body || preset.body}</div>
        </div>
        <div class="kx-toast-actions">
          ${undo ? '<button type="button" class="kx-toast-undo">Undo</button>' : ''}
          <button type="button" class="kx-toast-close" aria-label="Dismiss">&times;</button>
        </div>
      </div>
      <div class="kx-toast-bar"></div>
    `;

    const bar = $('.kx-toast-bar', el);
    const rec = {
      id,
      el,
      remaining: duration,
      startedAt: performance.now(),
      timer: null,
    };

    function startDecay() {
      rec.startedAt = performance.now();
      bar.style.transition = `transform ${rec.remaining}ms linear`;
      requestAnimationFrame(() => {
        bar.style.transform = 'scaleX(0)';
      });
      rec.timer = setTimeout(() => removeToast(id), rec.remaining);
    }

    function pauseDecay() {
      clearTimeout(rec.timer);
      const elapsed = performance.now() - rec.startedAt;
      rec.remaining = Math.max(300, rec.remaining - elapsed);
      const ratio = rec.remaining / duration;
      bar.style.transition = 'none';
      bar.style.transform = `scaleX(${ratio.toFixed(3)})`;
    }

    rec.startDecay = startDecay;
    rec.pauseDecay = pauseDecay;

    $('.kx-toast-close', el).addEventListener('click', () => removeToast(id));
    const undoBtn = $('.kx-toast-undo', el);
    if (undoBtn) {
      undoBtn.addEventListener('click', () => {
        removeToast(id);
        spawnToast({ type: 'success', title: 'Action Reverted', body: 'Snapshot v2.4.1 restored to active workspace.' });
      });
    }

    toastStackEl.appendChild(el);
    toastRecords.unshift(rec);
    if (toastRecords.length > 5) {
      removeToast(toastRecords[toastRecords.length - 1].id);
    }

    layoutToasts();
    if (!stackHovered) startDecay();
  }

  toastStackEl.addEventListener('mouseenter', () => {
    stackHovered = true;
    toastRecords.forEach((r) => r.pauseDecay());
    layoutToasts();
  });

  toastStackEl.addEventListener('mouseleave', () => {
    stackHovered = false;
    toastRecords.forEach((r) => r.startDecay());
    layoutToasts();
  });

  $$('[data-toast-type]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = btn.dataset.toastType;
      const preset = TOAST_PRESETS[t];
      spawnToast({
        type: t,
        title: preset.title,
        body: preset.body,
        undo: Boolean(preset.undo),
        duration: preset.duration,
      });
    });
  });

  $('#btn-clear-toasts').addEventListener('click', () => {
    while (toastRecords.length) removeToast(toastRecords[0].id);
  });

  // ==========================================================================
  // SPECIMEN 06: LIVE CUBIC-BEZIER EASING PLAYGROUND
  // ==========================================================================
  const canvas = $('#bezier-canvas');
  const ctx = canvas.getContext('2d');
  const bezierState = {
    x1: 0.22,
    y1: 1.36,
    x2: 0.36,
    y2: 1.0,
    duration: 750,
    loop: true,
    showVelocity: true,
    dragging: null, // 'p1' | 'p2' | null
    playT: 0,
    playing: true,
    cycleStart: performance.now(),
  };

  // Canvas coordinate mapping: x in [0,1], y in [-0.55, 1.55] so spring overshoot fits cleanly
  const PAD = { left: 48, right: 34, top: 68, bottom: 68 };

  function toCanvas(nx, ny) {
    const w = canvas.width - PAD.left - PAD.right;
    const h = canvas.height - PAD.top - PAD.bottom;
    return {
      cx: PAD.left + nx * w,
      cy: PAD.top + (1 - ny) * h,
    };
  }

  function fromCanvas(cx, cy) {
    const w = canvas.width - PAD.left - PAD.right;
    const h = canvas.height - PAD.top - PAD.bottom;
    return {
      nx: Math.min(1, Math.max(0, (cx - PAD.left) / w)),
      ny: Math.min(1.55, Math.max(-0.55, 1 - (cy - PAD.top) / h)),
    };
  }

  // Exact cubic-bezier(x1,y1,x2,y2) evaluator via Newton-Raphson + bisection
  function sampleCurveX(t, x1, x2) {
    const u = 1 - t;
    return 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t;
  }

  function sampleCurveY(t, y1, y2) {
    const u = 1 - t;
    return 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t;
  }

  function sampleCurveDerivativeX(t, x1, x2) {
    const u = 1 - t;
    return 3 * u * u * x1 + 6 * u * t * (x2 - x1) + 3 * t * t * (1 - x2);
  }

  function solveBezierY(x, x1, y1, x2, y2) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const err = sampleCurveX(t, x1, x2) - x;
      if (Math.abs(err) < 1e-5) return sampleCurveY(t, y1, y2);
      const d = sampleCurveDerivativeX(t, x1, x2);
      if (Math.abs(d) < 1e-6) break;
      t = Math.min(1, Math.max(0, t - err / d));
    }
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 12; i++) {
      const mid = (lo + hi) * 0.5;
      if (sampleCurveX(mid, x1, x2) < x) lo = mid;
      else hi = mid;
    }
    return sampleCurveY((lo + hi) * 0.5, y1, y2);
  }

  function getBezierString() {
    const f = (n) => Number(n.toFixed(2));
    return `cubic-bezier(${f(bezierState.x1)}, ${f(bezierState.y1)}, ${f(bezierState.x2)}, ${f(bezierState.y2)})`;
  }

  function updateBezierOutputs() {
    $('#p1-readout').textContent = `${bezierState.x1.toFixed(2)}, ${bezierState.y1.toFixed(2)}`;
    $('#p2-readout').textContent = `${bezierState.x2.toFixed(2)}, ${bezierState.y2.toFixed(2)}`;
    $('#bezier-duration-val').textContent = `${bezierState.duration}ms`;
    $('#bezier-css-output').textContent = `transition: transform ${bezierState.duration}ms ${getBezierString()};`;
  }

  function drawBezierCanvas() {
    const cs = getComputedStyle(document.documentElement);
    const accent = cs.getPropertyValue('--kx-accent').trim() || '#d4ff3f';
    const ink = cs.getPropertyValue('--kx-ink').trim() || '#f4f4f0';
    const muted = cs.getPropertyValue('--kx-ink-subtle').trim() || '#666c7a';
    const border = cs.getPropertyValue('--kx-border').trim() || 'rgba(255,255,255,0.12)';

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const p0 = toCanvas(0, 0);
    const p3 = toCanvas(1, 1);
    const p1 = toCanvas(bezierState.x1, bezierState.y1);
    const p2 = toCanvas(bezierState.x2, bezierState.y2);

    // 0..1 unit bounding box + subtle 4x4 grid
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const f = i / 4;
      const gx = toCanvas(f, 0).cx;
      const gy = toCanvas(0, f).cy;
      ctx.beginPath();
      ctx.moveTo(gx, p3.cy);
      ctx.lineTo(gx, p0.cy);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(p0.cx, gy);
      ctx.lineTo(p3.cx, gy);
      ctx.stroke();
    }

    // Diagonal linear reference
    ctx.save();
    ctx.setLineDash([4, 5]);
    ctx.strokeStyle = muted;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.moveTo(p0.cx, p0.cy);
    ctx.lineTo(p3.cx, p3.cy);
    ctx.stroke();
    ctx.restore();

    // Axis labels
    ctx.fillStyle = muted;
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillText('0.0', p0.cx - 32, p0.cy + 4);
    ctx.fillText('1.0', p0.cx - 32, p3.cy + 4);
    ctx.fillText('TIME →', p3.cx - 44, p0.cy + 24);

    // Optional Velocity Overlay (dy/dx scaled softly inside unit box)
    if (bezierState.showVelocity) {
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.globalAlpha = 0.32;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      const steps = 64;
      for (let i = 0; i <= steps; i++) {
        const x = i / steps;
        const eps = 0.008;
        const v = (solveBezierY(Math.min(1, x + eps), bezierState.x1, bezierState.y1, bezierState.x2, bezierState.y2) -
                   solveBezierY(Math.max(0, x - eps), bezierState.x1, bezierState.y1, bezierState.x2, bezierState.y2)) / (2 * eps);
        const normV = Math.max(0, Math.min(1.2, Math.abs(v) / 4));
        const pt = toCanvas(x, normV);
        if (i === 0) ctx.moveTo(pt.cx, pt.cy);
        else ctx.lineTo(pt.cx, pt.cy);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Handle tangent arms
    ctx.strokeStyle = muted;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(p0.cx, p0.cy);
    ctx.lineTo(p1.cx, p1.cy);
    ctx.moveTo(p3.cx, p3.cy);
    ctx.lineTo(p2.cx, p2.cy);
    ctx.stroke();

    // Main Cubic-Bezier Curve
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(p0.cx, p0.cy);
    ctx.bezierCurveTo(p1.cx, p1.cy, p2.cx, p2.cy, p3.cx, p3.cy);
    ctx.stroke();

    // Endpoints P0, P3
    [p0, p3].forEach((pt) => {
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(pt.cx, pt.cy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Live Playhead Marker on Curve
    const eased = solveBezierY(bezierState.playT, bezierState.x1, bezierState.y1, bezierState.x2, bezierState.y2);
    const playPt = toCanvas(bezierState.playT, eased);
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(playPt.cx, playPt.cy, 5, 0, Math.PI * 2);
    ctx.fill();

    // Draggable Handles P1 & P2
    [
      { pt: p1, color: accent, label: 'P1' },
      { pt: p2, color: '#38bdf8', label: 'P2' },
    ].forEach(({ pt, color, label }) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(pt.cx, pt.cy, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#090a0d';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = ink;
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillText(label, pt.cx + 12, pt.cy + 4);
    });
  }

  function getPointerCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      cx: (e.clientX - rect.left) * scaleX,
      cy: (e.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    const { cx, cy } = getPointerCanvasCoords(e);
    const p1 = toCanvas(bezierState.x1, bezierState.y1);
    const p2 = toCanvas(bezierState.x2, bezierState.y2);
    const d1 = Math.hypot(cx - p1.cx, cy - p1.cy);
    const d2 = Math.hypot(cx - p2.cx, cy - p2.cy);
    if (d1 < 24 || d2 < 24) {
      bezierState.dragging = d1 <= d2 ? 'p1' : 'p2';
      canvas.setPointerCapture(e.pointerId);
      canvas.classList.add('is-dragging');
      $$('#bezier-presets .preset-pill').forEach((p) => p.classList.remove('is-active'));
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!bezierState.dragging) return;
    const { cx, cy } = getPointerCanvasCoords(e);
    const { nx, ny } = fromCanvas(cx, cy);
    if (bezierState.dragging === 'p1') {
      bezierState.x1 = Number(nx.toFixed(2));
      bezierState.y1 = Number(ny.toFixed(2));
    } else {
      bezierState.x2 = Number(nx.toFixed(2));
      bezierState.y2 = Number(ny.toFixed(2));
    }
    updateBezierOutputs();
    drawBezierCanvas();
  });

  function stopDrag() {
    bezierState.dragging = null;
    canvas.classList.remove('is-dragging');
  }
  canvas.addEventListener('pointerup', stopDrag);
  canvas.addEventListener('pointercancel', stopDrag);

  $$('#bezier-presets .preset-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      const [x1, y1, x2, y2] = pill.dataset.curve.split(',').map(Number);
      bezierState.x1 = x1;
      bezierState.y1 = y1;
      bezierState.x2 = x2;
      bezierState.y2 = y2;
      $$('#bezier-presets .preset-pill').forEach((p) => p.classList.toggle('is-active', p === pill));
      updateBezierOutputs();
      replayBezier();
    });
  });

  $('#bezier-duration').addEventListener('input', (e) => {
    bezierState.duration = Number(e.target.value);
    updateBezierOutputs();
  });

  $('#bezier-loop').addEventListener('change', (e) => {
    bezierState.loop = e.target.checked;
    if (bezierState.loop && !bezierState.playing) replayBezier();
  });

  $('#bezier-velocity').addEventListener('change', (e) => {
    bezierState.showVelocity = e.target.checked;
    drawBezierCanvas();
  });

  function replayBezier() {
    bezierState.cycleStart = performance.now();
    bezierState.playing = true;
  }

  $('#btn-bezier-play').addEventListener('click', replayBezier);

  $('#btn-copy-bezier').addEventListener('click', () => {
    copyToClipboard(getBezierString(), 'cubic-bezier()');
  });

  $('#btn-copy-transition').addEventListener('click', () => {
    copyToClipboard($('#bezier-css-output').textContent, 'CSS transition rule');
  });

  // Synchronized 60fps animation loop for Bezier previews
  const puckEl = $('#bezier-puck');
  const puckRail = $('.puck-rail');
  const scaleOrb = $('#bezier-scale-orb');
  const rotDial = $('#bezier-rot-dial');
  const puckProgress = $('#puck-progress');

  function tickBezier(now) {
    if (bezierState.playing) {
      const holdMs = 550;
      const elapsed = now - bezierState.cycleStart;
      const rawT = Math.min(1, elapsed / bezierState.duration);
      bezierState.playT = rawT;

      const eased = solveBezierY(rawT, bezierState.x1, bezierState.y1, bezierState.x2, bezierState.y2);
      const maxX = Math.max(0, puckRail.clientWidth - 44);

      puckEl.style.transform = `translate3d(${(eased * maxX).toFixed(2)}px, 0, 0)`;
      scaleOrb.style.transform = `scale(${(0.55 + eased * 0.65).toFixed(3)})`;
      rotDial.style.transform = `rotate(${(eased * 270).toFixed(1)}deg)`;
      puckProgress.textContent = `t: ${rawT.toFixed(2)} · y: ${eased.toFixed(2)}`;

      drawBezierCanvas();

      if (elapsed >= bezierState.duration + holdMs) {
        if (bezierState.loop) {
          bezierState.cycleStart = now;
        } else {
          bezierState.playing = false;
        }
      }
    }
    requestAnimationFrame(tickBezier);
  }

  // ==========================================================================
  // STANDALONE SNIPPET LIBRARY (1-CLICK COPY + CODE INSPECTOR MODAL)
  // ==========================================================================
  function getSpecimenSnippet(key) {
    if (key === 'magnetic') {
      return {
        title: '01 / Magnetic Cursor Button',
        code: `<!-- HTML -->
<button class="mag-btn" data-magnetic>
  <span class="mag-inner">Launch Action ↗</span>
</button>

<style>
.mag-btn {
  border-radius: 999px; padding: 0.95rem 1.85rem;
  background: #d4ff3f; color: #0a0b0d; font-weight: 700;
  border: 0; cursor: pointer; will-change: transform;
}
.mag-inner { display: inline-block; pointer-events: none; will-change: transform; }
</style>

<script>
document.querySelectorAll('[data-magnetic]').forEach((btn) => {
  const inner = btn.querySelector('.mag-inner');
  const s = { tx: 0, ty: 0, cx: 0, cy: 0, raf: null };
  const tick = () => {
    s.cx += (s.tx - s.cx) * 0.18; s.cy += (s.ty - s.cy) * 0.18;
    btn.style.transform = \`translate3d(\${s.cx}px, \${s.cy}px, 0)\`;
    if (inner) inner.style.transform = \`translate3d(\${s.cx * 0.45}px, \${s.cy * 0.45}px, 0)\`;
    s.raf = (Math.abs(s.tx - s.cx) > 0.05 || Math.abs(s.ty - s.cy) > 0.05) ? requestAnimationFrame(tick) : null;
  };
  btn.addEventListener('pointermove', (e) => {
    const r = btn.getBoundingClientRect();
    s.tx = (e.clientX - (r.left + r.width / 2)) * ${magStrength.toFixed(2)};
    s.ty = (e.clientY - (r.top + r.height / 2)) * ${magStrength.toFixed(2)};
    if (!s.raf) s.raf = requestAnimationFrame(tick);
  });
  btn.addEventListener('pointerleave', () => {
    s.tx = 0; s.ty = 0; if (!s.raf) s.raf = requestAnimationFrame(tick);
  });
});
</script>`,
      };
    }

    if (key === 'spotlight') {
      return {
        title: '02 / Cursor-Tracked Spotlight Glass Card',
        code: `<!-- HTML -->
<div class="spot-grid">
  <div class="spot-card"><div class="spot-content">Spotlight Card</div></div>
</div>

<style>
.spot-card {
  padding: 1px; border-radius: 10px;
  background: radial-gradient(${spotRadiusSlider.value}px circle at var(--mx, -400px) var(--my, -400px), #d4ff3f, rgba(255,255,255,0.12) 55%);
}
.spot-content {
  border-radius: 9px; padding: 1.25rem;
  background: radial-gradient(200px circle at var(--mx, -400px) var(--my, -400px), rgba(212,255,63,0.12), transparent 65%), #111318;
}
</style>

<script>
const grid = document.querySelector('.spot-grid');
const cards = grid.querySelectorAll('.spot-card');
grid.addEventListener('pointermove', (e) => {
  cards.forEach((c) => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', \`\${e.clientX - r.left}px\`);
    c.style.setProperty('--my', \`\${e.clientY - r.top}px\`);
  });
});
</script>`,
      };
    }

    if (key === 'tilt') {
      return {
        title: '03 / 3D Perspective Tilt Foil Card',
        code: `<!-- HTML -->
<div class="tilt-wrap">
  <div class="tilt-card"><div class="tilt-foil"></div><div class="tilt-layer">ZÜRICH STUDIO</div></div>
</div>

<style>
.tilt-wrap { perspective: 950px; }
.tilt-card { position: relative; transform-style: preserve-3d; border-radius: 14px; overflow: hidden; }
.tilt-layer { transform: translateZ(26px); }
.tilt-foil {
  position: absolute; inset: 0; pointer-events: none; mix-blend-mode: overlay;
  background: radial-gradient(240px circle at var(--gx, 50%) var(--gy, 50%), rgba(255,255,255,0.28), transparent 65%);
}
</style>

<script>
const card = document.querySelector('.tilt-card');
card.addEventListener('pointermove', (e) => {
  const r = card.getBoundingClientRect();
  const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
  card.style.transform = \`rotateX(\${(0.5 - py) * ${maxTiltDeg * 2}}deg) rotateY(\${(px - 0.5) * ${maxTiltDeg * 2}}deg) scale3d(1.02,1.02,1.02)\`;
  card.style.setProperty('--gx', \`\${px * 100}%\`); card.style.setProperty('--gy', \`\${py * 100}%\`);
});
card.addEventListener('pointerleave', () => {
  card.style.transition = 'transform 520ms cubic-bezier(0.22, 1.36, 0.36, 1)';
  card.style.transform = 'rotateX(0deg) rotateY(0deg)';
});
</script>`,
      };
    }

    if (key === 'tabs') {
      return {
        title: '04 / Tactile Pill Tab Switcher',
        code: `<!-- HTML -->
<div class="pill-tabs" role="tablist">
  <div class="pill-indicator"></div>
  <button class="pill-tab is-active" role="tab">Design</button>
  <button class="pill-tab" role="tab">Physics</button>
  <button class="pill-tab" role="tab">Tokens</button>
</div>

<style>
.pill-tabs { position: relative; display: inline-flex; padding: 4px; border-radius: 999px; background: #111318; }
.pill-indicator {
  position: absolute; top: 4px; left: 0; height: calc(100% - 8px); border-radius: 999px;
  background: #d4ff3f; transition: transform 420ms cubic-bezier(0.22, 1.36, 0.36, 1), width 420ms cubic-bezier(0.22, 1.36, 0.36, 1);
}
.pill-tab { position: relative; z-index: 1; border: 0; background: transparent; padding: 0.48rem 1rem; cursor: pointer; }
</style>

<script>
const wrap = document.querySelector('.pill-tabs');
const pill = wrap.querySelector('.pill-indicator');
const tabs = [...wrap.querySelectorAll('.pill-tab')];
const move = (el) => {
  pill.style.width = el.offsetWidth + 'px';
  pill.style.transform = \`translate3d(\${el.offsetLeft}px, 0, 0)\`;
};
tabs.forEach((t) => t.addEventListener('click', () => move(t)));
move(tabs[0]);
</script>`,
      };
    }

    if (key === 'toasts') {
      return {
        title: '05 / Animated Command Toast Stack',
        code: `/* Depth-Stacked Spring Toast CSS */
.toast-stack { position: fixed; right: 1.35rem; bottom: 1.35rem; width: 360px; }
.kx-toast {
  position: absolute; right: 0; bottom: 0; width: 100%;
  border-radius: 10px; padding: 0.85rem 1rem;
  transition: transform 380ms cubic-bezier(0.22, 1.36, 0.36, 1), opacity 260ms ease;
}
/* Index i = 0 (front) -> translateY(-i*12px) scale(1 - i*0.05);
   On hover -> fan out vertically by cumulative offsetHeight + 10px. */`,
      };
    }

    return {
      title: '06 / Custom Cubic-Bezier Easing Token',
      code: `/* Generated by Kinetix UI Bezier Studio */
:root {
  --kx-ease-custom: ${getBezierString()};
  --kx-duration: ${bezierState.duration}ms;
}

.animated-element {
  transition: transform var(--kx-duration) var(--kx-ease-custom),
              opacity var(--kx-duration) var(--kx-ease-custom);
}`,
    };
  }

  // Modal & Copy Wiring
  const modal = $('#code-modal');
  const modalTitle = $('#modal-title');
  const modalBody = $('#modal-code-body');
  let activeModalCode = '';

  function openCodeModal(specKey) {
    const { title, code } = getSpecimenSnippet(specKey);
    modalTitle.textContent = title;
    modalBody.textContent = code;
    activeModalCode = code;
    modal.hidden = false;
  }

  function closeCodeModal() {
    modal.hidden = true;
  }

  $$('[data-inspect]').forEach((btn) => {
    btn.addEventListener('click', () => openCodeModal(btn.dataset.inspect));
  });

  $$('[data-copy-spec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const { title, code } = getSpecimenSnippet(btn.dataset.copySpec);
      copyToClipboard(code, title);
    });
  });

  $('#btn-modal-copy').addEventListener('click', () => {
    copyToClipboard(activeModalCode, modalTitle.textContent);
  });

  $('#btn-modal-close').addEventListener('click', closeCodeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeCodeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeCodeModal();
  });

  // --------------------------------------------------------------------------
  // Boot Studio
  // --------------------------------------------------------------------------
  const savedTheme = localStorage.getItem('kinetix-theme') || 'obsidian';
  setTheme(THEME_LABELS[savedTheme] ? savedTheme : 'obsidian');
  movePillTo(0, false);
  updateBezierOutputs();
  drawBezierCanvas();
  requestAnimationFrame(tickBezier);
})();
