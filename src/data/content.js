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
  { id: 'inicio', label: { pt: 'Início', en: 'Home' }, go: 0 },
  { id: 'sobre', label: { pt: 'Sobre mim', en: 'About me' }, go: 0.2 },
  { id: 'stack', label: { pt: 'Stack', en: 'Stack' }, go: 0.38 },
  { id: 'projetos', label: { pt: 'Projetos', en: 'Projects' }, go: 0.56 },
  { id: 'contato', label: { pt: 'Contato', en: 'Contact' }, go: 1 },
];

// Mesmo texto desenhado na tela do laptop (laptop-typer.js), para leitores de tela.
export const ABOUT = {
  pt: [
    'Meu nome é Vanderlei Fernandes, sou formado em Análise e Desenvolvimento de Sistemas e trabalho como desenvolvedor freelancer, criando sites e sistemas para diferentes necessidades.',
    'Gosto de colocar ideias em prática e transformar necessidades em soluções digitais. Desenvolvo projetos desde a parte visual e interação com o usuário até a estrutura e funcionalidades que fazem tudo funcionar.',
    'Estou sempre estudando e aprendendo novas tecnologias para melhorar meu trabalho e entregar projetos cada vez melhores. Gosto de desafios, de resolver problemas e de ver uma ideia sair do papel e se tornar algo real.',
  ],
  en: [
    'My name is Vanderlei Fernandes, I have a degree in Systems Analysis and Development and I work as a freelance developer, building websites and systems for different needs.',
    'I like putting ideas into practice and turning needs into digital solutions. I build projects from the visual side and user interaction to the structure and features that make everything work.',
    'I am always studying and learning new technologies to improve my work and deliver better and better projects. I enjoy challenges, solving problems and watching an idea leave the drawing board and become something real.',
  ],
};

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
    category: { pt: 'E-commerce · Redesign', en: 'E-commerce · Redesign' },
    description: {
      pt: 'Conceito independente de redesign de uma loja gamer: campanha em destaque, navegação por objetivo de uso, busca, filtros, favoritos, carrinho e checkout demonstrativo, com temas claro e escuro.',
      en: 'Independent redesign concept for a gaming store: featured campaign, navigation by use case, search, filters, favorites, cart and demo checkout, with light and dark themes.',
    },
    tags: ['React', 'Tailwind CSS', 'Vite', 'UI/UX'],
    repo: 'https://github.com/VanderleiFernandesds/pichau-redesign',
    live: 'https://vanderleifernandesds.github.io/pichau-redesign/',
    range: [0.528, 0.656],
    fade: { in: 0.512, out: 0.672 },
  },
  {
    title: 'Atlas Workspace',
    category: { pt: 'Full Stack · Gestão de projetos', en: 'Full Stack · Project management' },
    description: {
      pt: 'Plataforma full stack de gestão de projetos, em desenvolvimento: design system, dashboard com dados demonstrativos, autenticação por sessão e API de workspaces, projetos e tarefas.',
      en: 'Full stack project management platform, in development: design system, dashboard with sample data, session authentication and an API for workspaces, projects and tasks.',
    },
    tags: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
    repo: 'https://github.com/VanderleiFernandesds/Atlas-Workspace',
    live: 'https://atlas-workspace-sigma.vercel.app',
    range: [0.656, 0.74],
    fade: { in: 0.64, out: 0.76 },
  },
];
