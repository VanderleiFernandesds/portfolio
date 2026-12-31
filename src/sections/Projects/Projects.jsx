import { ArrowButton } from '../../components/ui/ArrowButton.jsx';
import { Chapter } from '../../components/ui/Chapter.jsx';
import { Icon } from '../../components/ui/Icon.jsx';
import { tr } from '../../lib/i18n.js';
import { PROJECTS } from '../../data/content.js';

// No desktop o projeto fica à direita do laptop; no mobile o laptop sobe (scene.js) e o
// projeto aparece completo abaixo dele. Em telas baixas do mobile o "01 / 02" sai.
export function Projects() {
  return (
    <section id="projetos" aria-labelledby="projetos-titulo">
      <Chapter id="projetos-titulo" eyebrow={tr('03 · Projetos', '03 · Projects')} className="top-[8svh] [--in:0.504] [--out:0.76]">
        {tr('Projetos que saíram do papel', 'Ideas turned into projects')}
      </Chapter>

      <div
        className={
          'pointer-events-none absolute top-[max(50%,calc(8svh+330px))] left-[58vw] z-20 w-[min(34vw,520px)] -translate-y-1/2 ' +
          'mobile:top-auto mobile:right-(--gutter) mobile:bottom-[6svh] mobile:left-(--gutter) mobile:h-[6.5rem] mobile:w-auto mobile:translate-none mobile:text-center'
        }
      >
        {PROJECTS.map((project, index) => (
          <Project key={project.title} project={project} index={index} total={PROJECTS.length} />
        ))}
      </div>
    </section>
  );
}

// Ordem de entrada de cada parte (vira o atraso da transição em styles/index.css).
const step = (order) => ({ '--step': order });

function Project({ project, index, total }) {
  const position = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  return (
    <article
      data-range={project.range.join(',')}
      className="project absolute top-1/2 left-0 w-full -translate-y-1/2 mobile:top-auto mobile:bottom-0 mobile:translate-none"
    >
      <div style={step(0)} className="reveal text-sm tracking-[0.08em] text-ink/55 mobile:text-xs mobile:short:hidden">{position}</div>
      <div style={step(1)} className="reveal reveal-side mt-[18px] text-[13px] font-semibold tracking-[0.1em] text-accent uppercase mobile:mt-2 mobile:text-xs mobile:short:mt-0">
        {tr(project.category)}
      </div>
      <h3 style={step(2)} className="reveal reveal-title mt-2.5 text-[clamp(2rem,3.2vw,3.4rem)] leading-[1.05] font-normal tracking-[-0.04em] mobile:mt-1.5 mobile:text-[clamp(1.6rem,7vw,2.2rem)]">
        {project.title}
      </h3>
      <p style={step(3)} className="reveal reveal-blur mt-[18px] text-base leading-[1.65] text-pretty text-ink/78 light:text-ink/88 mobile:mx-auto mobile:mt-2.5 mobile:max-w-[34rem] mobile:text-sm mobile:leading-normal">
        {tr(project.description)}
      </p>
      <ul className="mt-[22px] flex flex-wrap gap-2 mobile:mt-3 mobile:justify-center mobile:gap-1.5">
        {project.tags.map((tag, i) => (
          <li key={tag} style={step(4 + i * 0.6)} className="reveal reveal-pop rounded-full border border-ink/22 bg-ink/6 px-3 py-1.5 text-[13px] mobile:px-2.5 mobile:py-1 mobile:text-xs">
            {tag}
          </li>
        ))}
      </ul>
      <div style={step(7)} className="reveal pointer-events-auto mt-7 flex gap-[0.8em] text-[15px] mobile:mt-3.5 mobile:justify-center">
        <a
          href={project.repo}
          target="_blank"
          rel="noopener"
          className={
            'inline-flex h-[2.6em] items-center gap-[0.5em] rounded-full border border-ink/28 bg-ink/6 px-[1.3em] font-medium whitespace-nowrap text-ink backdrop-blur-md ' +
            'transition-[background-color,scale] duration-200 active:scale-98 mobile:min-h-11'
          }
        >
          <Icon name="github" className="size-[1.15em]" />
          GitHub
        </a>
        {project.live && (
        <ArrowButton
          href={project.live}
          target="_blank"
          rel="noopener"
          iconClassName="size-[1.15em]"
          className="h-[2.6em] [--pad:1.3em] [--size:calc(2.6em-8px)] mobile:min-h-11 mobile:[--size:36px]"
        >
          {tr('Ver projeto', 'View project')}
        </ArrowButton>
        )}
      </div>
    </article>
  );
}
