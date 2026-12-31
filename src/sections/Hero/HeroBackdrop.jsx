import { useEffect, useRef, useState } from 'react';
import { BinaryPortrait } from '../../components/effects/BinaryPortrait.jsx';
import { useInkSpotlight } from '../../components/effects/useInkSpotlight.js';
import { preloaderDone } from '../../lib/preloader.js';
import { mountStrokeDrawType } from '../../lib/stage/stroke-draw-type.js';

const NAME_LINES = ['VANDERLEI', 'FERNANDES'];
// Duração da montagem da foto; a mesma das animações .assemble-* no CSS.
const ASSEMBLE_MS = 1000;

// Cada linha tem exatamente a altura das maiúsculas (--big-cap), com a linha de base no fundo.
const LINE = 'block leading-[calc(var(--big-cap)*1em)] mobile:text-center';

const NAME =
  'hero-fade pointer-events-none absolute [inset:var(--big-top)_var(--gutter)_auto] [font-size:var(--big-size)] ' +
  'font-extrabold tracking-[-0.05em] whitespace-nowrap text-ink';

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
  const spotRef = useRef(null);
  useInkSpotlight(spotRef);
  const [assembling, setAssembling] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    let linesDrawing = NAME_LINES.length;
    let timer = 0;

    // Terminado o nome, a foto se monta; só no fim html.intro sai e o resto da página entra.
    let assembled = false;
    const revealPortrait = () => {
      if (assembled || !root.classList.contains('intro')) return;
      assembled = true;
      clearTimeout(timer);
      setAssembling(true);
      timer = setTimeout(() => {
        root.classList.remove('intro');
        setAssembling(false);
      }, ASSEMBLE_MS);
    };
    // O texto é escrito aqui (não no JSX) porque o efeito substitui o conteúdo da linha.
    // Só começa depois da tela de carregamento.
    let disposers = [];
    let cancelled = false;
    const drawName = () => lineRefs.current.map((line, index) => {
      line.textContent = NAME_LINES[index];
      return mountStrokeDrawType(line, {
        reducedMotion,
        delay: 0.1 + index * 0.2, // as duas linhas são desenhadas quase juntas
        duration: 0.7,
        stagger: 0.04,
        drainOnHover: false,
        onDrawn: () => {
          if (--linesDrawing === 0) revealPortrait();
        },
      });
    });

    preloaderDone.then(() => {
      if (cancelled) return;
      // Segurança só para falhas (ex.: a fonte nunca carrega); aparelhos lentos avisam pelo onDrawn.
      if (root.classList.contains('intro')) timer = setTimeout(revealPortrait, 10000);
      disposers = drawName();
    });

    return () => {
      cancelled = true;
      clearTimeout(timer);
      disposers.forEach((dispose) => dispose());
    };
  }, [reducedMotion]);

  // O retrato aparece duas vezes (original e versão em tinta), com as mesmas classes.
  const frame =
    'hero-fade pointer-events-none absolute top-[74svh] left-1/2 aspect-[1223/1286] w-[min(68svh,90vw)] [transform:translate(-50%,-100%)] ' +
    'mobile:top-[56svh] mobile:w-[min(90vw,calc((56svh-76px)/1.052))]';
  const portrait = `${frame} bg-[url(/assets/img/retrato-fade.webp)] bg-contain bg-bottom bg-no-repeat`;

  return (
    <div ref={spotRef} className="pointer-events-none absolute inset-0">
      <InkFilters />

      <div className="spot-base absolute inset-0">
        <div className={NAME}>
          <span ref={(el) => (lineRefs.current[0] = el)} className={`${LINE} text-accent`} />
          <span ref={(el) => (lineRefs.current[1] = el)} className={`${LINE} mt-[calc(var(--big-gap)*1em)] text-right`} />
        </div>
        {/* Retrato: some nos primeiros 12% da rolagem. Em telas baixas do mobile encolhe
            para não invadir o nome acima dele. */}
        <div className={`${portrait} portrait-photo ${assembling ? 'assemble-photo' : ''}`} />
        {assembling && (
          <>
            <BinaryPortrait className={`${frame} assemble-code`} />
            <div className={frame}>
              <span className="assemble-line" />
            </div>
          </>
        )}
      </div>

      {/* Só aparece dentro do círculo: nome em contorno e retrato em código binário. */}
      <div className="spot-ink absolute inset-0">
        <div className={NAME}>
          <span className={`${LINE} ink-outline`}>{NAME_LINES[0]}</span>
          <span className={`${LINE} ink-outline mt-[calc(var(--big-gap)*1em)] text-right`}>{NAME_LINES[1]}</span>
        </div>
        <BinaryPortrait className={`${frame} intro:invisible`} />
      </div>
    </div>
  );
}

/* Filtro SVG: contorno de 2px para o nome. */
function InkFilters() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" className="absolute">
      <filter id="ink-outline">
        <feMorphology in="SourceAlpha" operator="erode" radius="2" result="inside" />
        <feComposite in="SourceGraphic" in2="inside" operator="out" />
      </filter>
    </svg>
  );
}
