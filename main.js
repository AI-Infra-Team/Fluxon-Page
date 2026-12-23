// Fluxon project page interactions. Vanilla JS, no dependencies.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const C = { fluxon: '#e8602c', hicache: '#3bb3a5', lmcache: '#9b7fd4', infini: '#6d8fd8' };
  const NAME = { fluxon: 'Fluxon', hicache: 'HiCache + Mooncake', lmcache: 'LMCache + Mooncake', infini: 'InfiniStore' };

  // ------------------------------------------------------------ header / reveal / toc
  const topbar = $('.topbar');
  addEventListener('scroll', () => topbar.classList.toggle('scrolled', scrollY > 8), { passive: true });

  const SHOT = /shot/.test(location.search); // static mode for screenshots

  // ------------------------------------------------------------ hero L2 <--rope-- L3 tug animation
  (() => {
    const root = $('#tierTug');
    if (!root) return;
    const l2 = $('#tugL2'), l3 = $('#tugL3'), halo = $('#tugHalo');
    const rope = $('#tugRope'), twist = $('#tugTwist'), shadow = $('#tugShadow');
    const knotL = $('#tugKnotL'), knotR = $('#tugKnotR');

    const X_FAR = 64;   // L3 separated in its right silo slot (32px rope gap)
    const X_NEAR = 41;  // L3 pulled snug next to L2 (9px taut rope bridge)
    const PERIOD = 4400; // ms per full cycle

    const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
    const easeOutCubic = (x) => 1 - Math.pow(1 - clamp(x), 3);
    const easeInOutCubic = (x) => {
      x = clamp(x);
      return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    };

    function renderPhase(u) {
      // 4-beat physical story over u in [0, 1):
      // [0.00..0.18] Separated silos, slack hanging rope
      // [0.18..0.30] L2 braces back & yanks! Rope snaps taut with tiny pluck vibration
      // [0.30..0.54] L2 reels taut rope in; L3 tilts toward L2 and slides left 64 -> 41
      // [0.54..0.84] Unified hold (L2-L3 warm glow together)
      // [0.84..1.00] Smooth release back to separated slot for next cycle
      let l2X = 0, l2Rot = 0;
      let l3X = X_FAR, l3Rot = 0;
      let sag = 8.5; // vertical sag of rope midpoint in px
      let warm = 0;  // 0 = cool L3 silo, 1 = unified warm Fluxon orange

      if (u < 0.18) {
        // Gentle idle breathing on slack rope
        sag = 8.2 + 0.9 * Math.sin((u / 0.18) * Math.PI);
      } else if (u < 0.30) {
        // L2 plants & yanks rope taut
        const p = (u - 0.18) / 0.12;
        const snap = easeOutCubic(p);
        l2X = -2.4 * Math.sin(p * Math.PI * 0.85);
        l2Rot = -2.6 * Math.sin(p * Math.PI * 0.85);
        // Damped string pluck as sag snaps from 8.5 -> 0
        sag = (1 - snap) * 8.5 - Math.sin(p * Math.PI * 2.5) * 1.4 * (1 - p);
        l3Rot = -2.0 * snap;
      } else if (u < 0.54) {
        // L2 reels L3 leftward along taut rope
        const p = (u - 0.30) / 0.24;
        const pull = easeInOutCubic(p);
        // Two-tug micro cadence on L2 while reeling in
        const tugPulse = Math.sin(p * Math.PI);
        l2X = -2.1 * (1 - pull) - 0.8 * tugPulse;
        l2Rot = -2.2 * (1 - pull);
        l3X = X_FAR + (X_NEAR - X_FAR) * pull;
        // L3 leans left while sliding, then settles upright on arrival
        l3Rot = -6.0 * Math.sin(p * Math.PI);
        sag = 0.4 * (1 - pull);
        warm = clamp((p - 0.55) / 0.45);
      } else if (u < 0.84) {
        // Unified hold next to L2
        l3X = X_NEAR;
        sag = 0.6;
        warm = 1;
      } else {
        // Smooth reset back to origin silo
        const p = easeInOutCubic((u - 0.84) / 0.16);
        l3X = X_NEAR + (X_FAR - X_NEAR) * p;
        sag = 0.6 + 7.6 * p;
        warm = 1 - clamp(p * 1.5);
      }

      l2.style.transform = `translate3d(${l2X.toFixed(2)}px, 0, 0) rotate(${l2Rot.toFixed(2)}deg)`;
      l3.style.transform = `translate3d(${l3X.toFixed(2)}px, 0, 0) rotate(${l3Rot.toFixed(2)}deg)`;
      l3.classList.toggle('unified', warm > 0.5);
      halo.style.opacity = (warm * 0.95).toFixed(3);

      // Rope endpoints in SVG coordinates (viewBox 0 0 96 34; badges sit at y=4..30 -> center y=17)
      const x1 = 31.5 + l2X;
      const x2 = l3X + 0.5;
      const yEnd = 17;
      const mx = (x1 + x2) / 2;
      const cy = yEnd + sag;
      const d = `M ${x1.toFixed(2)} ${yEnd} Q ${mx.toFixed(2)} ${cy.toFixed(2)} ${x2.toFixed(2)} ${yEnd}`;
      rope.setAttribute('d', d);
      twist.setAttribute('d', d);
      shadow.setAttribute('d', `M ${x1.toFixed(2)} ${yEnd + 1.2} Q ${mx.toFixed(2)} ${(cy + 1.4).toFixed(2)} ${x2.toFixed(2)} ${yEnd + 1.2}`);
      // Shift dash offset with L3 so braided rope fibers visibly reel into L2!
      twist.style.strokeDashoffset = `${-(X_FAR - l3X).toFixed(2)}`;
      knotL.setAttribute('cx', x1.toFixed(2));
      knotL.setAttribute('cy', yEnd);
      knotR.setAttribute('cx', x2.toFixed(2));
      knotR.setAttribute('cy', yEnd);
    }

    const tugParam = new URLSearchParams(location.search).get('tug');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (tugParam !== null) {
      renderPhase(clamp( parseFloat(tugParam) || 0 ));
      return;
    }
    if (reduced) {
      renderPhase(0.68);
      return;
    }
    let t0 = performance.now();
    root.addEventListener('mouseenter', () => { t0 = performance.now() - PERIOD * 0.16; });
    const tick = (now) => {
      renderPhase(((now - t0) % PERIOD) / PERIOD);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  })();

  // ------------------------------------------------------------ hero video / showcase
  const heroVideo = $('#heroVideo');
  heroVideo.addEventListener('play', () => heroVideo.parentElement.classList.add('playing'));
  heroVideo.addEventListener('pause', () => heroVideo.parentElement.classList.remove('playing'));
  $$('.show-card').forEach((card) => card.addEventListener('click', () => {
    heroVideo.currentTime = +card.dataset.seek;
    heroVideo.play().catch(() => {});
    heroVideo.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }));

  const revealIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); }
  }), { threshold: 0.12 });
  $$('.reveal').forEach((el) => (SHOT ? el.classList.add('in') : revealIO.observe(el)));


  $$('[data-placeholder]').forEach((a) => a.addEventListener('click', (ev) => {
    ev.preventDefault();
    alert(`Add the ${a.dataset.placeholder} link in index.html (data-placeholder="${a.dataset.placeholder}").`);
  }));

  // ------------------------------------------------------------ pool demo
  const hash = (...n) => {
    let h = 2166136261;
    for (const v of n) { h ^= v; h = Math.imul(h, 16777619); h ^= h >>> 13; }
    return ((h >>> 0) % 100000) / 100000;
  };
  const hue = (id) => `hsl(${(id * 137.508) % 360} 55% 68%)`;

  const silo = { l2: [], l3: [] };
  for (let k = 0; k < 4; k++) for (let c = 0; c < 16; c++) silo.l2.push(Math.floor(hash(7, k, c) * 44));
  for (let c = 0; c < 54; c++) silo.l3.push(Math.floor(hash(9, c) * 44));
  const seen = new Map();
  const dupL2 = silo.l2.map((id) => { const n = seen.get(id) || 0; seen.set(id, n + 1); return n > 0; });
  const l2set = new Set(silo.l2);
  const dupL3 = silo.l3.map((id) => l2set.has(id));
  const uniqSilo = new Set([...silo.l2, ...silo.l3]).size;
  const TOTAL = 118;

  const mkCell = (id) => { const d = document.createElement('div'); d.className = 'cell'; d.style.background = hue(id); return d; };
  const siloL2 = $('#siloL2'), siloL3 = $('#siloL3'), fxGpu = $('#fxGpu'), fxCpu = $('#fxCpu');
  const cells = { silo: [], siloDup: [], fx: [], fxGpu: [] };
  for (let k = 0; k < 4; k++) {
    const inst = document.createElement('div');
    inst.className = 'inst';
    inst.innerHTML = `<div class="inst-title">Inst. ${k + 1} · L2</div><div class="cells"></div>`;
    const g = $('.cells', inst);
    for (let c = 0; c < 16; c++) { const el = mkCell(silo.l2[k * 16 + c]); g.appendChild(el); cells.silo.push(el); cells.siloDup.push(dupL2[k * 16 + c]); }
    siloL2.appendChild(inst);
  }
  silo.l3.forEach((id, i) => { const el = mkCell(id); siloL3.appendChild(el); cells.silo.push(el); cells.siloDup.push(dupL3[i]); });
  for (let i = 0; i < 64; i++) { const el = mkCell(200 + i); fxGpu.appendChild(el); cells.fx.push(el); cells.fxGpu.push(el); }
  for (let i = 0; i < 54; i++) { const el = mkCell(300 + i); el.classList.add('glo'); fxCpu.appendChild(el); cells.fx.push(el); }

  const slider = $('#pressure'), out = $('#pressureOut');
  const applyBoundary = () => {
    const v = +slider.value;
    const K = Math.round((16 * v) / 100);
    cells.fxGpu.forEach((el, i) => {
      const local = i % 16 < K;
      el.classList.toggle('loc', local);
      el.classList.toggle('glo', !local);
    });
    out.textContent = `local ${v}% · global ${100 - v}%`;
  };
  slider.addEventListener('input', applyBoundary);

  let timers = [];
  const playPool = () => {
    timers.forEach(clearTimeout); timers = [];
    $('#siloUnique').textContent = '—'; $('#fxUnique').textContent = '—';
    [...cells.silo, ...cells.fx].forEach((el) => el.classList.remove('on', 'dup'));
    const n1 = cells.silo.length, n2 = cells.fx.length;
    cells.silo.forEach((el, i) => timers.push(setTimeout(() => el.classList.add('on'), 200 + (i / n1) * 1600)));
    cells.fx.forEach((el, i) => timers.push(setTimeout(() => el.classList.add('on'), 200 + (i / n2) * 1600)));
    timers.push(setTimeout(() => {
      cells.silo.forEach((el, i) => cells.siloDup[i] && el.classList.add('dup'));
      countUp($('#siloUnique'), uniqSilo, TOTAL);
      countUp($('#fxUnique'), TOTAL, TOTAL);
    }, 2100));
  };
  const countUp = (el, to, total) => {
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / 700);
      el.textContent = `${Math.round(to * p)} / ${total}`;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  applyBoundary();
  $('#poolDemo [data-act="replay"]').addEventListener('click', playPool);
  const poolIO = new IntersectionObserver((es) => { if (es[0].isIntersecting) { playPool(); poolIO.disconnect(); } }, { threshold: 0.35 });
  if (SHOT) playPool(); else poolIO.observe($('#poolDemo'));

  // ------------------------------------------------------------ accordion
  const items = $$('#mechAcc .acc-item'), panes = $$('.preview-pane');
  items.forEach((it) => it.addEventListener('click', () => {
    items.forEach((x) => { x.classList.toggle('open', x === it); $('.acc-pm', x).textContent = x === it ? '−' : '+'; });
    panes.forEach((p) => p.classList.toggle('show', p.dataset.pane === it.dataset.idx));
  }));

  // pane 0: unified memory cells
  const NS = 'http://www.w3.org/2000/svg';
  const svgCells = (g, x0, y0, cols, rows, localCols) => {
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const rc = document.createElementNS(NS, 'rect');
      rc.setAttribute('x', x0 + c * 20.5); rc.setAttribute('y', y0 + r * 22);
      rc.setAttribute('width', 16); rc.setAttribute('height', 16); rc.setAttribute('rx', 3);
      rc.setAttribute('fill', c < localCols ? '#e8602c' : '#e5c15c');
      rc.setAttribute('opacity', 0.55 + 0.45 * hash(r, c, x0));
      g.appendChild(rc);
    }
  };
  svgCells($('#lgCells'), 40, 176, 24, 2, 10);
  svgCells($('#lgCells2'), 40, 306, 24, 1, 0);

  // pane 2: elastic boundary breathing
  const bar = $('#elasticBar'), line = $('#elasticLine');
  let ei = 0;
  const shares = [0.5, 0.72, 0.38, 0.62, 0.3, 0.8, 0.55];
  setInterval(() => {
    const s = shares[ei++ % shares.length];
    bar.style.width = `${500 * s}px`;
    line.style.transform = `translateX(${500 * s - 250}px)`;
  }, 2000);

  // ------------------------------------------------------------ evidence (Evolving Infra / Arachne 3-card layout)
  const EV_COL = {
    inf: '#cbd5e1', infStroke: '#94a3b8',
    lm: '#d6d3ce', lmStroke: '#a8a29e',
    hi: '#8b95a3', hiStroke: '#64748b',
    fx: '#e8602c', fxStroke: '#c24619',
  };

  const el = (tag, attrs = {}, parent = null) => {
    const node = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null && v !== '') node.setAttribute(k, v);
    if (parent) parent.appendChild(node);
    return node;
  };

  function niceTicks(maxVal, count = 4) {
    const raw = maxVal / count;
    const mag = Math.pow(10, Math.floor(Math.log10(raw || 1)));
    const norm = raw / mag;
    const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * mag;
    const top = Math.ceil(maxVal / step) * step;
    const ticks = [];
    for (let v = 0; v <= top + step * 0.001; v += step) ticks.push(Number(v.toFixed(4)));
    return { step, top, ticks };
  }

  function drawAnnotatedBars(svg, { groups, series, yTicks = null, maxOverride = null, fmtVal, fmtTick, callout = null }) {
    if (!svg) return;
    svg.innerHTML = '';
    const W = 460, H = 250;
    const ox = 48, oy = 26, pw = W - ox - 14, ph = H - oy - 40;
    const allVals = groups.flatMap((g) => g.values);
    const rawMax = Math.max(...allVals);
    const padFactor = callout ? 1.34 : 1.18;
    const auto = niceTicks(maxOverride || rawMax * padFactor, 4);
    const maxY = maxOverride || auto.top;
    const ticks = yTicks || auto.ticks;
    const Y = (v) => oy + ph - (v / maxY) * ph;

    const defs = el('defs', {}, svg);
    const mkId = `evArr_${svg.id}`;
    const mk = el('marker', { id: mkId, viewBox: '0 0 8 8', refX: 4, refY: 4, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, defs);
    el('path', { d: 'M1 1 L7 4 L1 7 z', fill: EV_COL.fx }, mk);

    ticks.forEach((tk) => {
      if (tk > maxY + 1e-6) return;
      const y = Y(tk);
      if (tk > 0) el('line', { x1: ox, y1: y, x2: ox + pw, y2: y, stroke: '#e6e6ea', 'stroke-dasharray': '3 3' }, svg);
      const t = el('text', { x: ox - 8, y: y + 4, 'text-anchor': 'end', fill: '#8e8e98', 'font-family': 'IBM Plex Mono', 'font-size': 10.5 }, svg);
      t.textContent = fmtTick ? fmtTick(tk) : `${tk}`;
    });

    el('line', { x1: ox, y1: oy, x2: ox, y2: oy + ph, stroke: '#18181b', 'stroke-width': 1.2 }, svg);
    el('line', { x1: ox, y1: oy + ph, x2: ox + pw, y2: oy + ph, stroke: '#18181b', 'stroke-width': 1.2 }, svg);

    const nG = groups.length;
    const nS = series.length;
    const slotW = pw / nG;
    const gap = nG >= 4 ? 3.5 : (nS === 2 ? 7 : 4.5);
    const barW = Math.min(nS === 2 ? 40 : 32, (slotW * (nG >= 4 ? 0.78 : 0.72) - gap * (nS - 1)) / nS);
    const groupW = barW * nS + gap * (nS - 1);
    const valFontSize = nG >= 4 ? 9.8 : (nS === 2 ? 12 : 10.8);

    const barMeta = [];
    groups.forEach((g, gi) => {
      const gx = ox + gi * slotW + (slotW - groupW) / 2;
      const gCenter = ox + gi * slotW + slotW / 2;
      const metas = [];
      g.values.forEach((v, si) => {
        const s = series[si];
        const x = gx + si * (barW + gap);
        const y = Y(v);
        const bh = Math.max(0, oy + ph - y);
        el('rect', {
          x, y, width: barW, height: bh, rx: 1.8,
          fill: s.fill, stroke: s.stroke, 'stroke-width': 0.9,
        }, svg);
        const valTxt = el('text', {
          x: x + barW / 2, y: y - 5, 'text-anchor': 'middle',
          fill: s.highlight ? EV_COL.fxStroke : '#3f3f46',
          'font-family': 'Space Grotesk', 'font-size': valFontSize,
          'font-weight': s.highlight ? 700 : 500,
        }, svg);
        valTxt.textContent = fmtVal(v);
        metas.push({ x, w: barW, cx: x + barW / 2, y, v });
      });
      barMeta.push(metas);

      g.label.split('\n').forEach((line, li) => {
        const xl = el('text', {
          x: gCenter, y: oy + ph + 17 + li * 13, 'text-anchor': 'middle',
          fill: li === 0 ? '#18181b' : '#8e8e98',
          'font-family': li === 0 ? 'Space Grotesk' : 'IBM Plex Mono',
          'font-size': li === 0 ? 11.5 : 10,
          'font-weight': li === 0 ? 600 : 400,
        }, svg);
        xl.textContent = line;
      });
    });

    if (callout && barMeta[callout.groupIdx]) {
      const grpMetas = barMeta[callout.groupIdx];
      const mFrom = grpMetas[callout.fromSeriesIdx];
      const mTo = grpMetas[callout.toSeriesIdx];
      const yTop = Math.min(mFrom.y, mTo.y);
      const yBot = Math.max(mFrom.y, mTo.y);
      const loIdx = Math.min(callout.fromSeriesIdx, callout.toSeriesIdx);
      const hiIdx = Math.max(callout.fromSeriesIdx, callout.toSeriesIdx);
      const midBlocked = grpMetas.slice(loIdx + 1, hiIdx).some((m) => m.y - 18 < yTop + 4);
      const midX = (mFrom.cx + mTo.cx) / 2;

      if (midBlocked || yBot - yTop < 32) {
        const topLabelY = Math.min(...grpMetas.slice(loIdx, hiIdx + 1).map((m) => m.y)) - 22;
        const bracketY = Math.max(20, topLabelY);
        el('line', {
          x1: mFrom.cx, y1: bracketY, x2: mTo.cx, y2: bracketY,
          stroke: EV_COL.fx, 'stroke-width': 1.35, 'stroke-dasharray': '3 2.5',
        }, svg);
        [mFrom, mTo].forEach((m) => {
          const tickEnd = m.y - 17;
          el('line', {
            x1: m.cx, y1: bracketY, x2: m.cx, y2: tickEnd > bracketY + 2 ? tickEnd : bracketY + 5,
            stroke: EV_COL.fx, 'stroke-width': 1.35,
          }, svg);
        });
        const ct = el('text', {
          x: midX, y: Math.max(14, bracketY - 6), 'text-anchor': 'middle',
          fill: EV_COL.fx, 'font-family': 'Space Grotesk',
          'font-size': 14, 'font-weight': 700,
        }, svg);
        ct.textContent = callout.label;
      } else {
        const tallIsFrom = mFrom.y < mTo.y;
        const xRefStart = tallIsFrom ? mFrom.x + mFrom.w : mTo.x;
        const xArr = tallIsFrom ? mTo.cx : mFrom.cx;
        el('line', {
          x1: xRefStart, y1: yTop, x2: xArr, y2: yTop,
          stroke: EV_COL.fx, 'stroke-width': 1.25, 'stroke-dasharray': '3 2.5',
        }, svg);
        const y1 = yTop + 4, y2 = yBot - 19;
        if (y2 > y1 + 8) {
          el('line', {
            x1: xArr, y1, x2: xArr, y2,
            stroke: EV_COL.fx, 'stroke-width': 1.7,
            'marker-start': `url(#${mkId})`, 'marker-end': `url(#${mkId})`,
          }, svg);
        }
        const ct = el('text', {
          x: midX, y: Math.max(15, yTop - 21), 'text-anchor': 'middle',
          fill: EV_COL.fx, 'font-family': 'Space Grotesk',
          'font-size': 14.5, 'font-weight': 700,
        }, svg);
        ct.textContent = callout.label;
      }
    }
  }

  // ------------------------------------------------------------ Card 1: Whole-system benchmarks
  const EV_SERIES_3 = [
    { name: 'LMCache + Mooncake', fill: EV_COL.lm, stroke: EV_COL.lmStroke },
    { name: 'HiCache + Mooncake', fill: EV_COL.hi, stroke: EV_COL.hiStroke },
    { name: 'Fluxon', fill: EV_COL.fx, stroke: EV_COL.fxStroke, highlight: true },
  ];

  // Table 2 full data (Avg & P50 for all 4 systems)
  const T2_FULL = {
    '8b': {
      label: 'Qwen3-VL-8B (4 instances · TP=1 · 4 H100 GPUs)',
      conv: {
        ttft: { hi: [2.33, 0.75], lm: [2.41, 0.73], inf: [2.33, 0.97], fx: [1.83, 0.68] },
        tpot: { hi: [23.32, 16.63], lm: [31.79, 19.64], inf: [26.63, 19.28], fx: [22.71, 15.18] },
      },
      tool: {
        ttft: { hi: [2.07, 0.36], lm: [2.38, 0.40], inf: [3.81, 0.75], fx: [1.69, 0.40] },
        tpot: { hi: [96.04, 15.74], lm: [65.10, 22.82], inf: [74.05, 20.62], fx: [40.40, 13.72] },
      },
    },
    '32b': {
      label: 'Qwen3-VL-32B (2 instances · TP=2 · 4 H100 GPUs)',
      conv: {
        ttft: { hi: [8.44, 2.69], lm: [8.61, 3.37], inf: [9.42, 3.73], fx: [6.78, 2.44] },
        tpot: { hi: [59.15, 31.55], lm: [72.35, 36.59], inf: [72.71, 39.43], fx: [50.53, 33.67] },
      },
      tool: {
        ttft: { hi: [38.22, 27.06], lm: [40.93, 42.17], inf: [45.82, 53.40], fx: [36.82, 34.09] },
        tpot: { hi: [82.23, 47.02], lm: [143.15, 58.12], inf: [89.86, 52.03], fx: [79.76, 46.19] },
      },
    },
  };

  let curEvTab = 'traces';
  let curTraceModel = '8b';

  function renderEvidenceCard1() {
    const svgL = $('#evChartL'), svgR = $('#evChartR');
    const modelPill = $('#traceModelTabs');
    modelPill.hidden = curEvTab !== 'traces';

    if (curEvTab === 'traces') {
      const d = T2_FULL[curTraceModel];
      const is8b = curTraceModel === '8b';
      $('#evWholeMeta').textContent = `Table 2 · ${d.label} · Kimi Conversation & Tool&Agent production traces`;
      $('#evTitleL').textContent = `Average time to first token (${is8b ? 'Qwen3-VL-8B' : 'Qwen3-VL-32B'})`;
      $('#evSubL').textContent = 'Seconds · lower is better';
      $('#evTitleR').textContent = `Average time per output token (${is8b ? 'Qwen3-VL-8B' : 'Qwen3-VL-32B'})`;
      $('#evSubR').textContent = 'Milliseconds · lower is better';

      drawAnnotatedBars(svgL, {
        groups: [
          { label: 'Conversation\n12k avg prompt', values: [d.conv.ttft.lm[0], d.conv.ttft.hi[0], d.conv.ttft.fx[0]] },
          { label: 'Tool&Agent\n8.6k avg prompt', values: [d.tool.ttft.lm[0], d.tool.ttft.hi[0], d.tool.ttft.fx[0]] },
        ],
        series: EV_SERIES_3,
        fmtVal: (v) => v.toFixed(is8b ? 2 : 1),
        fmtTick: (v) => `${v}s`,
        callout: { groupIdx: 0, fromSeriesIdx: 1, toSeriesIdx: 2, label: is8b ? '−21.5%' : '−19.7%' },
      });

      drawAnnotatedBars(svgR, {
        groups: [
          { label: 'Conversation\n343 avg output', values: [d.conv.tpot.lm[0], d.conv.tpot.hi[0], d.conv.tpot.fx[0]] },
          { label: 'Tool&Agent\n182 avg output', values: [d.tool.tpot.lm[0], d.tool.tpot.hi[0], d.tool.tpot.fx[0]] },
        ],
        series: EV_SERIES_3,
        fmtVal: (v) => v.toFixed(1),
        fmtTick: (v) => `${v}ms`,
        callout: is8b
          ? { groupIdx: 1, fromSeriesIdx: 1, toSeriesIdx: 2, label: '2.38×' }
          : { groupIdx: 1, fromSeriesIdx: 0, toSeriesIdx: 2, label: '1.79×' },
      });

      $('#evWholeTake').innerHTML = is8b
        ? `On <b>Kimi production traces (Qwen3-VL-8B)</b>, Fluxon achieves the lowest average TTFT and TPOT in every workload — cutting TTFT by <b>18.4–21.5%</b> vs. HiCache + Mooncake (<b>2.25×</b> faster than InfiniStore on Tool&amp;Agent) and reducing Tool&amp;Agent TPOT from 96.0 ms to <b>40.4 ms</b>.`
        : `On <b>Qwen3-VL-32B (2×TP=2)</b>, Fluxon lowers Conversation average TTFT from 8.44 s to <b>6.78 s (−19.7%)</b> and TPOT from 59.2 ms to <b>50.5 ms</b>, while maintaining the lowest average TTFT (<b>36.8 s</b>) and P99 tail latency (<b>93.0 s</b>) under heavy Tool&amp;Agent eviction pressure.`;
    } else if (curEvTab === 'models') {
      $('#evWholeMeta').textContent = 'Fig. 14 · ShareGPT Poisson rate sweep · average TTFT at the highest evaluated request rate';
      $('#evTitleL').textContent = '8B models at peak load (40 req/s)';
      $('#evSubL').textContent = 'Avg TTFT (s) · 4 instances (TP=1) · lower is better';
      $('#evTitleR').textContent = '32B & 70B models at peak load (16 req/s)';
      $('#evSubR').textContent = 'Avg TTFT (s) · TP=2 / TP=4 · lower is better';

      drawAnnotatedBars(svgL, {
        groups: [
          { label: 'Qwen3-VL-8B\n40 req/s', values: [1.95, 1.13, 0.87] },
          { label: 'LLaMA-1.3-8B\n40 req/s', values: [2.38, 1.09, 0.61] },
        ],
        series: EV_SERIES_3,
        fmtVal: (v) => v.toFixed(2),
        fmtTick: (v) => `${v}s`,
        callout: { groupIdx: 1, fromSeriesIdx: 1, toSeriesIdx: 2, label: '1.81×' },
      });

      drawAnnotatedBars(svgR, {
        groups: [
          { label: 'Qwen3-VL-32B\n2×TP=2 · 16 req/s', values: [6.50, 3.86, 2.31] },
          { label: 'LLaMA-1.3-70B\n1×TP=4 · 16 req/s', values: [14.20, 8.10, 6.89] },
        ],
        series: EV_SERIES_3,
        fmtVal: (v) => v.toFixed(2),
        fmtTick: (v) => `${v}s`,
        callout: { groupIdx: 0, fromSeriesIdx: 1, toSeriesIdx: 2, label: '−40.2%' },
      });

      $('#evWholeTake').innerHTML = `Fluxon remains the <b>lowest-latency system at every tested rate across all four models</b> — reducing peak-rate TTFT over HiCache + Mooncake by <b>23.4%</b> (Qwen-8B), <b>40.2%</b> (Qwen-32B), <b>44.7% / 1.81×</b> (LLaMA-8B), and <b>14.9%</b> (LLaMA-70B) as unified pooling prevents queuing-induced recomputation.`;
    } else {
      $('#evWholeMeta').textContent = 'Fig. 18 · Qwen3-VL-8B · NVMe SSD storage scaling (Tool&Agent) & multi-node H100 scaling (Conversation)';
      $('#evTitleL').textContent = 'SSD storage capacity scalability';
      $('#evSubL').textContent = 'Avg TTFT (s) · 512 GiB DRAM node · lower is better';
      $('#evTitleR').textContent = 'Multi-node cluster scalability';
      $('#evSubR').textContent = 'P99 TTFT (s) · 1 instance/GPU · lower is better';

      drawAnnotatedBars(svgL, {
        groups: [
          { label: '512 GiB\nSSD', values: [3.12, 3.09, 2.91] },
          { label: '1 TiB\nSSD', values: [3.80, 2.90, 2.74] },
          { label: '2 TiB\nSSD', values: [4.05, 2.82, 2.62] },
          { label: '3 TiB\nSSD', values: [2.99, 2.75, 2.51] },
        ],
        series: EV_SERIES_3,
        yTicks: [0, 1.5, 3, 4.5, 6],
        maxOverride: 5.6,
        fmtVal: (v) => v.toFixed(2),
        fmtTick: (v) => `${v}s`,
        callout: { groupIdx: 3, fromSeriesIdx: 1, toSeriesIdx: 2, label: '−8.7%' },
      });

      drawAnnotatedBars(svgR, {
        groups: [
          { label: '8 GPUs\n1 node', values: [8.36, 7.78, 6.18] },
          { label: '16 GPUs\n2 nodes', values: [6.26, 6.04, 5.84] },
          { label: '32 GPUs\n4 nodes', values: [7.13, 7.72, 6.72] },
        ],
        series: EV_SERIES_3,
        yTicks: [0, 3, 6, 9, 12],
        maxOverride: 11.4,
        fmtVal: (v) => v.toFixed(2),
        fmtTick: (v) => `${v}s`,
        callout: { groupIdx: 0, fromSeriesIdx: 1, toSeriesIdx: 2, label: '−20.6%' },
      });

      $('#evWholeTake').innerHTML = `Fluxon is fastest at every SSD capacity from <b>512 GiB (2.91 s)</b> to <b>3 TiB (2.51 s)</b> while avoiding LMCache’s non-monotonic spikes (4.05 s), and keeps <b>P99 TTFT</b> below the strongest baseline across <b>8 GPUs (−20.6%)</b>, <b>16 GPUs (−3.3%)</b>, and <b>32 GPUs (−5.8%)</b> as offered load scales with cluster size.`;
    }
  }

  $$('#evWhole .ev-tab').forEach((b) => b.addEventListener('click', () => {
    $$('#evWhole .ev-tab').forEach((x) => x.classList.toggle('active', x === b));
    curEvTab = b.dataset.evtab;
    renderEvidenceCard1();
  }));
  $$('#traceModelTabs .m-tab').forEach((b) => b.addEventListener('click', () => {
    $$('#traceModelTabs .m-tab').forEach((x) => x.classList.toggle('active', x === b));
    curTraceModel = b.dataset.tmodel;
    renderEvidenceCard1();
  }));
  renderEvidenceCard1();

  // Populate full 4-system Table 2 inside Card 1 drawer
  (() => {
    const sysRows = [
      { k: 'hi', name: 'HiCache + Mooncake' },
      { k: 'lm', name: 'LMCache + Mooncake' },
      { k: 'inf', name: 'InfiniStore (HiCache + AIBrix)' },
      { k: 'fx', name: 'Fluxon (Ours)', hl: true },
    ];
    const blockRows = (tag, d) => `
      <tr class="subhdr"><td colspan="9">${tag}</td></tr>
      ${sysRows.map((s) => `
        <tr class="${s.hl ? 'hl' : ''}">
          <td>${s.name}</td>
          <td>${d.conv.ttft[s.k][0].toFixed(2)}</td><td>${d.conv.ttft[s.k][1].toFixed(2)}</td>
          <td>${d.conv.tpot[s.k][0].toFixed(2)}</td><td>${d.conv.tpot[s.k][1].toFixed(2)}</td>
          <td>${d.tool.ttft[s.k][0].toFixed(2)}</td><td>${d.tool.ttft[s.k][1].toFixed(2)}</td>
          <td>${d.tool.tpot[s.k][0].toFixed(2)}</td><td>${d.tool.tpot[s.k][1].toFixed(2)}</td>
        </tr>`).join('')}`;
    $('#t2FullTable').innerHTML = `
      <thead>
        <tr>
          <th>System</th>
          <th>Conv TTFT<span>Avg (s)</span></th><th>Conv TTFT<span>P50 (s)</span></th>
          <th>Conv TPOT<span>Avg (ms)</span></th><th>Conv TPOT<span>P50 (ms)</span></th>
          <th>Agent TTFT<span>Avg (s)</span></th><th>Agent TTFT<span>P50 (s)</span></th>
          <th>Agent TPOT<span>Avg (ms)</span></th><th>Agent TPOT<span>P50 (ms)</span></th>
        </tr>
      </thead>
      <tbody>
        ${blockRows('(a) Qwen3-VL-8B · 4 instances (TP=1)', T2_FULL['8b'])}
        ${blockRows('(b) Qwen3-VL-32B · 2 instances (TP=2)', T2_FULL['32b'])}
      </tbody>`;
  })();

  // ------------------------------------------------------------ Card 2: 400s load-shift replay & Fig. 17 trace
  // 20 windows (20s each, 20..400s) digitized from Fig. 17; means match paper §5.3:
  // QPS: Fluxon 42.0, HiCache+MC 30.9, LMCache+MC 12.2 | P95 E2E: Fluxon 1.83s, HiCache+MC 3.75s, LMCache+MC 5.36s
  const FIG17 = {
    t: [20, 40, 60, 80, 100, 120, 140, 160, 180, 200, 220, 240, 260, 280, 300, 320, 340, 360, 380, 400],
    qps: {
      fx: [31.5, 43.2, 46.0, 35.4, 43.8, 48.6, 51.4, 56.2, 54.0, 34.8, 45.2, 48.0, 39.4, 43.0, 40.6, 36.8, 39.2, 34.6, 35.5, 32.8],
      hi: [24.0, 31.8, 33.4, 29.2, 31.6, 34.0, 36.2, 38.4, 35.8, 28.6, 32.4, 34.2, 29.8, 31.4, 30.2, 27.6, 28.8, 26.8, 27.4, 26.4],
      lm: [9.8, 12.4, 13.0, 11.6, 12.5, 13.4, 14.0, 14.6, 13.8, 11.2, 12.8, 13.2, 12.0, 12.4, 11.8, 11.2, 11.6, 10.8, 11.1, 10.8],
    },
    p95: {
      fx: [1.12, 1.38, 1.56, 2.58, 1.72, 1.64, 1.52, 1.48, 1.60, 2.86, 1.94, 1.76, 1.82, 1.74, 1.88, 1.96, 1.84, 2.04, 2.08, 2.08],
      hi: [2.45, 3.30, 3.72, 4.18, 3.66, 3.88, 4.12, 4.46, 4.20, 4.35, 3.82, 3.74, 3.68, 3.56, 3.80, 3.92, 3.64, 3.84, 3.38, 3.30],
      lm: [3.90, 4.95, 5.42, 5.88, 5.36, 5.62, 5.96, 6.42, 6.08, 6.14, 5.48, 5.36, 5.24, 5.10, 5.32, 5.44, 5.18, 5.22, 4.62, 4.51],
    },
    // Elastic local-private slot count out of 16 on GPU node under each window
    localSlots: [7, 9, 10, 8, 10, 11, 12, 13, 12, 9, 11, 11, 9, 10, 9, 8, 9, 8, 8, 7],
    hiStalls:   [0, 1,  2, 2,  1,  2,  3,  3,  3, 2,  2,  2, 1,  1, 1, 1, 1, 0, 0, 0],
  };

  (function initShiftReplay() {
    const n = FIG17.t.length;
    let idx = 7; // Start at 160s peak surge in static/initial view
    let playing = !SHOT;
    let timer = null;

    const btnToggle = $('#shiftToggle');
    const phaseBtns = $$('#evShift .rep-phase');
    const fill = $('#shiftFill');
    const lbl = $('#shiftWindowLbl');
    const meters = $('#shiftMeters');
    const stripHi = $('#slotStripHi');
    const stripFx = $('#slotStripFx');
    const hiLbl = $('#hiPartLbl');
    const fxLbl = $('#fxPartLbl');

    const rows = [
      { key: 'lm', label: 'LMCache + MC', color: '#b8b4ae', ours: false },
      { key: 'hi', label: 'HiCache + MC', color: '#788496', ours: false },
      { key: 'fx', label: 'Fluxon', color: EV_COL.fx, ours: true },
    ];

    function paint() {
      const tSec = FIG17.t[idx];
      const phaseIdx = idx < 6 ? 0 : idx < 13 ? 1 : 2;
      const phaseNames = ['RAMP & BURSTS', 'PEAK SURGE', 'SHIFTING WAVES'];
      const lagNote = (tSec === 80 || tSec === 200) ? ' · EWMA ADAPTATION' : '';
      lbl.textContent = `TRACE ${tSec - 20}–${tSec} S / 400 S · ${phaseNames[phaseIdx]}${lagNote}`;
      fill.style.width = `${((idx + 1) / n) * 100}%`;
      phaseBtns.forEach((b, bi) => b.classList.toggle('active', bi === phaseIdx));

      meters.innerHTML = rows.map((r) => {
        const q = FIG17.qps[r.key][idx];
        const p = FIG17.p95[r.key][idx];
        const w = Math.min(100, (q / 60) * 100);
        return `
          <div class="cv-m-row ${r.ours ? 'ours' : ''}">
            <span class="cv-m-name">${r.label}</span>
            <div class="cv-m-track"><div class="cv-m-fill" style="width:${w.toFixed(1)}%;background:${r.color}"></div></div>
            <span class="cv-m-val">${q.toFixed(1)} r/s <small>${p.toFixed(2)}s</small></span>
          </div>`;
      }).join('');

      const stalls = FIG17.hiStalls[idx];
      hiLbl.textContent = stalls > 0
        ? `Static 50% L2 / 50% L3 · ${stalls} L2 segments stalled`
        : 'Static 50% L2 / 50% L3 · fixed wall';
      stripHi.innerHTML = Array.from({ length: 16 }, (_, i) => {
        const isL2 = i < 8;
        const isStall = isL2 && i >= 8 - stalls;
        const cls = isStall ? 'hi-stall' : isL2 ? 'hi-l2' : 'hi-l3';
        const wall = i === 7 ? ' hi-wall' : '';
        return `<div class="slot-tile ${cls}${wall}">${isStall ? '!' : isL2 ? 'L2' : 'L3'}</div>`;
      }).join('');

      const loc = FIG17.localSlots[idx];
      const pct = Math.round((loc / 16) * 100);
      fxLbl.textContent = `Elastic ${pct}% local / ${100 - pct}% global · 0 copies`;
      stripFx.innerHTML = Array.from({ length: 16 }, (_, i) => {
        const isLoc = i < loc;
        return `<div class="slot-tile ${isLoc ? 'fx-loc' : 'fx-glo'}">${isLoc ? 'L' : 'G'}</div>`;
      }).join('');

      btnToggle.textContent = playing ? 'Pause' : 'Play';
    }

    function start() {
      if (timer) clearInterval(timer);
      playing = true;
      timer = setInterval(() => { idx = (idx + 1) % n; paint(); }, 650);
      paint();
    }
    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
      playing = false;
      paint();
    }

    btnToggle.addEventListener('click', () => (playing ? stop() : start()));
    phaseBtns.forEach((b) => b.addEventListener('click', () => {
      idx = Number(b.dataset.start);
      paint();
    }));

    paint();
    if (!SHOT) start();
  })();

  // Card 2 drawer: Fig. 17 400s QPS & P95 E2E curves
  function drawFig17(mode) {
    const svg = $('#fig17Svg');
    if (!svg) return;
    svg.innerHTML = '';
    const ox = 46, oy = 18, pw = 478, ph = 172;
    const isQps = mode === 'qps';
    const maxY = isQps ? 64 : 8;
    const ticks = isQps ? [0, 20, 40, 60] : [0, 2, 4, 6, 8];
    const X = (t) => ox + (t / 400) * pw;
    const Y = (v) => oy + ph - (v / maxY) * ph;

    // Highlight rapid load-change adaptation windows (60-80s, 180-200s) noted in §5.3
    [[60, 80], [180, 200]].forEach(([t0, t1]) => {
      el('rect', { x: X(t0), y: oy, width: X(t1) - X(t0), height: ph, fill: 'rgba(232, 96, 44, 0.08)' }, svg);
    });

    ticks.forEach((tk) => {
      el('line', { x1: ox, y1: Y(tk), x2: ox + pw, y2: Y(tk), stroke: '#ececef' }, svg);
      const t = el('text', { x: ox - 6, y: Y(tk) + 3.5, 'text-anchor': 'end', fill: '#8e8e98', 'font-family': 'IBM Plex Mono', 'font-size': 10 }, svg);
      t.textContent = isQps ? `${tk}` : `${tk}s`;
    });
    [0, 50, 100, 150, 200, 250, 300, 350, 400].forEach((sec) => {
      const t = el('text', { x: X(sec), y: oy + ph + 15, 'text-anchor': 'middle', fill: '#8e8e98', 'font-family': 'IBM Plex Mono', 'font-size': 10 }, svg);
      t.textContent = `${sec}s`;
    });
    const xl = el('text', { x: ox + pw / 2, y: oy + ph + 31, 'text-anchor': 'middle', fill: '#8e8e98', 'font-family': 'IBM Plex Mono', 'font-size': 10 }, svg);
    xl.textContent = isQps ? 'TRACE TIME · REQUEST THROUGHPUT (REQ/S)' : 'TRACE TIME · P95 END-TO-END LATENCY (S)';

    const src = isQps ? FIG17.qps : FIG17.p95;
    [
      { k: 'lm', stroke: '#a8a29e', dash: '3 3', w: 1.7 },
      { k: 'hi', stroke: '#64748b', dash: '6 3', w: 1.9 },
      { k: 'fx', stroke: EV_COL.fx, dash: '', w: 2.5 },
    ].forEach((s) => {
      const pts = FIG17.t.map((t, i) => `${X(t).toFixed(1)},${Y(src[s.k][i]).toFixed(1)}`).join(' ');
      el('polyline', { points: pts, fill: 'none', stroke: s.stroke, 'stroke-width': s.w, 'stroke-dasharray': s.dash, 'stroke-linejoin': 'round' }, svg);
    });

    $('#fig17Stats').innerHTML = isQps
      ? `<span>Mean QPS:</span><span>LMCache+MC <b>12.2 req/s</b></span><span>HiCache+MC <b>30.9 req/s</b></span><span>Fluxon <b class="acc-b">42.0 req/s (1.36×)</b></span>`
      : `<span>Mean P95 E2E:</span><span>LMCache+MC <b>5.36 s</b></span><span>HiCache+MC <b>3.75 s</b></span><span>Fluxon <b class="acc-b">1.83 s (2.05× lower)</b></span>`;
  }
  $$('#fig17Tabs .m-tab').forEach((b) => b.addEventListener('click', () => {
    $$('#fig17Tabs .m-tab').forEach((x) => x.classList.toggle('active', x === b));
    drawFig17(b.dataset.f17);
  }));
  drawFig17('qps');

  // ------------------------------------------------------------ Card 3: Root-cause attribution (Figs. 6, 15, 16)
  const FIG16 = {
    t: [60, 80, 100, 120, 140, 160, 180, 200, 220, 240, 260, 280, 300],
    sharegpt: {
      fx:  [83.8, 86.2, 85.6, 86.8, 87.9, 86.4, 88.6, 87.1, 88.4, 87.6, 86.9, 88.2, 87.8],
      hi:  [68.0, 74.2, 56.4, 72.0, 52.8, 74.6, 58.0, 71.4, 49.6, 73.8, 55.2, 70.6, 62.4],
      inf: [62.0, 44.0, 70.2, 38.6, 66.4, 42.0, 68.8, 35.4, 64.2, 46.8, 67.0, 41.2, 58.6],
      lm:  [42.0, 28.4, 48.6, 24.2, 44.8, 31.0, 51.2, 22.6, 46.4, 29.8, 45.0, 26.4, 39.2],
    },
    tool: {
      fx:  [36.0, 54.2, 42.8, 61.4, 48.6, 68.2, 53.4, 74.6, 64.0, 81.2, 72.8, 86.4, 82.6],
      hi:  [28.4, 45.0, 33.6, 49.2, 37.8, 54.6, 41.2, 60.4, 48.6, 64.2, 52.0, 63.8, 58.4],
      inf: [26.0, 43.2, 31.0, 47.8, 35.4, 58.0, 39.6, 62.8, 46.2, 66.4, 49.4, 61.2, 55.0],
      lm:  [21.4, 34.6, 24.8, 38.2, 27.6, 42.4, 31.0, 46.8, 35.2, 51.4, 38.6, 48.2, 43.0],
    },
  };

  function drawHitRate(ds) {
    const svg = $('#evHitSvg');
    if (!svg) return;
    svg.innerHTML = '';
    const ox = 42, oy = 16, pw = 404, ph = 180;
    const X = (t) => ox + ((t - 60) / 240) * pw;
    const Y = (v) => oy + ph - (v / 100) * ph;

    [0, 25, 50, 75, 100].forEach((tk) => {
      if (tk > 0) el('line', { x1: ox, y1: Y(tk), x2: ox + pw, y2: Y(tk), stroke: '#e6e6ea', 'stroke-dasharray': '3 3' }, svg);
      const t = el('text', { x: ox - 7, y: Y(tk) + 3.5, 'text-anchor': 'end', fill: '#8e8e98', 'font-family': 'IBM Plex Mono', 'font-size': 10 }, svg);
      t.textContent = `${tk}%`;
    });
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy + ph, stroke: '#18181b', 'stroke-width': 1.2 }, svg);
    el('line', { x1: ox, y1: oy + ph, x2: ox + pw, y2: oy + ph, stroke: '#18181b', 'stroke-width': 1.2 }, svg);

    [60, 120, 180, 240, 300].forEach((sec) => {
      const t = el('text', { x: X(sec), y: oy + ph + 16, 'text-anchor': 'middle', fill: '#8e8e98', 'font-family': 'IBM Plex Mono', 'font-size': 10 }, svg);
      t.textContent = `${sec}s`;
    });
    const xl = el('text', { x: ox + pw / 2, y: oy + ph + 32, 'text-anchor': 'middle', fill: '#8e8e98', 'font-family': 'IBM Plex Mono', 'font-size': 10 }, svg);
    xl.textContent = 'TRACE TIME AFTER 60 S WARM-UP';

    const src = FIG16[ds];
    [
      { k: 'inf', stroke: '#cbd5e1', dash: '2 2.5', w: 1.5 },
      { k: 'lm', stroke: '#a8a29e', dash: '4 3', w: 1.6 },
      { k: 'hi', stroke: '#64748b', dash: '', w: 1.8 },
      { k: 'fx', stroke: EV_COL.fx, dash: '', w: 2.6 },
    ].forEach((s) => {
      const pts = FIG16.t.map((t, i) => `${X(t).toFixed(1)},${Y(src[s.k][i]).toFixed(1)}`).join(' ');
      el('polyline', { points: pts, fill: 'none', stroke: s.stroke, 'stroke-width': s.w, 'stroke-dasharray': s.dash, 'stroke-linejoin': 'round' }, svg);
    });

    if (ds === 'sharegpt') {
      const badge = el('text', { x: X(180), y: Y(89) - 7, 'text-anchor': 'middle', fill: EV_COL.fxStroke, 'font-family': 'Space Grotesk', 'font-size': 12, 'font-weight': 700 }, svg);
      badge.textContent = '84–90% sustained';
    }
    $('#hitNote').textContent = ds === 'sharegpt'
      ? 'After warm-up (0–60 s), Fluxon sustains 84.5–89.5% hit rate across 120–240 s while siloed tiers evict and recompute first-round session prefixes.'
      : 'Tool&Agent introduces shifting system prompts over time, yet Fluxon consistently retains the highest prefix-hit ratio across every burst window.';
  }
  $$('#hitTabs .m-tab').forEach((b) => b.addEventListener('click', () => {
    $$('#hitTabs .m-tab').forEach((x) => x.classList.toggle('active', x === b));
    drawHitRate(b.dataset.hit);
  }));
  drawHitRate('sharegpt');

  // Card 3 right: Normalized architecture overhead bars (Tool&Agent Qwen3-VL-8B Table 2a)
  (() => {
    const base = 1.69;
    const rows = [
      { label: 'Fluxon · unified local–global pool', val: 1.69, extra: '1.69 s · 40.4 ms TPOT', fill: EV_COL.fx, ours: true },
      { label: 'HiCache + Mooncake · engine-native L2 + L3', val: 2.07, extra: '2.07 s · +22.5%', fill: '#94a3b8' },
      { label: 'LMCache + Mooncake · middleware L2 + L3', val: 2.38, extra: '2.38 s · +40.8%', fill: '#b8b4ae' },
      { label: 'InfiniStore · HiCache + AIBrix + InfiniStore', val: 3.81, extra: '3.81 s · +125.4%', fill: '#52525b' },
    ];
    const maxRatio = 3.81 / base;
    $('#attrNormBars').innerHTML = rows.map((r) => {
      const ratio = r.val / base;
      const pct = (ratio / maxRatio) * 100;
      return `
        <div class="norm-row ${r.ours ? 'ours' : ''}">
          <div class="norm-top">
            <span class="norm-label">${r.label}</span>
            <span class="norm-val">${ratio.toFixed(2)}× <small>${r.extra}</small></span>
          </div>
          <div class="norm-track"><div class="norm-fill" style="width:${pct.toFixed(1)}%;background:${r.fill}"></div></div>
        </div>`;
    }).join('');
  })();

  // Card 3 drawer: TBT SLO attainment (Fig. 15 · LLaMA-1.3-8B & 70B)
  const FIG15 = {
    '8b': {
      rates: [5, 10, 15, 20, 25, 30, 35, 40],
      hi:  [99.8, 99.3, 98.7, 98.2, 97.6, 97.0, 96.5, 96.1],
      fx:  [99.7, 99.1, 98.3, 97.7, 96.9, 96.2, 95.5, 94.9],
      inf: [99.5, 98.6, 97.8, 97.0, 96.4, 95.9, 95.5, 95.1],
      lm:  [99.3, 98.2, 97.0, 96.2, 95.5, 94.8, 94.2, 93.6],
      note: 'LLaMA-1.3-8B (50 ms TBT SLO): Fluxon tracks within 0.5–1.2% of HiCache + Mooncake across 5–40 req/s (97.7% at 20 req/s, 95.5% at 35 req/s) while delivering up to 1.81× faster prefill.',
    },
    '70b': {
      rates: [2, 4, 6, 8, 10, 12, 14, 16],
      hi:  [98.6, 96.5, 96.8, 97.6, 98.1, 98.3, 98.4, 98.6],
      fx:  [94.3, 94.5, 96.4, 97.4, 97.8, 98.0, 98.2, 98.5],
      inf: [98.1, 96.2, 96.6, 97.2, 97.9, 98.1, 98.3, 98.4],
      lm:  [97.5, 96.3, 96.5, 97.4, 97.7, 98.0, 98.2, 98.1],
      note: 'LLaMA-1.3-70B (100 ms TBT SLO): once cache warm-up and continuous batching amortize initial KV loads (≥8 req/s), Fluxon converges to 97.4–98.5% SLO attainment alongside 14.9% lower TTFT.',
    },
  };

  function drawSlo(modelKey) {
    const svg = $('#sloSvg');
    if (!svg) return;
    svg.innerHTML = '';
    const d = FIG15[modelKey];
    const ox = 48, oy = 16, pw = 474, ph = 168;
    const minY = 93, maxY = 100.2;
    const rMin = d.rates[0], rMax = d.rates[d.rates.length - 1];
    const X = (r) => ox + ((r - rMin) / (rMax - rMin)) * pw;
    const Y = (v) => oy + ph - ((v - minY) / (maxY - minY)) * ph;

    [94, 96, 98, 100].forEach((tk) => {
      el('line', { x1: ox, y1: Y(tk), x2: ox + pw, y2: Y(tk), stroke: '#ececef' }, svg);
      const t = el('text', { x: ox - 6, y: Y(tk) + 3.5, 'text-anchor': 'end', fill: '#8e8e98', 'font-family': 'IBM Plex Mono', 'font-size': 10 }, svg);
      t.textContent = `${tk}%`;
    });
    d.rates.forEach((r) => {
      const t = el('text', { x: X(r), y: oy + ph + 15, 'text-anchor': 'middle', fill: '#8e8e98', 'font-family': 'IBM Plex Mono', 'font-size': 10 }, svg);
      t.textContent = `${r}`;
    });
    const xl = el('text', { x: ox + pw / 2, y: oy + ph + 31, 'text-anchor': 'middle', fill: '#8e8e98', 'font-family': 'IBM Plex Mono', 'font-size': 10 }, svg);
    xl.textContent = 'REQUEST ARRIVAL RATE (REQ/S)';

    [
      { k: 'inf', stroke: '#94a3b8', dash: '2 2.5', w: 1.6 },
      { k: 'lm', stroke: '#a8a29e', dash: '5 3', w: 1.7 },
      { k: 'hi', stroke: '#475569', dash: '', w: 2.0 },
      { k: 'fx', stroke: EV_COL.fx, dash: '', w: 2.5 },
    ].forEach((s) => {
      const pts = d.rates.map((r, i) => `${X(r).toFixed(1)},${Y(d[s.k][i]).toFixed(1)}`).join(' ');
      el('polyline', { points: pts, fill: 'none', stroke: s.stroke, 'stroke-width': s.w, 'stroke-dasharray': s.dash }, svg);
      d.rates.forEach((r, i) => el('circle', { cx: X(r), cy: Y(d[s.k][i]), r: 3, fill: '#fff', stroke: s.stroke, 'stroke-width': 1.7 }, svg));
    });
    $('#sloNote').textContent = d.note;
  }
  $$('#sloTabs .m-tab').forEach((b) => b.addEventListener('click', () => {
    $$('#sloTabs .m-tab').forEach((x) => x.classList.toggle('active', x === b));
    drawSlo(b.dataset.slo);
  }));
  drawSlo('8b');

  // ------------------------------------------------------------ bibtex copy
  $('#copyBib').addEventListener('click', async (e) => {
    try { await navigator.clipboard.writeText($('#bibText').textContent); e.target.textContent = 'Copied'; }
    catch { e.target.textContent = 'Select & copy'; }
    setTimeout(() => (e.target.textContent = 'Copy'), 1600);
  });
})();
