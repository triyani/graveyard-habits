// StatsView.tsx — weekly statistics

import type { Habit } from '../lib/habits';
import { weeklyStats, todayString, currentStreak } from '../lib/habits';

type StatsViewProps = {
  habits: Habit[];
};

export default function StatsView({ habits }: StatsViewProps) {
  const today = todayString();
  const active = habits.filter((h) => !h.archived);
  const stats = weeklyStats(habits, today);

  if (active.length === 0) {
    return (
      <section className="stats" aria-label="Weekly statistics">
        <p className="stats-empty">📊 No habits yet — nothing to haunt your stats page!</p>
      </section>
    );
  }

  const activePct = Math.round(stats.activeDayPercentage);

  return (
    <section className="stats" aria-label="Weekly statistics">
      <h2 className="stats-heading">This week's haunt</h2>

      <div className="stats-summary">
        <div className="stats-card">
          <span className="stats-card-value">{stats.totalCheckIns}</span>
          <span className="stats-card-label">Check-ins last 7 days</span>
        </div>
        <div className="stats-card">
          <span className="stats-card-value">{activePct}%</span>
          <span className="stats-card-label">Active days this week</span>
        </div>
      </div>

      <h3 className="stats-subheading">Longest streaks</h3>
      <ul className="stats-habit-list" role="list">
        {active.map((habit) => {
          const longest = stats.longestStreakPerHabit[habit.id] ?? 0;
          const current = currentStreak(habit, today);
          return (
            <li key={habit.id} className="stats-habit-row">
              <span
                className="stats-habit-swatch"
                style={{ backgroundColor: habit.color }}
                aria-hidden="true"
              />
              <span className="stats-habit-name">{habit.name}</span>
              <span className="stats-habit-streak">
                <span className="stats-habit-streak-num" aria-label={`Longest streak: ${longest} days`}>
                  {longest}
                </span>
                <span className="stats-habit-streak-label"> best</span>
                {current > 0 && (
                  <>
                    <span className="stats-habit-streak-sep"> · </span>
                    <span
                      className="stats-habit-streak-current"
                      aria-label={`Current streak: ${current} days`}
                    >
                      {current} now
                    </span>
                  </>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
