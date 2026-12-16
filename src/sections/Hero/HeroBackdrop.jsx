import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { mountStrokeDrawType } from '../../lib/stage/stroke-draw-type.js';

const NAME_LINES = ['VANDERLEI', 'FERNANDES'];

// Cada linha tem exatamente a altura das maiúsculas (--big-cap), com a linha de base no fundo.
const LINE = 'block leading-[calc(var(--big-cap)*1em)] mobile:text-center';

/**
 * Nome gigante (contorno desenhado + preenchimento) e retrato da hero. Ficam no fundo da
 * cena, atrás do laptop; o nome passa por trás do retrato. Decorativos: o h1 da Hero tem
 * o mesmo texto para leitores de tela.
 *
 * A foto espera o nome: html.intro (posta no index.html) a mantém oculta até as duas linhas
 * terminarem o contorno; com movimento reduzido a classe não existe e a foto aparece direto.
 */
export function HeroBackdrop({ reducedMotion }) {
  const lineRefs = useRef([]);
  const [portraitIn, setPortraitIn] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    let linesDrawing = NAME_LINES.length;
    let timer = 0;

    const revealPortrait = () => {
      clearTimeout(timer);
      if (!root.classList.contains('intro')) return;
      // A animação precisa estar na foto antes de html.intro sair, senão ela pisca visível.
      flushSync(() => setPortraitIn(true));
      root.classList.remove('intro');
    };
    // Segurança só para falhas (ex.: a fonte nunca carrega); aparelhos lentos avisam pelo onDrawn.
    if (root.classList.contains('intro')) timer = setTimeout(revealPortrait, 10000);

    // O texto é escrito aqui (não no JSX) porque o efeito substitui o conteúdo da linha.
    const disposers = lineRefs.current.map((line, index) => {
      line.textContent = NAME_LINES[index];
      return mountStrokeDrawType(line, {
        reducedMotion,
        delay: 0.15 + index * 0.9, // a segunda linha começa com a primeira quase desenhada
        drainOnHover: false,
        onDrawn: () => {
          if (--linesDrawing === 0) revealPortrait();
        },
      });
    });

    return () => {
      clearTimeout(timer);
      disposers.forEach((dispose) => dispose());
    };
  }, [reducedMotion]);

  return (
    <>
      <div
        className={
          'hero-fade pointer-events-none absolute [inset:var(--big-top)_var(--gutter)_auto] [font-size:var(--big-size)] ' +
          'font-extrabold tracking-[-0.05em] whitespace-nowrap text-ink'
        }
      >
        <span ref={(el) => (lineRefs.current[0] = el)} className={`${LINE} text-accent`} />
        <span ref={(el) => (lineRefs.current[1] = el)} className={`${LINE} mt-[calc(var(--big-gap)*1em)] text-right`} />
      </div>

      {/* Retrato: some nos primeiros 12% da rolagem. Em telas baixas do mobile encolhe
          para não invadir o nome acima dele. */}
      <div
        className={
          'hero-fade pointer-events-none absolute top-[74svh] left-1/2 aspect-[1223/1286] w-[min(68svh,90vw)] [transform:translate(-50%,-100%)] ' +
          'bg-[url(/assets/img/retrato-fade.webp)] bg-contain bg-bottom bg-no-repeat ' +
          'mobile:w-[min(68svh,90vw,calc((74svh-190px)/1.052))] intro:opacity-0 intro:[translate:0_32px] ' +
          (portraitIn ? 'animate-portrait-in' : '')
        }
      />
    </>
  );
}
