import { Header } from './components/layout/Header.jsx';
import { Footer } from './components/layout/Footer.jsx';
import { ThemeToggle } from './components/layout/ThemeToggle.jsx';
import { InkCursor } from './components/effects/InkCursor.jsx';
import { Stage } from './sections/Stage.jsx';
import { useTheme } from './hooks/useTheme.js';

export default function App() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <>
      <a
        href="#conteudo"
        className="absolute top-4 -left-[9999px] z-100 rounded-full border border-line bg-card px-5 py-3 text-sm font-medium text-fg focus:left-(--gutter)"
      >
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo">
        <Stage isDark={isDark} />
      </main>
      <Footer />
      <ThemeToggle isDark={isDark} onToggle={toggleTheme} />
      <InkCursor />
    </>
  );
}
