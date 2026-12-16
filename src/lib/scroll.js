// Navegação da página: os links levam a um ponto do progresso da cena (0 a 1),
// não a uma âncora, porque todas as seções ficam dentro da mesma cena presa (sticky).

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

let animation = 0;

export function scrollToProgress(progress) {
  const stage = document.getElementById('stage');
  if (!stage) return;
  cancelAnimationFrame(animation);
  const range = stage.offsetHeight - window.innerHeight;
  const from = window.scrollY;
  const to = stage.offsetTop + range * progress;
  if (prefersReducedMotion()) {
    window.scrollTo({ top: to, behavior: 'instant' });
    return;
  }
  const duration = Math.min(2200, Math.max(600, Math.abs(to - from) * 0.35));
  const startTime = performance.now();
  const step = (time) => {
    const t = Math.min(1, (time - startTime) / duration);
    window.scrollTo({ top: from + (to - from) * easeInOutCubic(t), behavior: 'instant' });
    if (t < 1) animation = requestAnimationFrame(step);
  };
  animation = requestAnimationFrame(step);
}

// Para usar no onClick de um <a href="#secao">: mantém o link real e rola até o ponto.
export function goTo(progress) {
  return (event) => {
    event.preventDefault();
    scrollToProgress(progress);
  };
}
