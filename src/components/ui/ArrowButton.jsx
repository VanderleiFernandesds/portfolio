import { Icon } from './Icon.jsx';

// Botão com a seta num círculo: no hover (ou foco pelo teclado) o círculo desliza para a
// esquerda e gira 45°, e o texto troca de lado; as margens se invertem, a largura não muda.
// O círculo é centralizado com a propriedade `translate`, e não com `transform`: o navegador
// aplica `rotate` antes de `transform`, o que giraria também o deslocamento de centralização.
// --size é o diâmetro do círculo e --pad a margem do lado do texto; cada uso define os seus.
const BASE =
  'group relative inline-flex items-center overflow-hidden rounded-full bg-ink font-medium whitespace-nowrap text-floor ' +
  '[--inset:4px] pl-(--pad) pr-[calc(var(--size)+var(--inset)*2+4px)] ' +
  'transition-[padding,background-color,scale] duration-500 ease-[ease] active:scale-98 motion-reduce:transition-none ' +
  'hover:pl-[calc(var(--size)+var(--inset)*2+4px)] hover:pr-(--pad) ' +
  'focus-visible:pl-[calc(var(--size)+var(--inset)*2+4px)] focus-visible:pr-(--pad)';

const CIRCLE =
  'absolute top-1/2 right-(--inset) flex size-(--size) items-center justify-center rounded-full bg-floor text-ink ' +
  '-translate-y-1/2 transition-[right,rotate] duration-500 ease-[ease] motion-reduce:transition-none ' +
  'group-hover:right-[calc(100%-var(--size)-var(--inset))] group-hover:rotate-45 ' +
  'group-focus-visible:right-[calc(100%-var(--size)-var(--inset))] group-focus-visible:rotate-45';

export function ArrowButton({ children, className = '', iconClassName = 'size-4', ...props }) {
  return (
    <a className={`${BASE} ${className}`} {...props}>
      <span className="relative z-1">{children}</span>
      <span className={CIRCLE} aria-hidden="true">
        <Icon name="external" className={iconClassName} />
      </span>
    </a>
  );
}
