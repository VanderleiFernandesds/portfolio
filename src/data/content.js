// Conteúdo do portfólio, separado dos componentes para facilitar a edição.

export const LINKS = {
  github: 'https://github.com/VanderleiFernandesds',
  linkedin: 'https://www.linkedin.com/in/vanderleifernandesds',
  whatsapp: 'https://wa.me/5511945043191',
  email: 'mailto:vanderleifds.7000@hotmail.com',
  resume: '/curriculo.pdf',
};

// `go` é o ponto do progresso da cena (0 a 1) para onde cada link rola.
export const MENU_ITEMS = [
  { id: 'inicio', label: 'Início', go: 0 },
  { id: 'sobre', label: 'Sobre mim', go: 0.2 },
  { id: 'stack', label: 'Stack', go: 0.38 },
  { id: 'projetos', label: 'Projetos', go: 0.56 },
  { id: 'contato', label: 'Contato', go: 1 },
];

// Mesmo texto desenhado na tela do laptop (laptop-typer.js), para leitores de tela.
export const ABOUT = [
  'Sou desenvolvedor Full Stack com foco em Front-End e UI/UX, formado em Análise e Desenvolvimento de Sistemas (UNICID). Gosto de transformar ideias em experiências digitais, unindo código, design e performance para criar soluções modernas, intuitivas e com propósito.',
  'Meus diferenciais são o cuidado com UI/UX e performance, a visão completa de Front-End e Back-End e a evolução constante.',
];

export const STACK = [
  'HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Tailwind CSS', 'Vite', 'Node.js', 'Express',
  'Python', 'FastAPI', 'MySQL', 'PostgreSQL', 'Git', 'GitHub', 'Figma', 'Claude',
];

// `range` é a faixa de --p em que o projeto aceita foco e clique; `fade` controla a opacidade.
// `live` vazio esconde o botão "Ver projeto".
// As capturas mostradas na tela do laptop ficam em laptop-typer.js, na mesma ordem.
export const PROJECTS = [
  {
    title: 'Pichau Redesign',
    category: 'E-commerce · Redesign',
    description:
      'Conceito independente de redesign de uma loja gamer: campanha em destaque, navegação por objetivo de uso, busca, filtros, favoritos, carrinho e checkout demonstrativo, com temas claro e escuro.',
    tags: ['React', 'Tailwind CSS', 'Vite', 'UI/UX'],
    repo: 'https://github.com/VanderleiFernandesds/pichau-redesign',
    live: 'https://vanderleifernandesds.github.io/pichau-redesign/',
    range: [0.528, 0.656],
    fade: { in: 0.512, out: 0.672 },
  },
  {
    title: 'Atlas Workspace',
    category: 'Full Stack · Gestão de projetos',
    description:
      'Plataforma full stack de gestão de projetos, em desenvolvimento: design system, dashboard com dados demonstrativos, autenticação por sessão e API de workspaces, projetos e tarefas.',
    tags: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
    repo: 'https://github.com/VanderleiFernandesds/Atlas-Workspace',
    live: 'https://atlas-workspace-sigma.vercel.app',
    range: [0.656, 0.74],
    fade: { in: 0.64, out: 0.76 },
  },
];
