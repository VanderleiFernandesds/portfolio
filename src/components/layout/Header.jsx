import { useEffect, useRef, useState } from 'react';
import { Icon } from '../ui/Icon.jsx';
import { LINKS } from '../../data/content.js';
import { tr } from '../../lib/i18n.js';
import { LangToggle } from './LangToggle.jsx';
import { scrollToProgress } from '../../lib/scroll.js';
import { SiteMenu } from './SiteMenu.jsx';

// Botão "pílula" do cabeçalho; no tema claro fica sem o fundo de vidro (o tom só no hover).
const PILL =
  'hbtn pointer-events-auto flex h-[46px] cursor-pointer items-center rounded-full px-5 text-sm font-medium whitespace-nowrap text-ink ' +
  'bg-ink/8 backdrop-blur-[24px] transition-[background-color,scale,translate,box-shadow] duration-300 hover:bg-ink/14 active:scale-97 ' +
  'light:bg-transparent light:backdrop-blur-none light:hover:bg-ink/8';

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const toggleRef = useRef(null);
  const menuRef = useRef(null);

  // Clique ou toque fora do menu também fecha.
  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (event) => {
      if (menuRef.current.contains(event.target) || toggleRef.current.contains(event.target)) return;
      setIsOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [isOpen]);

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
    scrollToProgress(progress, event);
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
            alt={tr('Vanderlei Fernandes, ir para o início', 'Vanderlei Fernandes, back to top')}
            width="960"
            height="210"
            className="site-logo h-10 w-auto light:invert phone:h-8 tiny:h-6"
          />
        </a>

        <div className="flex gap-2.5">
          <a href={LINKS.github} target="_blank" rel="noopener" aria-label="GitHub" className={`${PILL} enter [--from:-24px] [--delay:0.04s] w-[46px] justify-center px-0 phone:hidden`}>
            <Icon name="github" className="hbtn-icon size-[19px]" />
          </a>
          <a href={LINKS.linkedin} target="_blank" rel="noopener" aria-label="LinkedIn" className={`${PILL} enter [--from:-24px] [--delay:0.07s] w-[46px] justify-center px-0 phone:hidden`}>
            <Icon name="linkedin" className="hbtn-icon size-[19px]" />
          </a>
          {/* Em telas bem estreitas o currículo vira só ícone; o rótulo segue para leitores de tela. */}
          <a
            href={LINKS.resume}
            download="Curriculo-Vanderlei-Fernandes.pdf"
            className={`${PILL} enter [--from:-24px] [--delay:0.1s] gap-2 phone:px-4 phone:text-[13px] tiny:w-[46px] tiny:justify-center tiny:px-0`}
          >
            <Icon name="download" className="hbtn-download size-4" />
            <span className="tiny:sr-only">{tr('Baixar currículo', 'Download résumé')}</span>
          </a>
          <LangToggle className={`${PILL} enter [--from:-24px] [--delay:0.115s] justify-center gap-2 px-3.5 phone:w-[46px] phone:px-0`} />
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setIsOpen((open) => !open)}
            aria-expanded={isOpen}
            aria-controls="site-menu"
            aria-label={isOpen ? tr('Fechar menu', 'Close menu') : tr('Abrir menu', 'Open menu')}
            className={`${PILL} enter [--from:-24px] [--delay:0.13s] hbtn-menu w-[62px] justify-center px-0 phone:w-[46px]`}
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

      <SiteMenu isOpen={isOpen} onSelect={go} menuRef={menuRef} />
    </>
  );
}
