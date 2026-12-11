export type IconName =
  | 'run' | 'gym' | 'moon' | 'heart' | 'pulse' | 'bat' | 'sync' | 'watch' | 'chat' | 'chev' | 'sun' | 'cal'
  | 'dots' | 'flame' | 'target' | 'spark' | 'phone' | 'pill' | 'book' | 'cup' | 'fork' | 'bed' | 'tread' | 'road'
  | 'up' | 'eq' | 'gear' | 'trash' | 'check' | 'brain' | 'mic' | 'send' | 'flag' | 'edit' | 'list' | 'chart'
  | 'bell' | 'db';

export function Icon({ name, small = false }: { name: IconName; small?: boolean }) {
  return (
    <svg className={small ? 'ic sm' : 'ic'} aria-hidden="true">
      <use href={`#i-${name}`} />
    </svg>
  );
}
