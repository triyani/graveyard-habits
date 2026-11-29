// TodayList.tsx — today's habit check-in list

import type { Habit } from '../lib/habits';
import { todayString } from '../lib/habits';

type TodayListProps = {
  habits: Habit[];
  onToggle: (habitId: string) => void;
};

// Icon labels for accessibility
const ICON_LABELS: Record<string, string> = {
  water: 'Drink water',
  book: 'Read a book',
  run: 'Go for a run',
  meditate: 'Meditate',
  sleep: 'Sleep well',
  exercise: 'Exercise',
  journal: 'Journal',
  'no-sugar': 'No sugar',
  stretch: 'Stretch',
  read: 'Read',
  walk: 'Walk',
  focus: 'Focus',
};

export default function TodayList({ habits, onToggle }: TodayListProps) {
  const active = habits.filter((h) => !h.archived);
  const today = todayString();

  if (active.length === 0) {
    return (
      <section className="today" aria-label="Today's habits">
        <div className="today-empty">
          <p className="today-empty-msg">
            👻 Nothing haunting you today — add a habit first!
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="today" aria-label="Today's habits">
      <h2 className="today-heading">Today</h2>
      <ul className="today-list" role="list">
        {active.map((habit) => {
          const done = habit.checkIns.includes(today);
          return (
            <li key={habit.id} className={`today-item${done ? ' today-item--done' : ''}`}>
              <div
                className="today-item-swatch"
                style={{ backgroundColor: habit.color }}
                aria-hidden="true"
              />
              <span className="today-item-name">{habit.name}</span>
              <span className="today-item-status" aria-hidden="true">
                {done ? '✓ Done' : ''}
              </span>
              <button
                type="button"
                className={`today-checkin-btn${done ? ' today-checkin-btn--done' : ''}`}
                onClick={() => onToggle(habit.id)}
                aria-label={
                  done
                    ? `Uncheck ${habit.name} (${ICON_LABELS[habit.icon] ?? habit.icon}), marked done today`
                    : `Check in ${habit.name} (${ICON_LABELS[habit.icon] ?? habit.icon}) for today`
                }
                aria-pressed={done}
              >
                {done ? '↩ Undo' : '✓ Done'}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
