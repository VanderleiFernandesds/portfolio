// Título de capítulo da cena: aparece e some numa faixa do progresso (--in/--out na className).
// No celular quebra em linhas e fica abaixo do cabeçalho fixo (16px + 46px).
export function Chapter({ id, eyebrow, children, className = '' }) {
  return (
    <h2
      id={id}
      className={`chapter phone:top-[max(8svh,76px)] phone:w-[calc(100vw-2*var(--gutter))] phone:whitespace-normal phone:text-balance ${className}`}
    >
      <Eyebrow>{eyebrow}</Eyebrow>
      {children}
    </h2>
  );
}

// Etiqueta acima de cada título de seção; o fundo garante a leitura sobre os 0 e 1.
export function Eyebrow({ children, className = 'mb-3.5' }) {
  return (
    <span className={`flex justify-center ${className}`}>
      <span className="inline-block rounded-full border border-ink/22 bg-floor/55 px-3.5 py-1.5 font-sans text-[13px] leading-normal font-semibold tracking-[0.14em] text-accent uppercase backdrop-blur-md">
        {children}
      </span>
    </span>
  );
}
