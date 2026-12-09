export type TabId = 'home' | 'practice' | 'progress' | 'help';

interface BottomNavProps {
  active: TabId;
  onSelect: (tab: TabId) => void;
}

const TABS: Array<{ id: TabId; label: string; icon: string; tourId: string }> = [
  { id: 'home', label: 'Home', icon: '⌂', tourId: 'nav-home' },
  { id: 'practice', label: 'Practice', icon: '●', tourId: 'nav-practice' },
  { id: 'progress', label: 'Progress', icon: '↗', tourId: 'nav-progress' },
  { id: 'help', label: 'Help', icon: '?', tourId: 'nav-help' },
];

export function BottomNav({ active, onSelect }: BottomNavProps) {
  return (
    <nav class="bottom-nav" aria-label="Primary navigation">
      {TABS.map((t) => (
        <button
          key={t.id}
          type="button"
          data-tour={t.tourId}
          aria-current={active === t.id ? 'page' : undefined}
          class={`bottom-nav__item ${active === t.id ? 'bottom-nav__item--active' : ''}`}
          onClick={() => onSelect(t.id)}
        >
          <span aria-hidden="true" style="font-size:1.1rem;line-height:1;">
            {t.icon}
          </span>
          <span>{t.label}</span>
        </button>
      ))}
    </nav>
  );
}
