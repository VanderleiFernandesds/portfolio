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
// As capturas mostradas na tela do laptop ficam em laptop-typer.js, na mesma ordem.
export const PROJECTS = [
  {
    title: 'Pichau Redesign',
    category: 'E-commerce · Redesign',
    description:
      'Redesign da página inicial da Pichau, com mais destaque para as campanhas, navegação por categorias e uma vitrine pensada para quem monta o setup gamer.',
    tags: ['React', 'Tailwind CSS', 'Vite', 'UI/UX'],
    repo: '#',
    live: '#',
    range: [0.528, 0.656],
    fade: { in: 0.512, out: 0.672 },
  },
  {
    title: 'Atlas Workspace',
    category: 'Dashboard · Produtividade',
    description:
      'Workspace para equipes acompanharem projetos, tarefas e agenda em um só lugar, com indicadores de produtividade, status das tarefas e calendário de atividades.',
    tags: ['React', 'Node.js', 'Express', 'MySQL'],
    repo: '#',
    live: '#',
    range: [0.656, 0.74],
    fade: { in: 0.64, out: 0.76 },
  },
];
