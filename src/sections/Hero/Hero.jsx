import { ArrowButton } from '../../components/ui/ArrowButton.jsx';
import { LINKS } from '../../data/content.js';
import { tr } from '../../lib/i18n.js';
import { goTo } from '../../lib/scroll.js';

const SOCIAL = [
  { label: 'LinkedIn', href: LINKS.linkedin },
  { label: 'GitHub', href: LINKS.github },
  { label: 'WhatsApp', href: LINKS.whatsapp },
];

// Coluna de texto à esquerda e botões à direita. No mobile o texto e os botões ficam abaixo
// da foto, e os links sociais saem, pois seguem no Contato.
export function Hero() {
  return (
    <div id="inicio" data-range="-1,.12">
      <div
        className={
          'hero-fade pointer-events-none absolute bottom-[calc(14svh+12px)] left-(--gutter) z-20 w-[clamp(18rem,27vw,31rem)] mobile:top-[57svh] mobile:right-(--gutter) mobile:bottom-auto mobile:w-auto mobile:text-center'
        }
      >
        <h1 className="sr-only">{tr('Olá, eu sou Vanderlei Fernandes', "Hi, I'm Vanderlei Fernandes")}</h1>
        <ul aria-label={tr('Áreas de atuação', 'Areas of work')} className="enter [--delay:0.12s] slash-list flex flex-nowrap text-[13px] font-medium tracking-[0.14em] whitespace-nowrap uppercase mobile:justify-center mobile:text-xs">
          <li>Full Stack</li>
          <li>Front-End</li>
          <li>UI/UX</li>
        </ul>
        <p
          className={
            'enter [--delay:0.18s] mt-[clamp(14px,2svh,22px)] text-[clamp(1.75rem,2.4vw,2.7rem)] leading-[1.12] tracking-[-0.03em] text-balance ' +
            "after:mt-[clamp(18px,3.4svh,32px)] after:block after:h-0.5 after:w-14 after:bg-accent after:content-[''] mobile:mt-2 mobile:text-[clamp(1.3rem,6vw,1.75rem)] mobile:after:hidden"
          }
        >
          {tr('Transformo ideias em experiências digitais.', 'I turn ideas into digital experiences.')}
        </p>
        {/* Em telas baixas a coluna não cabe inteira: a descrição fica só para leitores de tela. */}
        <p className="enter [--delay:0.24s] mt-[clamp(18px,3.4svh,32px)] text-[clamp(15px,1.2vw,18px)] leading-[1.65] text-pretty text-ink/72 light:text-ink/88 desktop:short:sr-only mobile:mx-auto mobile:mt-2 mobile:max-w-[34rem] mobile:text-sm mobile:leading-normal mobile:[@media(max-height:640px)]:sr-only">
          {tr('Desenvolvedor Full Stack com foco em', 'Full Stack developer focused on')} <span className="whitespace-nowrap">Front-End</span>{' '}
          {tr('e UI/UX, criando soluções modernas, rápidas e com propósito.', 'and UI/UX, building modern, fast and purposeful solutions.')}
        </p>
        {/* Ancorada pela base: esta linha (24px) fica centralizada com os botões (48px). */}
        <ul aria-label={tr('Redes sociais', 'Social links')} className="enter [--delay:0.3s] slash-list mt-[clamp(20px,5svh,48px)] flex flex-wrap text-base mobile:hidden">
          {SOCIAL.map((item) => (
            <li key={item.label}>
              <a href={item.href} target="_blank" rel="noopener" className="pointer-events-auto transition-colors duration-200 hover:text-accent">
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div
        className={
          'hero-fade absolute right-(--gutter) bottom-[14svh] z-20 flex items-center gap-3 ' +
          'mobile:bottom-[13svh] tiny:gap-2 mobile:left-(--gutter) mobile:flex-wrap mobile:justify-center'
        }
      >
        <a
          href="#projetos"
          onClick={goTo(0.56)}
          className={
            'enter [--delay:0.39s] inline-flex h-12 items-center rounded-full border border-ink/28 bg-ink/6 px-6 text-[15px] font-medium text-ink backdrop-blur-md tiny:px-4 ' +
            'transition-[background-color,scale] duration-200 hover:bg-ink/14 active:scale-98'
          }
        >
          {tr('Ver projetos', 'View projects')}
        </a>
        <ArrowButton href="#contato" onClick={goTo(1)} className="enter [--delay:0.44s] h-12 text-[15px] [--pad:24px] [--size:40px] tiny:[--pad:16px] tiny:[--size:36px]">
          {tr('Fale comigo', "Let's talk")}
        </ArrowButton>
      </div>
    </div>
  );
}
