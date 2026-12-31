import { Header } from './components/layout/Header.jsx';
import { Footer } from './components/layout/Footer.jsx';
import { ThemeToggle } from './components/layout/ThemeToggle.jsx';
import { Stage } from './sections/Stage.jsx';
import { useLang, tr } from './lib/i18n.js';
import { useTheme } from './hooks/useTheme.js';

export default function App() {
  const { isDark, toggleTheme } = useTheme();
  useLang();

  return (
    <>
      <a
        href="#conteudo"
        className="absolute top-4 -left-[9999px] z-100 rounded-full border border-line bg-card px-5 py-3 text-sm font-medium text-fg focus:left-(--gutter)"
      >
        {tr('Pular para o conteúdo', 'Skip to content')}
      </a>
      <Header />
      <main id="conteudo">
        <Stage isDark={isDark} />
      </main>
      <Footer />
      <ThemeToggle isDark={isDark} onToggle={toggleTheme} />
    </>
  );
}
