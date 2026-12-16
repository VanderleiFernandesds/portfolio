import { useState } from 'react';

// O tema inicial já foi aplicado no <html> pelo script do index.html (antes da pintura);
// aqui o estado só o acompanha e salva a escolha.
export function useTheme() {
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));

  function toggleTheme() {
    const next = !document.documentElement.classList.contains('dark');
    document.documentElement.classList.toggle('dark', next);
    setIsDark(next);
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light');
    } catch {
      // Sem localStorage (modo privado restrito) o tema só não fica salvo.
    }
  }

  return { isDark, toggleTheme };
}
