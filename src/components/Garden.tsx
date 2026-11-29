// Garden.tsx — responsive tombstone grid

import type { Habit } from '../lib/habits';
import Tombstone from './Tombstone';

type GardenProps = {
  habits: Habit[];
};

export default function Garden({ habits }: GardenProps) {
  const active = habits.filter((h) => !h.archived);

  if (active.length === 0) {
    return (
      <section className="garden garden--empty" aria-label="Habit garden">
        <div className="garden-empty-ghost" aria-hidden="true">
          {/* Large decorative ghost */}
          <svg viewBox="0 0 60 75" width="80" height="80" aria-hidden="true">
            <path
              d="M5 35 Q5 5 30 5 Q55 5 55 35 L55 70 Q47 63 38 70 Q30 77 22 70 Q13 63 5 70 Z"
              fill="var(--ghost-white)"
              opacity="0.7"
            />
            <ellipse cx="21" cy="34" rx="5" ry="6" fill="var(--near-black)" />
            <ellipse cx="39" cy="34" rx="5" ry="6" fill="var(--near-black)" />
          </svg>
        </div>
        <p className="garden-empty-msg">No ghosts here yet — plant your first habit!</p>
      </section>
    );
  }

  return (
    <section className="garden" aria-label="Habit garden">
      <div className="garden-grid">
        {active.map((habit) => (
          <Tombstone key={habit.id} habit={habit} />
        ))}
      </div>
    </section>
  );
}
