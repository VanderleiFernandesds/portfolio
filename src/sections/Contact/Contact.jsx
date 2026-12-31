import { useEffect, useRef, useState } from 'react';
import { Eyebrow } from '../../components/ui/Chapter.jsx';
import { Icon } from '../../components/ui/Icon.jsx';
import { useScramble } from '../../components/ui/Scramble.jsx';
import { tr } from '../../lib/i18n.js';
import { LINKS } from '../../data/content.js';

const EMAIL = LINKS.email.replace('mailto:', '');

const PROFILES = [
  { label: 'LinkedIn', icon: 'linkedin', href: LINKS.linkedin },
  { label: 'GitHub', icon: 'github', href: LINKS.github },
];

// Ordem de entrada de cada parte (vira o atraso da transição em styles/index.css).
const step = (order) => ({ '--step': order });

const CHIP =
  'inline-flex h-14 cursor-pointer items-center justify-center gap-2.5 rounded-full border border-ink/22 bg-ink/8 text-ink backdrop-blur-md ' +
  'transition-[background-color,translate] duration-200 hover:-translate-y-0.5 hover:bg-ink/18';

export function Contact() {
  const sectionRef = useRef(null);
  const message = tr('Olá, Vanderlei! Vi seu portfólio e queria conversar.', "Hi, Vanderlei! I saw your portfolio and I'd like to talk.");
  const whatsapp = `${LINKS.whatsapp}?text=${encodeURIComponent(message)}`;
  const [fullStack, decode] = useScramble('Full Stack?', 700);

  // Decodifica o "Full Stack?" toda vez que a seção entra.
  useEffect(() => {
    const section = sectionRef.current;
    const observer = new MutationObserver(() => section.hasAttribute('data-active') && decode());
    observer.observe(section, { attributeFilter: ['data-active'] });
    return () => observer.disconnect();
  }, [decode]);

  return (
    <section ref={sectionRef} id="contato" data-range=".9,1.01" aria-labelledby="contato-titulo">
      <div className="pointer-events-none absolute bottom-[34svh] left-1/2 z-20 w-[min(94vw,1000px)] -translate-x-1/2 text-center mobile:bottom-[31svh]">
        <div style={step(0)} className="reveal">
          <Eyebrow className="m-0">{tr('04 · Contato', '04 · Contact')}</Eyebrow>
        </div>
        <h2
          id="contato-titulo"
          style={step(1)}
          className="reveal reveal-title mt-3.5 text-[clamp(2.1rem,4.4vw,4.4rem)] leading-[1.05] font-normal tracking-[-0.045em]"
        >
          {tr('Procurando um desenvolvedor', 'Looking for a developer')}
          <span className="block font-semibold text-accent">{fullStack}</span>
        </h2>
        <p
          style={step(3)}
          className="reveal reveal-blur mx-auto mt-3 max-w-[40rem] text-[clamp(1.05rem,1.6vw,1.5rem)] leading-[1.35] tracking-[-0.02em] text-balance text-ink/75 light:text-ink/88"
        >
          {tr('Estou aberto a novas oportunidades. Vamos conversar sobre como posso contribuir com o seu time.', "I'm open to new opportunities. Let's talk about how I can contribute to your team.")}
        </p>

        <div className="pointer-events-auto mt-7 flex flex-wrap items-center justify-center gap-3 short:mt-4">
          <div style={step(4)} className="reveal reveal-pop mobile:flex mobile:w-full mobile:justify-center">
            <a href={whatsapp} target="_blank" rel="noopener" className="cta-glow inline-flex h-14 items-center gap-3 rounded-full px-7 text-base font-semibold">
              <Icon name="whatsapp" className="size-[22px]" />
              {tr('Chamar no WhatsApp', 'Message me on WhatsApp')}
              <span aria-hidden="true">→</span>
            </a>
          </div>
          <div style={step(5)} className="reveal reveal-pop">
            <CopyEmail />
          </div>
          {PROFILES.map((profile, i) => (
            <div key={profile.label} style={step(6 + i)} className="reveal reveal-pop">
              <a href={profile.href} target="_blank" rel="noopener" aria-label={profile.label} className={`${CHIP} w-14`}>
                <Icon name={profile.icon} className="size-[22px]" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CopyEmail() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
    } catch {
      // Sem acesso à área de transferência, abre o programa de e-mail.
      window.location.href = LINKS.email;
    }
  };

  return (
    <button type="button" onClick={copy} className={`${CHIP} min-w-[11.5rem] px-6 text-[15px] font-medium`}>
      <Icon name="mail" className="size-5" />
      <span aria-live="polite">{copied ? tr('Copiado!', 'Copied!') : tr('Copiar e-mail', 'Copy email')}</span>
    </button>
  );
}
