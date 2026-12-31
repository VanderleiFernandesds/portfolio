// Navegação da página: os links levam a um ponto do progresso da cena (0 a 1),
// não a uma âncora, porque todas as seções ficam dentro da mesma cena presa (sticky).
import { tr } from './i18n.js';
import { MENU_ITEMS } from '../data/content.js';

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const EASE = 'cubic-bezier(0.76, 0, 0.24, 1)';
let curtain = null;

// Vai direto ao ponto, sem atravessar as animações do caminho.
function jump(progress) {
  const stage = document.getElementById('stage');
  const range = stage.offsetHeight - window.innerHeight;
  window.scrollTo({ top: stage.offsetTop + range * progress, behavior: 'instant' });
  // A cena 3D suaviza a rolagem; este aviso faz ela pular junto.
  window.dispatchEvent(new Event('stage:jump'));
}

// Ponto de onde a tinta se espalha: o clique ou, pelo teclado, o centro do link.
function originOf(event) {
  if (event?.detail) return { x: event.clientX, y: event.clientY };
  const rect = event?.currentTarget?.getBoundingClientRect();
  if (!rect) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

function layer(className, parent) {
  const element = document.createElement('div');
  element.className = className;
  parent.append(element);
  return element;
}

export function scrollToProgress(progress, event) {
  if (!document.getElementById('stage')) return;
  curtain?.remove();
  if (prefersReducedMotion()) return jump(progress);

  const index = MENU_ITEMS.findIndex((entry) => entry.go === progress);
  const element = layer('curtain', document.body);
  element.setAttribute('aria-hidden', 'true');
  curtain = element;

  const wave = layer('curtain__wave', element);
  const floor = layer('curtain__floor', element);
  const number = layer('curtain__number', floor);
  number.textContent = index > 0 ? String(index).padStart(2, '0') : '';
  const title = layer('curtain__title', floor);
  const letters = [...(index < 0 ? '' : tr(MENU_ITEMS[index].label))].map((char) => {
    const letter = document.createElement('span');
    letter.textContent = char === ' ' ? '\u00a0' : char;
    title.append(letter);
    return letter;
  });

  // Duas ondas de tinta saem do clique: a primeira na cor de destaque, a segunda no fundo.
  const { x, y } = originOf(event);
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const spread = [{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${radius}px at ${x}px ${y}px)` }];
  wave.animate(spread, { duration: 460, easing: EASE, fill: 'both' });
  const cover = floor.animate(spread, { delay: 100, duration: 460, easing: EASE, fill: 'both' });

  // O nome da seção sobe letra por letra.
  letters.forEach((letter, i) => {
    letter.animate([{ translate: '0 110%', rotate: '8deg' }, { translate: '0 0', rotate: '0deg' }], {
      delay: 300 + i * 30,
      duration: 460,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'both',
    });
  });

  cover.onfinish = () => {
    if (curtain !== element) return;
    jump(progress);
    // Um furo abre do centro e revela a seção.
    const reveal = Math.hypot(window.innerWidth, window.innerHeight) / 2 + 2;
    element.animate([{ '--hole': '0px' }, { '--hole': `${reveal}px` }], {
      delay: 420,
      duration: 620,
      easing: EASE,
      fill: 'forwards',
    }).onfinish = () => element.remove();
  };
}

// Para usar no onClick de um <a href="#secao">: mantém o link real e rola até o ponto.
export function goTo(progress) {
  return (event) => {
    event.preventDefault();
    scrollToProgress(progress, event);
  };
}
