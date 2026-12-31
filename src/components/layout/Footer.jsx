import { tr } from '../../lib/i18n.js';
import { Icon } from '../ui/Icon.jsx';

// Rodapé fixo que aparece no fim da cena (contato). O laptop fechado fica entre os dois
// textos; entre 901 e 1279px ele é largo demais, então o rodapé sobe para cima dele.
export function Footer() {
  return (
    <footer
      className={
        'band-fade pointer-events-none fixed inset-x-0 bottom-[4svh] z-20 grid grid-cols-[1fr_auto] items-center gap-6 ' +
        'pr-[calc(var(--gutter)+60px)] pl-(--gutter) text-ink [--in:0.9] [--speed:20] ' +
        'laptop-row:bottom-[calc(4svh+64px)] ' +
        'mobile:bottom-[calc(4svh+60px)] mobile:grid-cols-1 mobile:justify-items-center mobile:gap-3.5 mobile:px-(--gutter) mobile:text-center'
      }
    >
      <div className="text-sm leading-[1.6] desktop:max-w-[calc(26vw-var(--gutter))] laptop-row:max-w-none">
        © 2026 · Vanderlei Fernandes
        <span className="block text-ink/60">{tr('Desenvolvido com React, Tailwind CSS e Three.js.', 'Built with React, Tailwind CSS and Three.js.')}</span>
      </div>
      <div
        className={
          'flex items-center gap-2.5 justify-self-end text-base whitespace-nowrap ' +
          'desktop:max-w-[calc(26vw-var(--gutter)-60px)] desktop:whitespace-normal desktop:text-balance ' +
          'laptop-row:max-w-none laptop-row:whitespace-nowrap mobile:justify-self-center mobile:whitespace-normal'
        }
      >
        <Icon name="coffee" className="size-[22px]" />
        {tr('Código, ideias e atenção aos detalhes.', 'Code, ideas and attention to detail.')}
      </div>
    </footer>
  );
}
