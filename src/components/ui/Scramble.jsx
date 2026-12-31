import { useCallback, useEffect, useRef, useState } from 'react';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Texto que se "decodifica" a partir de 0 e 1, da esquerda para a direita.
 * `run()` dispara o efeito; o texto original segue disponível para leitores de tela.
 */
export function useScramble(text, duration = 420) {
  const [shown, setShown] = useState(text);
  const frame = useRef(0);

  const run = useCallback(() => {
    if (reducedMotion) return;
    cancelAnimationFrame(frame.current);
    const start = performance.now();
    const tick = (now) => {
      const done = Math.floor(((now - start) / duration) * text.length);
      if (done >= text.length) return setShown(text);
      setShown(
        [...text].map((char, i) => (i < done || char === ' ' ? char : Math.random() > 0.5 ? '1' : '0')).join(''),
      );
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, [text, duration]);

  // Ao trocar de idioma, o texto exibido acompanha o novo.
  useEffect(() => {
    setShown(text);
    return () => cancelAnimationFrame(frame.current);
  }, [text]);

  // O texto invisível reserva a largura, para nada se mexer durante o efeito.
  const node = (
    <span className="relative inline-block whitespace-nowrap">
      <span className="opacity-0">{text}</span>
      <span aria-hidden="true" className="absolute inset-0">
        {shown}
      </span>
    </span>
  );

  return [node, run];
}
