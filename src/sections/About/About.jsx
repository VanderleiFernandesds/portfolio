import { Chapter } from '../../components/ui/Chapter.jsx';
import { tr } from '../../lib/i18n.js';
import { ABOUT } from '../../data/content.js';

// O texto aparece na tela do laptop (canvas, laptop-typer.js); esta cópia atende leitores de tela.
export function About() {
  return (
    <section id="sobre" aria-labelledby="sobre-titulo">
      <Chapter id="sobre-titulo" eyebrow={tr('01 · Sobre mim', '01 · About me')} className="top-[8svh] [--in:0.14] [--out:0.236] [--speed:25]">
        {tr('Quem está por trás do código', 'Who is behind the code')}
      </Chapter>
      <div className="sr-only">
        {tr(ABOUT).map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </section>
  );
}
