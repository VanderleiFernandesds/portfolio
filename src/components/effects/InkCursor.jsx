import { useEffect, useRef } from 'react';

const CLICKABLE = 'a, button, label, select, [role="button"]';
const TEXT = 'input, textarea, [contenteditable="true"]';

/**
 * Cursor de tinta: um ponto que segue o mouse e um anel atrasado que abre sobre links e botões.
 * Só existe com mouse ou trackpad e sem "reduzir movimento". As posições são escritas direto no
 * DOM, sem estado do React, porque mudam a cada quadro.
 */
export function InkCursor() {
  const rootRef = useRef(null);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;

    const root = rootRef.current;
    const [ring, dot] = root.children;
    const target = { x: 0, y: 0 };
    const trail = { x: 0, y: 0 };
    let frame = 0;
    let visible = false;

    const place = (element, { x, y }) => {
      element.style.translate = `${x}px ${y}px`;
    };

    const follow = () => {
      trail.x += (target.x - trail.x) * 0.2;
      trail.y += (target.y - trail.y) * 0.2;
      place(ring, trail);
      const moving = Math.abs(target.x - trail.x) + Math.abs(target.y - trail.y) > 0.1;
      frame = moving ? requestAnimationFrame(follow) : 0;
    };

    const move = (event) => {
      if (event.pointerType !== 'mouse') return;
      target.x = event.clientX;
      target.y = event.clientY;
      if (!visible) {
        visible = true;
        Object.assign(trail, target);
        place(ring, trail);
      }
      place(dot, target);
      root.dataset.mode = event.target.closest(TEXT) ? 'text' : event.target.closest(CLICKABLE) ? 'link' : 'dot';
      if (!frame) frame = requestAnimationFrame(follow);
    };

    const leave = () => {
      visible = false;
      delete root.dataset.mode;
    };

    document.documentElement.classList.add('has-ink-cursor');
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);

    return () => {
      cancelAnimationFrame(frame);
      document.documentElement.classList.remove('has-ink-cursor');
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <div ref={rootRef} className="ink-cursor" aria-hidden="true">
      <div className="ink-cursor__ring" />
      <div className="ink-cursor__dot" />
    </div>
  );
}
