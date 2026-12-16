import { useEffect, useRef, useState } from 'react';
import { Icon } from '../ui/Icon.jsx';
import { LINKS, MENU_ITEMS } from '../../data/content.js';
import { scrollToProgress } from '../../lib/scroll.js';

// Botão "pílula" do cabeçalho; no tema claro fica sem o fundo de vidro (o tom só no hover).
const PILL =
  'pointer-events-auto flex h-[46px] cursor-pointer items-center rounded-full px-5 text-sm font-medium whitespace-nowrap text-ink ' +
  'bg-ink/8 backdrop-blur-[24px] transition-[background-color,scale] duration-300 hover:bg-ink/14 active:scale-97 ' +
  'light:bg-transparent light:backdrop-blur-none light:hover:bg-ink/8';

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const toggleRef = useRef(null);

  // Escape fecha o menu e devolve o foco ao botão que o abriu.
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      setIsOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const go = (progress) => (event) => {
    event.preventDefault();
    setIsOpen(false);
    scrollToProgress(progress);
  };

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-60 flex items-start justify-between gap-3 px-(--gutter) py-4">
        <a
          href="#inicio"
          onClick={go(0)}
          className="pointer-events-auto flex h-[46px] items-center rounded-lg transition-[scale] duration-200 active:scale-97"
        >
          {/* O logo é branco: no tema claro vira escuro para manter o contraste. */}
          <img
            src="/assets/img/logo-vanderlei-fernandes.png"
            alt="Vanderlei Fernandes, ir para o início"
            width="960"
            height="210"
            className="h-10 w-auto light:invert phone:h-8"
          />
        </a>

        <div className="flex gap-2.5">
          <a href={LINKS.github} target="_blank" rel="noopener" aria-label="GitHub" className={`${PILL} w-[46px] justify-center px-0 phone:hidden`}>
            <Icon name="github" className="size-[19px]" />
          </a>
          <a href={LINKS.linkedin} target="_blank" rel="noopener" aria-label="LinkedIn" className={`${PILL} w-[46px] justify-center px-0 phone:hidden`}>
            <Icon name="linkedin" className="size-[19px]" />
          </a>
          {/* Em telas bem estreitas o currículo vira só ícone; o rótulo segue para leitores de tela. */}
          <a
            href={LINKS.resume}
            download="Curriculo-Vanderlei-Fernandes.pdf"
            className={`${PILL} gap-2 phone:px-4 phone:text-[13px] tiny:w-[46px] tiny:justify-center tiny:px-0`}
          >
            <Icon name="download" className="size-4" />
            <span className="tiny:sr-only">Baixar currículo</span>
          </a>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setIsOpen((open) => !open)}
            aria-expanded={isOpen}
            aria-controls="site-menu"
            aria-label={isOpen ? 'Fechar menu' : 'Abrir menu'}
            className={`${PILL} relative w-[62px] justify-center px-0 phone:w-[46px]`}
          >
            <span
              className={`absolute inset-x-[22px] h-[1.75px] rounded-[2px] bg-current transition-transform duration-300 phone:inset-x-[15px] ${isOpen ? 'rotate-45' : '-translate-y-1'}`}
            />
            <span
              className={`absolute inset-x-[22px] h-[1.75px] rounded-[2px] bg-current transition-transform duration-300 phone:inset-x-[15px] ${isOpen ? '-rotate-45' : 'translate-y-1'}`}
            />
          </button>
        </div>
      </header>

      <nav
        id="site-menu"
        aria-label="Menu"
        inert={!isOpen}
        className={
          'fixed top-[72px] right-(--gutter) z-60 flex min-w-[260px] origin-top-right flex-col rounded-3xl border border-ink/10 bg-floor/82 p-3 text-ink ' +
          'shadow-[0_20px_50px_rgba(0,0,0,0.35)] backdrop-blur-[24px] ' +
          (isOpen
            ? 'visible translate-y-0 scale-100 opacity-100 [transition:opacity_.25s,translate_.25s,scale_.25s]'
            : 'invisible -translate-y-2 scale-98 opacity-0 [transition:opacity_.25s,translate_.25s,scale_.25s,visibility_0s_.25s]')
        }
      >
        {MENU_ITEMS.map((item, index) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            onClick={go(item.go)}
            className="flex items-baseline gap-3.5 rounded-[14px] px-3.5 py-3 text-[22px] tracking-[-0.03em] transition-colors duration-200 hover:bg-ink/8"
          >
            <i className="text-xs tracking-[0.06em] not-italic opacity-45">{String(index + 1).padStart(2, '0')}</i>
            {item.label}
          </a>
        ))}
      </nav>
    </>
  );
}
