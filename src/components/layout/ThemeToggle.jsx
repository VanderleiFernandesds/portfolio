import { tr } from '../../lib/i18n.js';
import { Icon } from '../ui/Icon.jsx';

export function ThemeToggle({ isDark, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={tr('Alternar tema', 'Toggle theme')}
      className={
        'enter [--delay:0.55s] fixed right-(--gutter) bottom-4 z-40 flex size-11 cursor-pointer items-center justify-center rounded-full border border-line bg-card p-0 text-fg ' +
        'shadow-[0_8px_24px_-12px_rgb(12_12_13/0.25)] transition-[background-color,scale] duration-200 hover:bg-muted active:scale-95 sm:bottom-6 dark:shadow-none'
      }
    >
      <Icon name={isDark ? 'sun' : 'moon'} className="size-[18px]" />
    </button>
  );
}
