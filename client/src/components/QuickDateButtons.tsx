import { addDays } from '../format';

const QUICK_DATES = [
  { label: 'Today', days: 0 },
  { label: 'Tomorrow', days: 1 },
  { label: '+3 days', days: 3 },
  { label: '+1 week', days: 7 },
  { label: '+2 weeks', days: 14 },
  { label: '+1 month', days: 30 },
];

interface QuickDateButtonsProps {
  today: string;
  onSelect: (date: string) => void;
}

export function QuickDateButtons({
  today,
  onSelect,
}: QuickDateButtonsProps) {
  return (
    <div className="chips chips-under-field">
      {QUICK_DATES.map((quick) => (
        <button
          key={quick.days}
          type="button"
          className="chip"
          onClick={() => onSelect(addDays(today, quick.days))}
        >
          {quick.label}
        </button>
      ))}
    </div>
  );
}
