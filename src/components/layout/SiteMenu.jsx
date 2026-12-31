import { useEffect, useState } from 'react';
import { Icon } from '../ui/Icon.jsx';
import { useScramble } from '../ui/Scramble.jsx';
import { tr } from '../../lib/i18n.js';
import { LINKS, MENU_ITEMS } from '../../data/content.js';

// O início não entra no menu: o logo do cabeçalho já leva ao topo.
const ITEMS = MENU_ITEMS.filter((item) => item.id !== 'inicio');
// A partir de que ponto da cena (--p) cada item de ITEMS é a seção atual (no topo, nenhum).
const STARTS = [0.1, 0.3, 0.48, 0.86];
// Altura de cada item (h-20), usada para mover o destaque.
const ROW = 80;

const SOCIAL = [
  { label: 'GitHub', icon: 'github', href: LINKS.github },
  { label: 'LinkedIn', icon: 'linkedin', href: LINKS.linkedin },
  { label: 'WhatsApp', icon: 'whatsapp', href: LINKS.whatsapp },
];

export function SiteMenu({ isOpen, onSelect, menuRef }) {
  const [current, setCurrent] = useState(0);
  const [hovered, setHovered] = useState(null);

  // Ao abrir, descobre em qual seção a página está.
  useEffect(() => {
    if (!isOpen) return;
    const progress = Number(getComputedStyle(document.documentElement).getPropertyValue('--p')) || 0;
    setCurrent(STARTS.findLastIndex((start) => progress >= start));
    setHovered(null);
  }, [isOpen]);

  return (
    <nav
      id="site-menu"
      aria-label="Menu"
      inert={!isOpen}
      data-open={isOpen || undefined}
      className={
        // Gaveta de altura total; fica abaixo do cabeçalho (z-60) para o X continuar visível.
        'site-menu fixed inset-y-0 right-0 z-59 flex w-full desktop:w-[min(640px,100vw)] flex-col justify-center overflow-y-auto ' +
        'bg-floor/92 px-6 pt-[88px] pb-8 text-ink backdrop-blur-[24px] desktop:pr-12 desktop:pl-[120px] short:justify-start ' +
        // A borda esquerda some em degradê (vale também para o desfoque do fundo).
        'desktop:[mask-image:linear-gradient(to_right,transparent,rgb(0_0_0/0.55)_70px,black_140px)]'
      }
    >
      {/* Só o conteúdo conta como "dentro": clicar no degradê fecha o menu. */}
      <div ref={menuRef}>
        <ul className="relative" onPointerLeave={() => setHovered(null)}>
          {/* Destaque que desliza até o item apontado; sem ponteiro, fica na seção atual. */}
          <li
            aria-hidden="true"
            className={`absolute inset-x-0 top-0 h-20 rounded-[24px] bg-accent/14 transition-[translate,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${(hovered ?? current) < 0 ? 'opacity-0' : ''}`}
            style={{ translate: `0 ${Math.max(hovered ?? current, 0) * ROW}px` }}
          />
          {ITEMS.map((item, index) => (
            <MenuItem
              key={item.id}
              item={item}
              index={index}
              isCurrent={index === current}
              isActive={index === (hovered ?? current)}
              onActivate={() => setHovered(index)}
              onClick={onSelect(item.go)}
            />
          ))}
        </ul>

        <ul className="menu-row mt-8 flex gap-3 desktop:hidden" style={{ '--step': ITEMS.length }}>
          {SOCIAL.map((social) => (
            <li key={social.label} className="flex-1">
              <a
                href={social.href}
                target="_blank"
                rel="noopener"
                aria-label={social.label}
                className="flex h-11 items-center justify-center rounded-2xl bg-ink/7 transition-[background-color,translate] duration-200 hover:-translate-y-0.5 hover:bg-ink/16"
              >
                <Icon name={social.icon} className="size-[19px]" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

function MenuItem({ item, index, isCurrent, isActive, onActivate, onClick }) {
  const [label, scramble] = useScramble(tr(item.label));
  const activate = () => {
    onActivate();
    scramble();
  };

  return (
    <li className="menu-row relative" style={{ '--step': index }}>
      <a
        href={`#${item.id}`}
        aria-current={isCurrent ? 'true' : undefined}
        onClick={onClick}
        onPointerEnter={activate}
        onFocus={activate}
        className="flex h-20 items-center gap-5 rounded-[24px] px-6 text-[clamp(2rem,3.2vw,2.75rem)] tracking-[-0.04em]"
      >
        {/* Mesma numeração dos títulos das seções. */}
        <i className={`w-6 font-mono text-sm not-italic tabular-nums ${isCurrent ? 'text-accent' : 'opacity-45'}`}>
          {String(index + 1).padStart(2, '0')}
        </i>
        {label}
        <span
          aria-hidden="true"
          className={`ml-auto text-accent transition-[opacity,translate] duration-300 ${isActive ? 'opacity-100' : '-translate-x-3 opacity-0'}`}
        >
          →
        </span>
      </a>
    </li>
  );
}
