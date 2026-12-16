import { Chapter } from '../../components/ui/Chapter.jsx';
import { ABOUT } from '../../data/content.js';

// O texto aparece na tela do laptop (canvas, laptop-typer.js); esta cópia atende leitores de tela.
export function About() {
  return (
    <section id="sobre" aria-labelledby="sobre-titulo">
      <Chapter id="sobre-titulo" eyebrow="01 · Sobre mim" className="top-[8svh] [--in:0.14] [--out:0.236] [--speed:25]">
        Quem está por trás do código
      </Chapter>
      <div className="sr-only">
        {ABOUT.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </section>
  );
}
