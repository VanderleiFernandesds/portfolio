import { getLang, setLang } from '../../lib/i18n.js';

// Bandeiras em SVG: o Windows não desenha os emojis de bandeira.
const FLAGS = {
  pt: (
    <>
      <rect width="28" height="20" fill="#009b3a" />
      <path d="M14 2.5 25.5 10 14 17.5 2.5 10Z" fill="#fedf00" />
      <circle cx="14" cy="10" r="4.2" fill="#002776" />
      <path d="M10 9c2.8-.6 5.8.2 8 2" fill="none" stroke="#fff" strokeWidth="0.9" />
    </>
  ),
  en: (
    <>
      <rect width="28" height="20" fill="#fff" />
      <path d="M0 0h28v2.86H0zm0 5.71h28v2.86H0zm0 5.72h28v2.86H0zm0 5.71h28V20H0z" fill="#b22234" />
      <rect width="13" height="11.43" fill="#3c3b6e" />
      <path d="M2.5 2.5h.01M6.5 2.5h.01M10.5 2.5h.01M4.5 5.7h.01M8.5 5.7h.01M2.5 8.9h.01M6.5 8.9h.01M10.5 8.9h.01" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
};

/** Alterna o idioma; a bandeira ativa fica acesa. Em telas muito estreitas só aparece a do outro idioma. */
export function LangToggle({ className }) {
  const lang = getLang();
  const next = lang === 'pt' ? 'en' : 'pt';
  const label = next === 'en' ? 'Switch to English' : 'Mudar para português';

  return (
    <button type="button" onClick={() => setLang(next)} aria-label={label} title={label} className={className}>
      {Object.entries(FLAGS).map(([code, flag]) => (
        <svg
          key={code}
          viewBox="0 0 28 20"
          aria-hidden="true"
          className={`h-4 w-[22px] rounded-[3px] transition-opacity duration-300 ${code === lang ? 'phone:hidden' : 'opacity-40'} phone:opacity-100`}
        >
          {flag}
        </svg>
      ))}
    </button>
  );
}
