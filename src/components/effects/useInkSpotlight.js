import { useEffect } from 'react';

const RADIUS = 145;
const QUERY = '(hover: hover) and (pointer: fine) and (min-width: 901px) and (prefers-reduced-motion: no-preference)';

/**
 * Move o círculo de tinta sobre o fundo da hero: escreve --spot-x, --spot-y e --spot-r no
 * elemento, e as máscaras CSS (.spot-base / .spot-ink) fazem o resto. Só abre depois da
 * entrada (html.intro) e enquanto a hero está na tela.
 */
export function useInkSpotlight(ref) {
  useEffect(() => {
    const element = ref.current;
    const media = window.matchMedia(QUERY);
    const root = document.documentElement;
    const target = { x: 0, y: 0, r: 0 };
    const now = { x: 0, y: 0, r: 0 };
    let frame = 0;

    const tick = () => {
      now.x += (target.x - now.x) * 0.22;
      now.y += (target.y - now.y) * 0.22;
      now.r += (target.r - now.r) * 0.14;
      const moving = Math.abs(target.x - now.x) + Math.abs(target.y - now.y) + Math.abs(target.r - now.r) > 0.2;
      if (!moving) Object.assign(now, target);
      element.style.setProperty('--spot-x', `${now.x}px`);
      element.style.setProperty('--spot-y', `${now.y}px`);
      element.style.setProperty('--spot-r', `${now.r}px`);
      frame = moving ? requestAnimationFrame(tick) : 0;
    };
    const run = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const close = () => {
      target.r = 0;
      run();
    };

    const move = (event) => {
      const inHero = Number(root.style.getPropertyValue('--p')) < 0.06;
      if (!media.matches || !inHero || root.classList.contains('intro')) return close();
      const rect = element.getBoundingClientRect();
      target.x = event.clientX - rect.left;
      target.y = event.clientY - rect.top;
      target.r = RADIUS;
      // Fechado, o círculo nasce já embaixo do cursor, sem deslizar até ele.
      if (now.r < 1) Object.assign(now, { x: target.x, y: target.y });
      run();
    };

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('scroll', close, { passive: true });
    root.addEventListener('pointerleave', close);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('scroll', close);
      root.removeEventListener('pointerleave', close);
    };
  }, [ref]);
}
