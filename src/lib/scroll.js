// Navegação da página: os links levam a um ponto do progresso da cena (0 a 1),
// não a uma âncora, porque todas as seções ficam dentro da mesma cena presa (sticky).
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

export function scrollToProgress(progress) {
  if (!document.getElementById('stage')) return;
  curtain?.remove();
  if (prefersReducedMotion()) return jump(progress);

  const item = MENU_ITEMS.find((entry) => entry.go === progress);
  const element = document.createElement('div');
  element.className = 'curtain';
  element.setAttribute('aria-hidden', 'true');
  element.textContent = `~/${item?.id ?? ''}`;
  document.body.append(element);
  curtain = element;

  // Sobe cobrindo a tela, pula por baixo e segue subindo para revelar a seção.
  element.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], {
    duration: 320,
    easing: EASE,
    fill: 'forwards',
  }).onfinish = () => {
    jump(progress);
    element.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }], {
      delay: 160,
      duration: 420,
      easing: EASE,
      fill: 'forwards',
    }).onfinish = () => element.remove();
  };
}

// Para usar no onClick de um <a href="#secao">: mantém o link real e rola até o ponto.
export function goTo(progress) {
  return (event) => {
    event.preventDefault();
    scrollToProgress(progress);
  };
}
