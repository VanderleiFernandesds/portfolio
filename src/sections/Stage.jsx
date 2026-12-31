import { useEffect, useRef } from 'react';
import { mountStage } from '../lib/stage/scene.js';
import { startLaptopTyper } from '../lib/stage/laptop-typer.js';
import { mountGradientAscii } from '../lib/stage/gradient-ascii.js';
import { tr } from '../lib/i18n.js';
import { Icon } from '../components/ui/Icon.jsx';
import { HeroBackdrop } from './Hero/HeroBackdrop.jsx';
import { Hero } from './Hero/Hero.jsx';
import { About } from './About/About.jsx';
import { Stack } from './Stack/Stack.jsx';
import { Projects } from './Projects/Projects.jsx';
import { Contact } from './Contact/Contact.jsx';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * A página inteira é uma cena presa (sticky): o progresso da rolagem vira a variável CSS
 * --p no <html>, e cada bloco aparece numa faixa desse progresso. O progresso é escrito
 * direto no CSS (não em estado do React) porque muda a cada quadro.
 */
export function Stage({ isDark }) {
  const stageRef = useRef(null);
  const sceneRef = useRef(null);
  const asciiRef = useRef(null);

  // Cena 3D + texto na tela do laptop + progresso da rolagem.
  useEffect(() => {
    const root = document.documentElement;
    const stage = stageRef.current;

    // Blocos com data-range="início,fim" só aceitam foco e clique dentro dessa faixa de --p.
    const ranged = [...stage.querySelectorAll('[data-range]')].map((element) => {
      const [start, end] = element.dataset.range.split(',').map(Number);
      return { element, start, end };
    });

    let lastProgress = -1;
    const applyProgress = (progress) => {
      root.style.setProperty('--p', progress.toFixed(4));
      if (progress === lastProgress) return;
      lastProgress = progress;
      for (const { element, start, end } of ranged) {
        const active = progress > start && progress < end;
        element.inert = !active;
        element.toggleAttribute('data-active', active);
      }
    };

    applyProgress(0);
    const scene = mountStage(sceneRef.current, {
      section: stage,
      reducedMotion,
      onFrame: ({ progress, fadeFrom, fadeSpan, fade }) => {
        root.style.setProperty('--fade-from', `${fadeFrom.toFixed(1)}px`);
        root.style.setProperty('--fade-span', `${fadeSpan.toFixed(1)}px`);
        root.style.setProperty('--fade', fade.toFixed(3));
        applyProgress(progress);
      },
    });

    if (scene) {
      const stopTyper = startLaptopTyper(scene.screen, scene.getProgress);
      return () => {
        stopTyper();
        scene.dispose();
      };
    }

    // Sem WebGL2 o laptop não aparece, mas os textos continuam seguindo a rolagem.
    stage.dataset.scene = 'unavailable';
    const update = () => {
      const range = Math.max(stage.offsetHeight - window.innerHeight, 1);
      applyProgress(Math.min(Math.max(-stage.getBoundingClientRect().top / range, 0), 1));
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  // Fundo de 1 e 0 (WebGL), remontado quando o tema muda.
  useEffect(() => {
    const container = asciiRef.current;
    const dispose = mountGradientAscii(container, {
      // Sem o espaço na lista, toda célula visível vira 0 ou 1; células menores e densidade
      // máxima enchem o fundo. O fundo não reage ao mouse.
      characters: '01',
      cellSize: 14,
      density: 1,
      mouseInteraction: false,
      clickEffect: 'none',
      // Sem o fade de entrada: o fundo já precisa estar pronto quando a tela de carregamento sai.
      intro: false,
      lightMode: !isDark,
      colors: ['#0a1a5c', '#1e3fd8', '#2f7bf0', '#38bdf8'],
    });
    return () => {
      dispose?.();
      container.replaceChildren();
    };
  }, [isDark]);

  return (
    <section
      id="stage"
      ref={stageRef}
      aria-label={tr('Portfólio', 'Portfolio')}
      className={
        'relative h-[600svh] bg-floor text-ink ' +
        // Tamanho e posição do nome gigante da hero. O limite em svh mantém o fim de
        // "FERNANDES" acima da parte esmaecida do retrato (opaco até ~57% da altura).
        '[--big-cap:0.71] [--big-gap:0.1] [--big-size:min(12vw,calc(25.5svh-52px))] [--big-top:calc(64px+4svh)] ' +
        'mobile:[--big-size:14.4vw] mobile:[--big-top:calc(72px+2svh)]'
      }
    >
      {/* Celular deitado: o mínimo de 560px empurraria os CTAs para fora da tela. */}
      <div className="sticky top-0 h-svh min-h-[560px] overflow-hidden [@media(max-height:560px)]:min-h-0">
        <div className="absolute inset-0 bg-backdrop" aria-hidden="true">
          <div ref={asciiRef} className="stage-ascii absolute inset-0 light:opacity-20" />
          <HeroBackdrop reducedMotion={reducedMotion} />
        </div>
        <div ref={sceneRef} className="stage-scene absolute inset-0" aria-hidden="true" />
        <div className="stage-fade pointer-events-none absolute" aria-hidden="true" />

        <Hero />

        <p
          aria-hidden="true"
          className="enter [--delay:0.55s] [--from:0px] pointer-events-none absolute bottom-[13svh] left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 text-[13px] text-ink/70 opacity-[clamp(0,calc(1-var(--p)*30),1)] mobile:bottom-[8.5svh] mobile:whitespace-nowrap"
        >
          {tr('Role', 'Scroll')}
          <Icon name="arrow-down" className="size-3.5" />
          {tr('para explorar', 'to explore')}
        </p>

        <About />
        <Stack />
        <Projects />
        <Contact />
      </div>
    </section>
  );
}
