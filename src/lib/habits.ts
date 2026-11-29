// Domain logic — pure functions only. No DOM, no localStorage.

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type IconKey =
  | 'water'
  | 'book'
  | 'run'
  | 'meditate'
  | 'sleep'
  | 'exercise'
  | 'journal'
  | 'no-sugar'
  | 'stretch'
  | 'read'
  | 'walk'
  | 'focus';

export type TombstoneColor =
  | '#2b2140'
  | '#1e3326'
  | '#3b1a1a'
  | '#1a2e3b'
  | '#2e2a1a'
  | '#1a1a2e';

export type GardenStage = 'wilted' | 'sprout' | 'blooming' | 'full';

export type Habit = {
  id: string;
  name: string;
  icon: IconKey;
  color: TombstoneColor;
  createdAt: string; // YYYY-MM-DD local
  checkIns: string[]; // unique, sorted YYYY-MM-DD local dates
  archived: boolean;
};

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

export const ICON_KEYS: IconKey[] = [
  'water',
  'book',
  'run',
  'meditate',
  'sleep',
  'exercise',
  'journal',
  'no-sugar',
  'stretch',
  'read',
  'walk',
  'focus',
];

export const TOMBSTONE_COLORS: TombstoneColor[] = [
  '#2b2140',
  '#1e3326',
  '#3b1a1a',
  '#1a2e3b',
  '#2e2a1a',
  '#1a1a2e',
];

// ---------------------------------------------------------------------------
// Date helpers
// ---------------------------------------------------------------------------

/** Format a Date as YYYY-MM-DD using local timezone (never toISOString). */
export function localDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Today's local date as YYYY-MM-DD. */
export function todayString(): string {
  return localDateString(new Date());
}

/** Add `days` calendar days to a YYYY-MM-DD string and return a new one. */
function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d + days);
  return localDateString(date);
}

// ---------------------------------------------------------------------------
// Streak logic
// ---------------------------------------------------------------------------

/**
 * Current streak for a habit.
 *
 * Walk backwards from today:
 * - If today is checked in, include it in the count and walk back.
 * - If today is not checked in, start walking from yesterday.
 * - Stop at the first day that has no check-in.
 */
export function currentStreak(habit: Habit, today: string = todayString()): number {
  const set = new Set(habit.checkIns);

  if (set.has(today)) {
    // Count today plus consecutive days going backwards.
    let streak = 1;
    let day = today;
    for (;;) {
      day = addDays(day, -1);
      if (!set.has(day)) break;
      streak++;
    }
    return streak;
  }

  // Today unchecked — start from yesterday.
  const yesterday = addDays(today, -1);
  if (!set.has(yesterday)) return 0;

  let streak = 1;
  let day = yesterday;
  for (;;) {
    day = addDays(day, -1);
    if (!set.has(day)) break;
    streak++;
  }
  return streak;
}

/**
 * Longest consecutive streak in the habit's check-in list.
 * Returns the length of the longest unbroken run of consecutive days.
 */
export function longestStreak(habit: Habit): number {
  if (habit.checkIns.length === 0) return 0;

  const sorted = [...habit.checkIns].sort();
  let best = 1;
  let run = 1;

  for (let i = 1; i < sorted.length; i++) {
    const expected = addDays(sorted[i - 1], 1);
    if (sorted[i] === expected) {
      run++;
      if (run > best) best = run;
    } else {
      run = 1;
    }
  }

  return best;
}

// ---------------------------------------------------------------------------
// Derived visual state
// ---------------------------------------------------------------------------

/**
 * Garden stage based on the current streak.
 *
 * wilted  — streak is 0 AND at least one day has passed since createdAt
 *            (shows wilted plants, dimmed ghost).
 * sprout  — streak 1–6
 * blooming — streak 7–29
 * full    — streak 30+
 */
export function gardenStage(habit: Habit, today: string = todayString()): GardenStage {
  const streak = currentStreak(habit, today);
  if (streak === 0) {
    // Only show wilted if the garden has had time to grow (at least one day).
    if (habit.createdAt < today) return 'wilted';
    return 'wilted'; // brand-new habit added today, streak 0 — still wilted
  }
  if (streak < 7) return 'sprout';
  if (streak < 30) return 'blooming';
  return 'full';
}

/**
 * Ghost level: 0–3, one level per 7 consecutive streak days.
 * min(3, floor(streak / 7))
 */
export function ghostLevel(habit: Habit, today: string = todayString()): number {
  const streak = currentStreak(habit, today);
  return Math.min(3, Math.floor(streak / 7));
}

// ---------------------------------------------------------------------------
// Habit mutations (all return new arrays / objects — no mutation)
// ---------------------------------------------------------------------------

/** Create a new Habit and append it to the list. */
export function addHabit(
  habits: Habit[],
  fields: { name: string; icon: IconKey; color: TombstoneColor },
  today: string = todayString(),
): Habit[] {
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  const habit: Habit = {
    id,
    name: fields.name.trim(),
    icon: fields.icon,
    color: fields.color,
    createdAt: today,
    checkIns: [],
    archived: false,
  };
  return [...habits, habit];
}

/**
 * Toggle today's check-in for a habit.
 * - If today is already checked in, remove it (cancel).
 * - If not, add it.
 * Idempotent: calling twice with the same date returns the original state.
 */
export function toggleCheckIn(
  habits: Habit[],
  habitId: string,
  today: string = todayString(),
): Habit[] {
  return habits.map((h) => {
    if (h.id !== habitId) return h;
    const checked = h.checkIns.includes(today);
    const checkIns = checked
      ? h.checkIns.filter((d) => d !== today)
      : [...h.checkIns, today].sort();
    return { ...h, checkIns };
  });
}

/**
 * Remove today's check-in only. Does nothing if today is not checked in,
 * and never removes past check-ins.
 */
export function cancelToday(
  habits: Habit[],
  habitId: string,
  today: string = todayString(),
): Habit[] {
  return habits.map((h) => {
    if (h.id !== habitId) return h;
    return { ...h, checkIns: h.checkIns.filter((d) => d !== today) };
  });
}

// ---------------------------------------------------------------------------
// Stats
// ---------------------------------------------------------------------------

export type WeeklyStats = {
  totalCheckIns: number;        // sum of check-ins across all habits in the last 7 days
  longestStreakPerHabit: Record<string, number>; // habitId → longest streak
  activeDayPercentage: number;  // days with ≥1 check-in in last 7 days / 7
};

/**
 * Compute weekly stats for the given habit list.
 * "Last 7 days" means today and the 6 days before it.
 */
export function weeklyStats(habits: Habit[], today: string = todayString()): WeeklyStats {
  // Build the set of the last 7 days.
  const last7: string[] = [];
  for (let i = 0; i < 7; i++) {
    last7.push(addDays(today, -i));
  }
  const last7Set = new Set(last7);

  const active = habits.filter((h) => !h.archived);

  // Total check-ins across all habits in the last 7 days.
  let totalCheckIns = 0;
  for (const h of active) {
    for (const d of h.checkIns) {
      if (last7Set.has(d)) totalCheckIns++;
    }
  }

  // Longest streak per habit.
  const longestStreakPerHabit: Record<string, number> = {};
  for (const h of active) {
    longestStreakPerHabit[h.id] = longestStreak(h);
  }

  // Active-day percentage: days where at least one habit was checked in.
  const daysWithCheckIn = new Set<string>();
  for (const h of active) {
    for (const d of h.checkIns) {
      if (last7Set.has(d)) daysWithCheckIn.add(d);
    }
  }
  const activeDayPercentage = (daysWithCheckIn.size / 7) * 100;

  return { totalCheckIns, longestStreakPerHabit, activeDayPercentage };
}

// ---------------------------------------------------------------------------
// hasMissedDay
// ---------------------------------------------------------------------------

/**
 * Returns true if there is at least one day between createdAt (inclusive)
 * and today (exclusive) with no check-in. Used to decide "wilted" state.
 */
export function hasMissedDay(habit: Habit, today: string = todayString()): boolean {
  if (habit.createdAt >= today) return false; // created today, no days to miss
  const set = new Set(habit.checkIns);
  let day = habit.createdAt;
  while (day < today) {
    if (!set.has(day)) return true;
    day = addDays(day, 1);
  }
  return false;
}
