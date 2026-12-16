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

export function Eyebrow({ children, className = 'mb-3.5 tracking-[0.16em]' }) {
  return <span className={`block text-[13px] font-semibold text-accent uppercase ${className}`}>{children}</span>;
}
