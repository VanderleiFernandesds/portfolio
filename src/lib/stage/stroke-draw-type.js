// Contorno que se desenha a caneta e depois enche de baixo para cima como líquido.
// Porte em JS puro do componente React "StrokeDrawType": cada palavra vira um SVG
// inline dimensionado em em, então o texto acompanha a tipografia e quebra de linha do h1.
// Passar o mouse esvazia o preenchimento; a máscara usa filtro "goo" para o líquido
// grudar no topo das letras em gotas antes de descer.

const SVG_NS = 'http://www.w3.org/2000/svg';
const FS = 100; // tamanho da fonte em unidades do SVG; o viewBox escala para o em real
const DASH_MAX = 900;
const TIP = 7;
const DROPS = 3;
const SAMPLES = 9;

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

function cubicBezier(x1, y1, x2, y2) {
  const ax = 3 * x1 - 3 * x2 + 1, bx = 3 * x2 - 6 * x1, cx = 3 * x1;
  const ay = 3 * y1 - 3 * y2 + 1, by = 3 * y2 - 6 * y1, cy = 3 * y1;
  const sx = (t) => ((ax * t + bx) * t + cx) * t;
  const sy = (t) => ((ay * t + by) * t + cy) * t;
  const dx = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= (sx(t) - x) / d;
    }
    return sy(clamp01(t));
  };
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

const drawEase = cubicBezier(0.55, 0.06, 0.35, 1);
const fillEase = cubicBezier(0.3, 0, 0.2, 1);

const svgEl = (tag, attrs = {}) => {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
};

let uidCounter = 0;

/**
 * Substitui o texto de `element` pelo efeito. O texto original continua acessível
 * via .sr-only; os SVGs ficam aria-hidden.
 */
export function mountStrokeDrawType(element, {
  strokeWidth = 1.6, // px na escala de 160px do original; aqui relativo a FS
  duration = 1.5,
  stagger = 0.11,
  delay = 0.15,
  drainOnHover = true,
  reducedMotion = false,
  onDrawn = null, // chamado uma vez, quando o contorno de todas as letras termina
} = {}) {
  const text = element.textContent.trim();
  const words = text.split(/\s+/);
  const style = getComputedStyle(element);
  const sw = (strokeWidth * FS) / 160;
  const textStyle = {
    'font-size': FS,
    style: `font-family:${style.fontFamily};font-weight:${style.fontWeight};letter-spacing:${style.letterSpacing === 'normal' ? '0' : parseFloat(style.letterSpacing) / parseFloat(style.fontSize) + 'em'};font-kerning:normal`,
  };

  element.textContent = '';
  const srText = document.createElement('span');
  srText.className = 'sr-only';
  srText.textContent = text;
  element.append(srText);

  // Uma palavra por SVG, separadas por espaço real para o navegador poder quebrar a linha.
  const wordEls = words.map((word, wi) => {
    if (wi > 0) element.append(document.createTextNode(' '));
    const svg = svgEl('svg', { 'aria-hidden': 'true', focusable: 'false', class: 'stroke-word', viewBox: '0 -100 600 130' });
    const measure = svgEl('text', { x: 0, y: 0, visibility: 'hidden', ...textStyle });
    measure.textContent = word;
    svg.append(measure);
    element.append(svg);
    return { word, svg, measure };
  });

  const letters = []; // todas as letras, em ordem global, para o escalonamento contínuo
  const state = {
    clock: 0,
    hoverOn: false,
    started: false,
    raf: 0,
    last: 0,
  };

  function build() {
    letters.length = 0;
    for (const w of wordEls) {
      let box;
      try { box = w.measure.getBBox(); } catch { return false; }
      if (!box.width) return false;
      w.letters = [];
      let idx = 0;
      for (const ch of Array.from(w.word)) {
        const start = w.measure.getStartPositionOfChar(idx);
        const ext = w.measure.getExtentOfChar(idx);
        w.letters.push({ ch, x: start.x, left: ext.x, right: ext.x + ext.width, dash: Math.min(DASH_MAX, 2.4 * ext.width + FS * 1.05), word: w });
        idx += ch.length;
      }
      const pad = sw * 2 + FS * 0.05;
      w.pad = pad;
      w.vb = [box.x - pad, box.y - pad, box.width + pad * 2, box.height + pad * 2];
      w.top = box.y;
      w.bottom = box.y + box.height;
      letters.push(...w.letters);
    }

    const rand = mulberry32(hashString(text));
    for (const w of wordEls) {
      const id = `sdt-${++uidCounter}`;
      const [vx, vy, vw, vh] = w.vb;
      const { svg } = w;
      svg.textContent = '';
      svg.setAttribute('viewBox', w.vb.map((v) => v.toFixed(2)).join(' '));
      // Dimensiona em em e alinha a linha de base do SVG com a do texto ao redor.
      svg.style.width = `${(vw / FS).toFixed(4)}em`;
      svg.style.height = `${(vh / FS).toFixed(4)}em`;
      // Margens negativas compensam o respiro do viewBox, mantendo o espaçamento original.
      svg.style.marginInline = `${(-w.pad / FS).toFixed(4)}em`;
      svg.style.verticalAlign = `${(-(vy + vh) / FS).toFixed(4)}em`;

      const region = { x: vx, y: vy - FS * 0.3, width: vw, height: vh + FS * 0.6 };
      const defs = svgEl('defs');
      const goo = svgEl('filter', { id: `${id}-goo`, filterUnits: 'userSpaceOnUse', ...region, 'color-interpolation-filters': 'sRGB' });
      goo.append(
        svgEl('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: FS * 0.032, result: 'b' }),
        svgEl('feColorMatrix', { in: 'b', type: 'matrix', values: '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9', result: 'g' }),
        svgEl('feGaussianBlur', { in: 'g', stdDeviation: FS * 0.008 }),
      );
      const mask = svgEl('mask', { id: `${id}-mask`, maskUnits: 'userSpaceOnUse', ...region });
      const maskGroup = svgEl('g', { filter: `url(#${id}-goo)`, fill: '#fff' });
      mask.append(maskGroup);
      const glow = svgEl('filter', { id: `${id}-glow`, filterUnits: 'userSpaceOnUse', x: vx, y: vy, width: vw, height: vh, 'color-interpolation-filters': 'sRGB' });
      const merge = svgEl('feMerge');
      merge.append(svgEl('feMergeNode', { in: 'halo' }), svgEl('feMergeNode', { in: 'halo' }), svgEl('feMergeNode', { in: 'SourceGraphic' }));
      glow.append(svgEl('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: FS * 0.03, result: 'halo' }), merge);
      defs.append(goo, mask, glow);

      const fillGroup = svgEl('g', { mask: `url(#${id}-mask)`, class: 'stroke-word__fill' });
      const strokeGroup = svgEl('g', { fill: 'none', 'stroke-width': sw, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', class: 'stroke-word__stroke' });
      const tipGroup = svgEl('g', { fill: 'none', 'stroke-width': sw * 2.4, 'stroke-linecap': 'round', class: 'stroke-word__tip' });
      if (!reducedMotion) tipGroup.setAttribute('filter', `url(#${id}-glow)`);

      for (const l of w.letters) {
        const fillText = svgEl('text', { x: l.x, y: 0, ...textStyle });
        fillText.textContent = l.ch;
        fillGroup.append(fillText);
        l.stroke = svgEl('text', { x: l.x, y: 0, ...textStyle });
        l.stroke.textContent = l.ch;
        l.stroke.style.opacity = '0';
        strokeGroup.append(l.stroke);
        l.tip = svgEl('text', { x: l.x, y: 0, ...textStyle });
        l.tip.textContent = l.ch;
        l.tip.style.opacity = '0';
        tipGroup.append(l.tip);
        l.surface = svgEl('path');
        maskGroup.append(l.surface);

        const lw = l.right - l.left;
        l.drops = [];
        for (let d = 0; d < DROPS; d++) {
          const drop = {
            x: l.left + lw * (0.2 + 0.6 * ((d + 0.5) / DROPS)) + (rand() - 0.5) * lw * 0.15,
            r: FS * (0.035 + rand() * 0.035),
            k: 55 + rand() * 110,
            off: FS * (0.02 + rand() * 0.04),
            y: 1e4,
            v: 0,
          };
          drop.el = svgEl('circle', { cx: drop.x, cy: w.bottom + FS, r: drop.r });
          maskGroup.append(drop.el);
          l.drops.push(drop);
        }
        l.drain = 0;
        l.hoverAt = 0;
        l.surfaceY = 0;
      }
      w.maskId = `${id}-mask`;
      w.fillGroup = fillGroup;
      svg.append(defs, fillGroup, strokeGroup, tipGroup);
    }
    return true;
  }

  const n = () => letters.length;
  const fillStart = duration * 0.58;
  const fillDur = duration * 0.85;
  const total = () => delay + Math.max(0, n() - 1) * stagger + fillStart + fillDur;

  function paint(draw, level, t, dt, settle) {
    let i = 0;
    for (const w of wordEls) {
      const lo = w.top - FS * 0.12;
      const hi = w.bottom + FS * 0.16;
      let anyPartial = false;
      let allFull = true;
      let dropsSettled = true;
      for (const l of w.letters) {
        const p = draw[i];
        if (p >= 1) {
          l.stroke.style.strokeDasharray = 'none';
          l.stroke.style.strokeDashoffset = '0';
        } else {
          l.stroke.style.strokeDasharray = `${l.dash} ${l.dash}`;
          l.stroke.style.strokeDashoffset = (l.dash * (1 - p)).toFixed(2);
        }
        l.stroke.style.opacity = p <= 0 ? '0' : '1';
        l.tip.style.strokeDasharray = `${TIP} ${DASH_MAX * 2}`;
        l.tip.style.strokeDashoffset = (-(p * l.dash - TIP)).toFixed(2);
        l.tip.style.opacity = (p > 0 && p < 1 ? Math.min(1, p * 12, (1 - p) * 6) : 0).toFixed(3);

        const lv = clamp01(level[i]);
        if (lv > 0 && lv < 1) anyPartial = true;
        if (lv < 1) allFull = false;
        const y = hi + (lo - hi) * lv;
        const prev = l.surfaceY || y;
        l.surfaceY = y;
        const vel = dt > 0 ? (y - prev) / dt : 0;
        const amp = Math.min(FS * 0.035, Math.abs(vel) * 0.012) + (lv > 0 && lv < 1 ? FS * 0.008 : 0);
        const x0 = l.left - FS * 0.08;
        const x1 = l.right + FS * 0.08;
        let d = `M${x0.toFixed(1)} ${(hi + FS).toFixed(1)}`;
        for (let k = 0; k <= SAMPLES; k++) {
          const x = x0 + ((x1 - x0) * k) / SAMPLES;
          const wy = y + amp * Math.sin(x * 0.11 + t * 7 + i * 1.7) + amp * 0.5 * Math.sin(x * 0.27 - t * 4.3);
          d += `L${x.toFixed(1)} ${wy.toFixed(1)}`;
        }
        d += `L${x1.toFixed(1)} ${(hi + FS).toFixed(1)}Z`;
        l.surface.setAttribute('d', d);

        for (const drop of l.drops) {
          const target = y + drop.off + drop.r;
          if (settle || dt <= 0 || drop.y > 9e3) {
            drop.y = target;
            drop.v = 0;
          } else {
            // Mola amortecida em subpassos: gotas lentas ficam penduradas quando a superfície desce.
            const h = dt / 3;
            for (let q = 0; q < 3; q++) {
              drop.v += (-drop.k * (drop.y - target) - 11 * drop.v) * h;
              drop.y += drop.v * h;
            }
          }
          if (Math.abs(drop.v) >= 0.5) dropsSettled = false;
          drop.el.setAttribute('cy', drop.y.toFixed(2));
        }
        i++;
      }
      // Máscara totalmente cheia vira preenchimento simples: dispensa o filtro goo.
      w.fillGroup.setAttribute('mask', allFull && !anyPartial && dropsSettled ? 'none' : `url(#${w.maskId})`);
    }
  }

  let draw = new Float64Array(0);
  let level = new Float64Array(0);

  function frame(dt) {
    state.clock += dt;
    const t = state.clock;
    let moving = t < total() + 0.1;
    letters.forEach((l, i) => {
      const s0 = delay + i * stagger;
      draw[i] = drawEase(clamp01((t - s0) / duration));
      level[i] = fillEase(clamp01((t - s0 - fillStart) / fillDur));
      const target = state.hoverOn && drainOnHover && t >= l.hoverAt ? 1 : 0;
      // Esvaziar é mais lento que reencher.
      const step = dt / (target > l.drain ? duration * 0.85 : duration * 0.6);
      l.drain = target > l.drain ? Math.min(target, l.drain + step) : Math.max(target, l.drain - step);
      if (l.drain !== target) moving = true;
      level[i] *= 1 - fillEase(l.drain);
      for (const drop of l.drops) if (Math.abs(drop.v) > 0.5) moving = true;
    });
    paint(draw, level, t, dt, false);
    if (!state.drawnNotified && t >= delay + Math.max(0, n() - 1) * stagger + duration) {
      state.drawnNotified = true;
      onDrawn?.();
    }
    return moving || state.hoverOn;
  }

  function tick(now) {
    const dt = state.last ? Math.min(0.05, (now - state.last) / 1000) : 0;
    state.last = now;
    if (frame(dt)) state.raf = requestAnimationFrame(tick);
    else { state.raf = 0; state.last = 0; }
  }

  function wake() {
    if (!state.raf) state.raf = requestAnimationFrame(tick);
  }

  function start() {
    if (state.disposed) return;
    if (!build()) {
      onDrawn?.(); // sem animação, não há o que esperar
      return;
    }
    draw = new Float64Array(n());
    level = new Float64Array(n());
    if (reducedMotion) {
      draw.fill(1);
      level.fill(1);
      paint(draw, level, 0, 0, true);
      onDrawn?.();
      return;
    }
    paint(draw, level, 0, 0, true);
    state.started = true;
    wake();

    if (!drainOnHover) return;
    // A letra mais próxima do cursor esvazia primeiro; as vizinhas seguem em onda.
    const letterAt = (cx, cy) => {
      let best = 0, bestD = Infinity;
      letters.forEach((l, i) => {
        const r = l.word.svg.getBoundingClientRect();
        const [vx, , vw] = l.word.vb;
        const lx = r.left + (((l.left + l.right) / 2 - vx) / vw) * r.width;
        const dd = Math.hypot(lx - cx, (r.top + r.height / 2 - cy) * 2);
        if (dd < bestD) { bestD = dd; best = i; }
      });
      return best;
    };
    element.addEventListener('pointerenter', (e) => {
      state.hoverOn = true;
      const origin = letterAt(e.clientX, e.clientY);
      letters.forEach((l, i) => { l.hoverAt = state.clock + Math.abs(i - origin) * 0.045; });
      wake();
    });
    element.addEventListener('pointerleave', () => {
      state.hoverOn = false;
      wake();
    });
  }

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(start);

  // Desfaz o efeito e devolve o texto original (usado ao desmontar o componente).
  return function dispose() {
    state.disposed = true;
    cancelAnimationFrame(state.raf);
    state.raf = 0;
    element.textContent = text;
  };
}
