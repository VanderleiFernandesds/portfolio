// Idioma do site (português ou inglês). Só o App assina as mudanças: como nenhum componente é
// memorizado, a árvore toda renderiza de novo e tr() passa a devolver o outro texto.
import { useSyncExternalStore } from 'react';

const META = {
  pt: {
    locale: 'pt-BR',
    title: 'Vanderlei Fernandes | Desenvolvedor Full Stack',
    description: 'Portfólio de Vanderlei Fernandes, desenvolvedor Full Stack com foco em Front-End e UI/UX.',
  },
  en: {
    locale: 'en',
    title: 'Vanderlei Fernandes | Full Stack Developer',
    description: 'Portfolio of Vanderlei Fernandes, a Full Stack developer focused on Front-End and UI/UX.',
  },
};

const listeners = new Set();
let lang = 'pt';
try {
  if (localStorage.getItem('lang') === 'en') lang = 'en';
} catch {
  // Sem localStorage o site abre em português.
}

function applyMeta() {
  const { locale, title, description } = META[lang];
  document.documentElement.lang = locale;
  document.title = title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', description);
}
applyMeta();

export const getLang = () => lang;

export function setLang(next) {
  lang = next;
  try {
    localStorage.setItem('lang', next);
  } catch {
    // A escolha só não fica salva.
  }
  applyMeta();
  listeners.forEach((listener) => listener());
}

/** Escolhe o texto do idioma atual: tr('Olá', 'Hello') ou tr({ pt, en }). */
export const tr = (pt, en) => (typeof pt === 'object' ? pt[lang] : lang === 'en' ? en : pt);

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useLang = () => useSyncExternalStore(subscribe, getLang);
