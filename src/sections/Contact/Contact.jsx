import { Eyebrow } from '../../components/ui/Chapter.jsx';
import { Icon } from '../../components/ui/Icon.jsx';
import { LINKS } from '../../data/content.js';

const CHANNELS = [
  { label: 'LinkedIn', icon: 'linkedin', href: LINKS.linkedin, external: true },
  { label: 'GitHub', icon: 'github', href: LINKS.github, external: true },
  { label: 'WhatsApp', icon: 'whatsapp', href: LINKS.whatsapp, external: true },
  { label: 'E-mail', icon: 'mail', href: LINKS.email },
];

export function Contact() {
  return (
    <section id="contato" data-range=".9,1.01" aria-labelledby="contato-titulo">
      <div className="rise-in pointer-events-none absolute bottom-[calc(34svh+84px)] left-1/2 z-20 w-[min(90vw,760px)] text-center [--in:0.89]">
        <Eyebrow className="m-0 tracking-[0.14em]">04 · Contato</Eyebrow>
        <h2 id="contato-titulo" className="mt-3.5 text-[clamp(2.2rem,4vw,4rem)] leading-[1.05] font-normal tracking-[-0.045em]">
          Procurando um desenvolvedor Full Stack?
        </h2>
        <p className="mt-2.5 text-[clamp(1.25rem,1.9vw,1.9rem)] leading-[1.25] tracking-[-0.03em] text-ink/70 light:text-ink/88">
          Estou aberto a novas oportunidades. Vamos conversar sobre como posso contribuir com o seu time.
        </p>
      </div>

      <ul className="rise-in absolute bottom-[34svh] left-1/2 z-20 flex gap-3.5 [--in:0.9]">
        {CHANNELS.map((channel) => (
          <li key={channel.label}>
            <a
              href={channel.href}
              aria-label={channel.label}
              {...(channel.external && { target: '_blank', rel: 'noopener' })}
              className={
                'inline-flex size-14 items-center justify-center rounded-full border border-ink/26 bg-ink/8 text-ink backdrop-blur-md ' +
                'transition-[background-color,scale] duration-200 hover:scale-106 hover:bg-ink/18'
              }
            >
              <Icon name={channel.icon} className="size-[22px]" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
