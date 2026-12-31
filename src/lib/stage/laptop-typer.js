import { ABOUT } from '../../data/content.js';
import { getLang, tr } from '../i18n.js';

/* Texto da tela do laptop na fase "Sobre mim": as palavras aparecem apagadas e acendem
   uma a uma conforme a rolagem (mesma ideia do MagicText). Na fase de projetos a mesma
   tela passa a mostrar as capturas dos sites. */

/**
 * @param {{ canvas: HTMLCanvasElement, refresh: () => void }} screen Tela da cena 3D.
 * @param {() => number} getProgress Progresso atual da rolagem (0 a 1).
 */
export function startLaptopTyper(screen, getProgress) {
  // Palavras na ordem de leitura; quebra de parágrafo vira um item próprio.
  // Refeitas quando o idioma muda.
  var WORDS = [], COUNT = 0, wordsLang;
  function setWords() {
    if (wordsLang === getLang()) return;
    wordsLang = getLang();
    var re = /\n+|\S+/g, text = tr(ABOUT).join('\n\n'), m;
    WORDS = [];
    COUNT = 0;
    while ((m = re.exec(text))) {
      if (m[0][0] === '\n') WORDS.push({ brk: true });
      else WORDS.push({ text: m[0], order: COUNT++ });
    }
  }
  // Faixa da rolagem em que o texto acende: começa com a tela já visível e termina antes
  // de ela escurecer para o giro do laptop (0.236).
  var REVEAL_FROM = 0.11, REVEAL_TO = 0.225, DIM = 0.2;

  /* ---------- desenho ---------- */
  var LW = 1550, LH = 1000;           // coordenadas logicas da tela
  var PAD_X, PAD_Y, MAXW, SIZE, LINE;
  // Em telas estreitas o laptop fica pequeno: letra maior, margens e entrelinha menores
  // para o texto continuar legível e ainda caber inteiro na tela.
  var NARROW = window.matchMedia('(max-width: 640px)');
  function setLayout() {
    var narrow = NARROW.matches;
    PAD_X = narrow ? 70 : 140;
    PAD_Y = narrow ? 70 : 130;
    MAXW = LW - PAD_X * 2;
    SIZE = narrow ? 57 : 46;
    LINE = SIZE * (narrow ? 1.36 : 1.5);
  }
  var PARAGRAPH = 1.6;               // salto entre parágrafos, em linhas
  setLayout();

  var PROJECTS = ['/assets/img/projetos/projeto-1.webp', '/assets/img/projetos/projeto-2.webp'].map(function (src) { var im = new Image(); im.decoding = 'async'; im.src = src; return im; });
  function clamp01(x) { return Math.max(0, Math.min(1, x)); }
  function smooth(a, b, x) { var t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  var PROJ_META = [
    { title: 'Pichau Redesign', url: 'pichau-redesign' },
    { title: 'Atlas Workspace', url: 'atlas-workspace / dashboard' }
  ];
  // Desenha uma "tela de notebook": barra de menu, janela do navegador, pagina e dock
  function drawScreenUI(ctx, im, meta, alpha, family, contentOnly) {
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    var wx = 0, wy = 30, ww = LW, th = 70, pageH = ww * 915 / 1896;
    ctx.textBaseline = 'middle';
    // papel de parede
    if (!contentOnly) {
      var wg = ctx.createLinearGradient(0, 0, LW, LH);
      wg.addColorStop(0, '#000'); wg.addColorStop(1, '#000');
      ctx.fillStyle = wg; ctx.fillRect(0, 0, LW, LH);
    }
    // O conjunto (menu, navegador e página) desce um pouco, sem se separar.
    ctx.translate(0, 50);
    if (!contentOnly) {
    // barra de menu
    ctx.fillStyle = 'rgba(10,12,18,.72)'; ctx.fillRect(0, 0, LW, 30);
    ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.font = '600 15px ' + family; ctx.textBaseline = 'middle';
    ctx.fillText('\u25CF', 18, 15);
    ctx.font = '600 15px ' + family; ctx.fillText(tr('Navegador', 'Browser'), 44, 15);
    ctx.font = '400 15px ' + family; ctx.fillStyle = 'rgba(255,255,255,.8)';
    var mx = 44 + ctx.measureText(tr('Navegador', 'Browser')).width + 26; tr({ pt: ['Arquivo', 'Editar', 'Visualizar', 'Janela', 'Ajuda'], en: ['File', 'Edit', 'View', 'Window', 'Help'] }).forEach(function (m) { ctx.fillText(m, mx, 15); mx += ctx.measureText(m).width + 22; });
    var d = new Date(), hh = ('0' + d.getHours()).slice(-2), mm = ('0' + d.getMinutes()).slice(-2);
    ctx.textAlign = 'right'; ctx.fillText(hh + ':' + mm, LW - 18, 15); ctx.textAlign = 'left';
    // janela do navegador
    ctx.fillStyle = '#202227'; ctx.fillRect(wx, wy, ww, th);
    [['#ff5f57', 26], ['#febc2e', 50], ['#28c840', 74]].forEach(function (c) { ctx.fillStyle = c[0]; ctx.beginPath(); ctx.arc(c[1], wy + 22, 7, 0, Math.PI * 2); ctx.fill(); });
    }
    // aba
    ctx.fillStyle = '#2d3036'; rr(ctx, 100, wy + 8, 260, 30, 9); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.font = '500 14px ' + family; ctx.fillText(meta.title, 120, wy + 23);
    ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillText('\u00D7', 338, wy + 23);
    // barra de endereco
    ctx.fillStyle = '#16181c'; rr(ctx, 100, wy + 42, LW - 200, 22, 11); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.font = '400 13px ' + family; ctx.fillText('\uD83D\uDD12', 114, wy + 53);
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillText(meta.url, 136, wy + 53);
    // pagina
    var py = wy + th;
    if (im.complete && im.naturalWidth) {
      ctx.drawImage(im, wx, py, ww, pageH);
      py += pageH;
    }
    ctx.restore();
  }

  // Diminui a letra até o texto inteiro caber na altura da tela (depende do idioma e da largura).
  function fitText(ctx, family) {
    var ratio = LINE / SIZE;
    for (;;) {
      ctx.font = '500 ' + SIZE + 'px ' + family;
      var space = ctx.measureText(' ').width, x = 0, lines = 0;
      for (var n = 0; n < WORDS.length; n++) {
        if (WORDS[n].brk) { lines += PARAGRAPH; x = 0; continue; }
        var width = ctx.measureText(WORDS[n].text).width;
        if (x > 0 && x + width > MAXW) { lines++; x = 0; }
        x += width + space;
      }
      if (PAD_Y + SIZE + lines * LINE <= LH - PAD_Y / 2 || SIZE <= 24) return;
      SIZE -= 1;
      LINE = SIZE * ratio;
    }
  }

  function render(scr) {
    var cv = scr.canvas, ctx = cv.getContext('2d');
    if (!ctx) return;
    var r = cv.width / LW;
    var family = getComputedStyle(document.body).fontFamily || 'sans-serif';
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(r, 0, 0, r, 0, 0);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    try { ctx.letterSpacing = '0px'; ctx.wordSpacing = '0px'; ctx.fontKerning = 'normal'; } catch (e) {}
    ctx.globalAlpha = 1;

    // Quebra as palavras em linhas e acende cada uma no seu trecho da rolagem.
    setLayout();
    setWords();
    fitText(ctx, family);
    var pv = getProgress();
    var lit = clamp01((pv - REVEAL_FROM) / (REVEAL_TO - REVEAL_FROM)) * COUNT;
    var space = ctx.measureText(' ').width;
    var x = PAD_X, line = 0;
    for (var n = 0; n < WORDS.length; n++) {
      var w = WORDS[n];
      if (w.brk) { line += PARAGRAPH; x = PAD_X; continue; }
      var ww = ctx.measureText(w.text).width;
      if (x > PAD_X && x + ww > PAD_X + MAXW) { line++; x = PAD_X; }
      var a = DIM + (1 - DIM) * clamp01(lit - w.order);
      ctx.fillStyle = 'rgba(255,255,255,' + (0.92 * a) + ')';
      ctx.fillText(w.text, x, PAD_Y + SIZE + line * LINE);
      x += ww + space;
    }

    // fase de projetos (laptop na esquerda)
    var a1 = smooth(.512, .544, pv), a2 = smooth(.64, .672, pv);
    // tela preta durante as transicoes (giros, deslize e fechamento)
    var blk = smooth(.236, .256, pv);
    if (blk > 0) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = 'rgba(0,0,0,' + blk + ')';
      ctx.fillRect(0, 0, cv.width, cv.height);
    }
    var out = 1 - smooth(.72, .75, pv);
    if (a1 * out > 0) {
      ctx.setTransform(r, 0, 0, r, 0, 0);
      ctx.textAlign = 'left';
      drawScreenUI(ctx, PROJECTS[0], PROJ_META[0], a1 * out, family);
      drawScreenUI(ctx, PROJECTS[1], PROJ_META[1], a2 * out, family, true);
    }
    scr.refresh();
  }

  var lastRender = 0;
  var raf = 0;
  function loop() {
    raf = requestAnimationFrame(loop);
    if (document.hidden) return;
    var t = performance.now(); if (t - lastRender < 33) return; lastRender = t; // ~30 fps bastam para o texto
    render(screen);
  }
  raf = requestAnimationFrame(loop);

  // Para o loop (usado ao desmontar o componente).
  return function stop() { cancelAnimationFrame(raf); };
}
