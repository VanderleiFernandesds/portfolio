import { Chapter } from '../../components/ui/Chapter.jsx';
import { STACK } from '../../data/content.js';

// As tecnologias aparecem nos adesivos da tampa do laptop; a lista atende leitores de tela.
export function Stack() {
  return (
    <section id="stack" aria-labelledby="stack-titulo">
      <Chapter id="stack-titulo" eyebrow="02 · Stack" className="bottom-[7svh] [--in:0.32] [--out:0.416]">
        As tecnologias do meu dia a dia
      </Chapter>
      <ul className="sr-only">
        {STACK.map((tech) => (
          <li key={tech}>{tech}</li>
        ))}
      </ul>
    </section>
  );
}
