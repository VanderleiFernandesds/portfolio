# Portfólio — Vanderlei Fernandes

Portfólio em página única: uma cena 3D de um MacBook que abre, gira e mostra
os capítulos (Sobre, Stack, Projetos e Contato) conforme a rolagem.

Feito com [React](https://react.dev) 19, [Tailwind CSS](https://tailwindcss.com) v4,
[Vite](https://vite.dev) e [three.js](https://threejs.org) r187 (fixado em `0.187.0`).

## Rodar localmente

Requer Node.js 20.19+ ou 22.12+ (exigência do Vite 8).

```bash
npm install
npm run dev       # servidor de desenvolvimento
npm run build     # gera o site em dist/
npm run preview   # serve o dist/ para conferir o build
```

## Estrutura

```text
├── index.html                 Metadados, tema inicial e entrada do React
├── vite.config.js             Vite + React + Tailwind
├── public/                    Servido como está (caminhos /assets/... e ícones)
│   ├── site.webmanifest, favicon.ico, apple-icon.png, icon-192.png, icon-512.png
│   └── assets/
│       ├── 3d/macbook-air/    Modelo do MacBook (model.json) e texturas PBR
│       ├── img/               Logo, retrato, adesivos e capturas dos projetos
│       └── fonts/             Geist (latin e latin-ext)
├── src/
│   ├── main.jsx               Monta o React (com StrictMode)
│   ├── App.jsx                Composição da página
│   ├── styles/index.css       Tailwind: tokens do tema, variantes e utilitários da cena
│   ├── data/content.js        Textos, links, stack e projetos
│   ├── hooks/useTheme.js      Tema claro/escuro salvo no navegador
│   ├── lib/
│   │   ├── scroll.js          Rolagem até um ponto do progresso da cena
│   │   └── stage/             Módulos da cena (JavaScript puro, montados pelo React)
│   │       ├── scene.js       three.js: laptop, adesivos, sombra, partículas, câmera
│   │       ├── shaders.js     Shaders GLSL da sombra e das partículas
│   │       ├── laptop-typer.js  Texto e capturas desenhados na tela do laptop
│   │       ├── stroke-draw-type.js  Nome da hero desenhado em contorno
│   │       └── gradient-ascii.js    Fundo animado de 1 e 0 (WebGL2 puro)
│   ├── components/
│   │   ├── layout/            Header (com menu), Footer, ThemeToggle
│   │   └── ui/                Icon, ArrowButton, Chapter
│   └── sections/              Stage (cena) e Hero, About, Stack, Projects, Contact
└── design-sources/            Arquivos-fonte; não usados pelo site e fora do build
```

## Como a cena funciona

- A seção `#stage` tem 600svh de altura e um viewport preso (`position: sticky`).
- `scene.js` converte a rolagem em progresso (0 a 1), suaviza esse valor e o publica
  como `--p` no `<html>`. Os utilitários `hero-fade`, `band-fade`, `chapter` e `rise-in`
  (em `src/styles/index.css`) usam essa variável para mostrar cada bloco na sua faixa.
- O progresso vai direto para o CSS, não para o estado do React, porque muda a cada quadro.
- Elementos com `data-range="início,fim"` ficam `inert` (sem foco nem clique) fora da faixa.
- Os links do menu e os botões rolam suavemente até um ponto do progresso (`go` em `content.js`).
- Sem WebGL2 o laptop não aparece, mas os textos continuam seguindo a rolagem.

## Editar conteúdo

- **Textos, links, stack e projetos:** `src/data/content.js`.
- **Texto da tela do laptop e capturas dos projetos:** `src/lib/stage/laptop-typer.js`
  (o mesmo texto do "Sobre" está em `content.js`, para leitores de tela).
- **Cores do tema e margem lateral (`--gutter`):** variáveis no topo de `src/styles/index.css`.

## Observações

- O botão "Baixar currículo" aponta para `/curriculo.pdf`, que ainda não existe;
  coloque o arquivo em `public/curriculo.pdf`.
- Os links dos projetos (`repo` e `live` em `content.js`) ainda estão como `#`.
- Publique só o conteúdo de `dist/` (gerado por `npm run build`). `design-sources/`
  (~28 MB) não entra no build.
- O pacote JavaScript tem ~820 KB (~226 KB com gzip), quase todo do three.js; por isso o Vite
  avisa sobre o tamanho no build.
