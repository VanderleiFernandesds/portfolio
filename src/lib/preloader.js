// Tela de carregamento (#preloader, no index.html): o logo se preenche conforme os
// arquivos da primeira tela chegam, sobre o fundo animado do site. `preloaderDone` avisa quando ela sai.
const FILES = [
  '/assets/img/logo-vanderlei-fernandes.png',
  '/assets/img/retrato-fade.webp',
  '/assets/img/adesivos.webp',
  `/assets/img/fundo-${document.documentElement.classList.contains('dark') ? 'dark' : 'light'}-wide.webp`,
];
const HOLD_MS = 1800; // tempo do "BEM-VINDO" na tela depois que a página está pronta
const MAX_MS = 8000; // nunca prende a página se algum arquivo falhar

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

// Espera o fundo desenhar: montar o WebGL trava a tela, e o tempo do "BEM-VINDO"
// só pode começar a contar depois disso. Sem WebGL, desiste em 3s.
function settled() {
  const limit = performance.now() + 3000;
  return new Promise((done) => {
    const check = () => {
      if (document.querySelector('.stage-ascii canvas[data-drawn]') || performance.now() > limit) {
        requestAnimationFrame(() => requestAnimationFrame(done));
      } else {
        requestAnimationFrame(check);
      }
    };
    check();
  });
}

function loadImage(src) {
  const image = new Image();
  image.src = src;
  return image.decode();
}

// A imagem parada só vale até o fundo de 0 e 1 desenhar; daí ela sai e a animação aparece.
// Sem WebGL o canvas nunca desenha e a imagem fica.
function showLiveBackground(screen) {
  if (!screen.isConnected) return;
  if (!document.querySelector('.stage-ascii canvas[data-drawn]')) {
    requestAnimationFrame(() => showLiveBackground(screen));
    return;
  }
  play(screen.querySelector('.bg'), [{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing: 'ease' });
}

// Mostra o resto da página, que estava escondido para só o fundo aparecer.
function uncover() {
  const hidden = document.querySelectorAll(
    '#root > :not(main), #stage > div > :not(:first-child), #stage > div > :first-child > :not(.stage-ascii)',
  );
  document.documentElement.classList.remove('covered');
  hidden.forEach((element) => element.animate([{ opacity: 0, offset: 0 }], { duration: 700, easing: 'ease' }));
}

async function run() {
  const screen = document.getElementById('preloader');
  if (!screen) return;
  // Já foi mostrada nesta aba: a página abre direto.
  if (document.documentElement.classList.contains('preloaded')) {
    screen.remove();
    return;
  }
  showLiveBackground(screen);

  const tasks = [document.fonts.ready, ...FILES.map(loadImage)];
  let loaded = 0;
  const show = () => screen.style.setProperty('--load', `${Math.round((loaded / tasks.length) * 100)}%`);
  const tracked = tasks.map((task) =>
    task
      .catch(() => {})
      .then(() => {
        loaded += 1;
        show();
      }),
  );

  await Promise.race([Promise.all(tracked), wait(MAX_MS)]);
  loaded = tasks.length;
  show();
  await settled();
  await wait(HOLD_MS);

  await leave(screen);
  document.documentElement.classList.remove('preloading');
  screen.remove();
  try {
    sessionStorage.setItem('preloaded', '1');
  } catch {
    // Sem armazenamento, a tela volta a aparecer ao recarregar.
  }
}

const play = (element, keyframes, options) =>
  element.animate(keyframes, { fill: 'forwards', easing: 'cubic-bezier(0.22, 1, 0.36, 1)', ...options }).finished;

// "BEM-VINDO" dá lugar ao nome e o logo completo voa até o do cabeçalho.
async function leave(screen) {
  const mark = screen.querySelector('.mark');
  const logo = document.querySelector('.site-logo');
  // Sem o cabeçalho, com a página rolada ou com movimento reduzido, só some.
  if (!logo || window.scrollY > 10 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    uncover();
    return play(screen, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 });
  }

  screen.querySelector('.ghost').hidden = true;
  await play(screen.querySelector('.text'), [{ opacity: 1 }, { opacity: 0, translate: '0 -40%' }], { duration: 260 });
  await play(screen.querySelector('.name'), [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], {
    duration: 520,
  });
  await wait(280);

  const from = mark.getBoundingClientRect();
  const to = logo.getBoundingClientRect();
  const move = `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width})`;
  // Com a imagem parada ainda na tela (sem WebGL), ela sai junto com o voo.
  if (!screen.querySelector('.bg').getAnimations().length) {
    play(screen.querySelector('.bg'), [{ opacity: 1 }, { opacity: 0 }], { duration: 600, delay: 200, easing: 'ease' });
  }
  uncover();
  await play(mark, [{ transform: 'none' }, { transform: move }], {
    duration: 850,
    easing: 'cubic-bezier(0.76, 0, 0.24, 1)',
  });
}

export const preloaderDone = run();
