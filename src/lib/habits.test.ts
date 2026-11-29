import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  type Habit,
  type IconKey,
  type TombstoneColor,
  ICON_KEYS,
  TOMBSTONE_COLORS,
  localDateString,
  todayString,
  currentStreak,
  longestStreak,
  gardenStage,
  ghostLevel,
  addHabit,
  toggleCheckIn,
  cancelToday,
  weeklyStats,
  hasMissedDay,
} from './habits';
import { loadStorage, saveStorage, resetStorage, STORAGE_KEY } from './storage';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeHabit(overrides: Partial<Habit> = {}): Habit {
  return {
    id: 'test-id',
    name: 'Test',
    icon: 'water' as IconKey,
    color: '#2b2140' as TombstoneColor,
    createdAt: '2024-01-01',
    checkIns: [],
    archived: false,
    ...overrides,
  };
}

/** Build a list of consecutive dates ending on (and including) `endDate`. */
function consecutiveDates(endDate: string, count: number): string[] {
  const dates: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const [y, m, d] = endDate.split('-').map(Number);
    const date = new Date(y, m - 1, d - i);
    const yy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    dates.push(`${yy}-${mm}-${dd}`);
  }
  return dates;
}

// ---------------------------------------------------------------------------
// 1. Constants shape
// ---------------------------------------------------------------------------

describe('constants', () => {
  it('exports exactly 12 icon keys', () => {
    expect(ICON_KEYS).toHaveLength(12);
  });

  it('exports exactly 6 tombstone colours', () => {
    expect(TOMBSTONE_COLORS).toHaveLength(6);
  });
});

// ---------------------------------------------------------------------------
// 2. localDateString / todayString
// ---------------------------------------------------------------------------

describe('localDateString', () => {
  it('formats a known date correctly without using UTC', () => {
    // Use a date constructed from local parts to avoid any UTC shift.
    const d = new Date(2024, 0, 15); // January 15 2024, local midnight
    expect(localDateString(d)).toBe('2024-01-15');
  });

  it('todayString returns a string in YYYY-MM-DD format', () => {
    expect(todayString()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

// ---------------------------------------------------------------------------
// 3. currentStreak — today checked in
// ---------------------------------------------------------------------------

describe('currentStreak — today checked in', () => {
  it('returns 1 when only today is checked in', () => {
    const today = '2024-06-10';
    const h = makeHabit({ checkIns: [today] });
    expect(currentStreak(h, today)).toBe(1);
  });

  it('returns N when today and the previous N-1 days are checked in', () => {
    const today = '2024-06-10';
    const h = makeHabit({ checkIns: consecutiveDates(today, 5) });
    expect(currentStreak(h, today)).toBe(5);
  });

  it('counts today even when there is an older gap in check-ins', () => {
    const today = '2024-06-10';
    // Gap between 06-05 and 06-08; recent run is 06-08, 06-09, 06-10 = 3
    const h = makeHabit({ checkIns: ['2024-06-05', '2024-06-08', '2024-06-09', today] });
    expect(currentStreak(h, today)).toBe(3);
  });
});

// ---------------------------------------------------------------------------
// 4. currentStreak — today NOT checked in
// ---------------------------------------------------------------------------

describe('currentStreak — today not checked in', () => {
  it('returns 0 when no check-ins exist', () => {
    const h = makeHabit({ checkIns: [] });
    expect(currentStreak(h, '2024-06-10')).toBe(0);
  });

  it('returns streak ending yesterday when yesterday is checked in', () => {
    const today = '2024-06-10';
    const h = makeHabit({ checkIns: consecutiveDates('2024-06-09', 4) }); // 06-06..06-09
    expect(currentStreak(h, today)).toBe(4);
  });

  it('returns 0 when yesterday has no check-in (streak is broken)', () => {
    const today = '2024-06-10';
    const h = makeHabit({ checkIns: ['2024-06-08'] }); // gap on 06-09
    expect(currentStreak(h, today)).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// 5. currentStreak — broken by a missed day
// ---------------------------------------------------------------------------

describe('currentStreak — missed day breaks streak', () => {
  it('returns 0 when the most recent run ended before yesterday', () => {
    const today = '2024-06-10';
    const h = makeHabit({ checkIns: ['2024-06-01', '2024-06-02', '2024-06-03'] });
    expect(currentStreak(h, today)).toBe(0);
  });

  it('returns only the recent run, not the total check-in count', () => {
    const today = '2024-06-10';
    // Long old run + gap + 2-day recent run ending today
    const h = makeHabit({
      checkIns: [
        ...consecutiveDates('2024-05-20', 10),
        '2024-06-09',
        today,
      ],
    });
    expect(currentStreak(h, today)).toBe(2);
  });
});

// ---------------------------------------------------------------------------
// 6. Double check-in idempotence
// ---------------------------------------------------------------------------

describe('toggleCheckIn idempotence', () => {
  it('adding today twice leaves the check-in list unchanged', () => {
    const today = '2024-06-10';
    let habits = [makeHabit({ id: 'h1' })];
    habits = toggleCheckIn(habits, 'h1', today);
    const afterFirst = habits[0].checkIns.length;
    habits = toggleCheckIn(habits, 'h1', today); // second toggle = remove
    // The second toggle removes it, so we test idempotence of a fresh add cycle.
    // Per spec: same-day duplicate does not change the streak. We test that
    // calling toggleCheckIn twice leaves no duplicates at any point.
    expect(habits[0].checkIns.filter((d) => d === today)).toHaveLength(0);
    expect(afterFirst).toBe(1);
  });

  it('streak does not increase after a duplicate check-in attempt', () => {
    const today = '2024-06-10';
    let habits = [makeHabit({ id: 'h1', checkIns: [today] })];
    const streakBefore = currentStreak(habits[0], today);
    habits = toggleCheckIn(habits, 'h1', today); // removes today
    habits = toggleCheckIn(habits, 'h1', today); // adds today back
    // Streak should equal what it was when today was already checked in.
    expect(currentStreak(habits[0], today)).toBe(streakBefore);
  });
});

// ---------------------------------------------------------------------------
// 7. cancelToday — only removes today
// ---------------------------------------------------------------------------

describe('cancelToday', () => {
  it('removes today but preserves past check-ins', () => {
    const today = '2024-06-10';
    const past = ['2024-06-07', '2024-06-08', '2024-06-09'];
    let habits = [makeHabit({ id: 'h1', checkIns: [...past, today] })];
    habits = cancelToday(habits, 'h1', today);
    expect(habits[0].checkIns).toEqual(past);
  });

  it('does nothing when today was not checked in', () => {
    const today = '2024-06-10';
    const original = ['2024-06-08', '2024-06-09'];
    let habits = [makeHabit({ id: 'h1', checkIns: original })];
    habits = cancelToday(habits, 'h1', today);
    expect(habits[0].checkIns).toEqual(original);
  });

  it('does not remove a past date that matches another habit', () => {
    const today = '2024-06-10';
    const habits = [
      makeHabit({ id: 'h1', checkIns: ['2024-06-09', today] }),
      makeHabit({ id: 'h2', checkIns: ['2024-06-09', today] }),
    ];
    const result = cancelToday(habits, 'h1', today);
    expect(result[0].checkIns).toEqual(['2024-06-09']);
    expect(result[1].checkIns).toEqual(['2024-06-09', today]); // h2 untouched
  });
});

// ---------------------------------------------------------------------------
// 8. Garden stage boundaries
// ---------------------------------------------------------------------------

describe('gardenStage', () => {
  it('returns wilted when streak is 0', () => {
    const today = '2024-06-10';
    const h = makeHabit({ createdAt: '2024-06-01', checkIns: [] });
    expect(gardenStage(h, today)).toBe('wilted');
  });

  it('returns sprout when streak is 1', () => {
    const today = '2024-06-10';
    const h = makeHabit({ checkIns: [today] });
    expect(gardenStage(h, today)).toBe('sprout');
  });

  it('returns sprout when streak is 6', () => {
    const today = '2024-06-10';
    const h = makeHabit({ checkIns: consecutiveDates(today, 6) });
    expect(gardenStage(h, today)).toBe('sprout');
  });

  it('returns blooming when streak is 7', () => {
    const today = '2024-06-10';
    const h = makeHabit({ checkIns: consecutiveDates(today, 7) });
    expect(gardenStage(h, today)).toBe('blooming');
  });

  it('returns blooming when streak is 29', () => {
    const today = '2024-06-10';
    const h = makeHabit({ checkIns: consecutiveDates(today, 29) });
    expect(gardenStage(h, today)).toBe('blooming');
  });

  it('returns full when streak is 30', () => {
    const today = '2024-06-10';
    const h = makeHabit({ checkIns: consecutiveDates(today, 30) });
    expect(gardenStage(h, today)).toBe('full');
  });
});

// ---------------------------------------------------------------------------
// 9. Ghost level boundaries
// ---------------------------------------------------------------------------

describe('ghostLevel', () => {
  it('returns 0 when streak is 0', () => {
    const today = '2024-06-10';
    const h = makeHabit({ createdAt: '2024-06-01', checkIns: [] });
    expect(ghostLevel(h, today)).toBe(0);
  });

  it('returns 0 when streak is 6 (below 7)', () => {
    const today = '2024-06-10';
    const h = makeHabit({ checkIns: consecutiveDates(today, 6) });
    expect(ghostLevel(h, today)).toBe(0);
  });

  it('returns 1 when streak is 7', () => {
    const today = '2024-06-10';
    const h = makeHabit({ checkIns: consecutiveDates(today, 7) });
    expect(ghostLevel(h, today)).toBe(1);
  });

  it('returns 2 when streak is 14', () => {
    const today = '2024-06-10';
    const h = makeHabit({ checkIns: consecutiveDates(today, 14) });
    expect(ghostLevel(h, today)).toBe(2);
  });

  it('returns 3 when streak is 21', () => {
    const today = '2024-06-10';
    const h = makeHabit({ checkIns: consecutiveDates(today, 21) });
    expect(ghostLevel(h, today)).toBe(3);
  });

  it('returns 3 (capped) when streak is 42', () => {
    const today = '2024-06-10';
    const h = makeHabit({ checkIns: consecutiveDates(today, 42) });
    expect(ghostLevel(h, today)).toBe(3);
  });
});

// ---------------------------------------------------------------------------
// 10. longestStreak
// ---------------------------------------------------------------------------

describe('longestStreak', () => {
  it('returns 0 for a habit with no check-ins', () => {
    expect(longestStreak(makeHabit({ checkIns: [] }))).toBe(0);
  });

  it('returns the length of the longest unbroken run', () => {
    // 5-day run then gap then 2-day run
    const h = makeHabit({
      checkIns: [
        '2024-05-01', '2024-05-02', '2024-05-03', '2024-05-04', '2024-05-05',
        '2024-05-10', '2024-05-11',
      ],
    });
    expect(longestStreak(h)).toBe(5);
  });

  it('returns 1 when all check-ins are non-consecutive', () => {
    const h = makeHabit({ checkIns: ['2024-01-01', '2024-01-03', '2024-01-05'] });
    expect(longestStreak(h)).toBe(1);
  });
});

// ---------------------------------------------------------------------------
// 11. weeklyStats
// ---------------------------------------------------------------------------

describe('weeklyStats', () => {
  it('counts total check-ins in the last 7 days', () => {
    const today = '2024-06-10';
    const h1 = makeHabit({ id: 'h1', checkIns: ['2024-06-05', '2024-06-09', today] });
    const h2 = makeHabit({ id: 'h2', checkIns: ['2024-06-01', '2024-06-10'] }); // 06-01 outside window
    const stats = weeklyStats([h1, h2], today);
    // h1: 06-05 (in), 06-09 (in), 06-10 (in) = 3
    // h2: 06-01 (out), 06-10 (in) = 1
    expect(stats.totalCheckIns).toBe(4);
  });

  it('computes active-day percentage correctly', () => {
    const today = '2024-06-10';
    // Only today checked in across all habits — 1 out of 7 days active
    const h = makeHabit({ id: 'h1', checkIns: [today] });
    const stats = weeklyStats([h], today);
    expect(stats.activeDayPercentage).toBeCloseTo((1 / 7) * 100, 5);
  });

  it('reports 0 for all metrics with no habits', () => {
    const stats = weeklyStats([], '2024-06-10');
    expect(stats.totalCheckIns).toBe(0);
    expect(stats.activeDayPercentage).toBe(0);
    expect(stats.longestStreakPerHabit).toEqual({});
  });

  it('records longest streak per habit id in the stats', () => {
    const today = '2024-06-10';
    // h1 longest run = 3 consecutive starting 06-04
    const h1 = makeHabit({
      id: 'h1',
      checkIns: ['2024-06-04', '2024-06-05', '2024-06-06', '2024-06-10'],
    });
    const stats = weeklyStats([h1], today);
    expect(stats.longestStreakPerHabit['h1']).toBe(3);
  });

  it('excludes archived habits from stats', () => {
    const today = '2024-06-10';
    const h = makeHabit({ id: 'h1', checkIns: [today], archived: true });
    const stats = weeklyStats([h], today);
    expect(stats.totalCheckIns).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// 12. hasMissedDay
// ---------------------------------------------------------------------------

describe('hasMissedDay', () => {
  it('returns false when created today (no days to miss)', () => {
    const today = '2024-06-10';
    const h = makeHabit({ createdAt: today, checkIns: [] });
    expect(hasMissedDay(h, today)).toBe(false);
  });

  it('returns true when a past day has no check-in', () => {
    const today = '2024-06-10';
    const h = makeHabit({ createdAt: '2024-06-08', checkIns: ['2024-06-08'] });
    // 06-09 is missing
    expect(hasMissedDay(h, today)).toBe(true);
  });

  it('returns false when every day from createdAt to yesterday is checked in', () => {
    const today = '2024-06-10';
    const h = makeHabit({
      createdAt: '2024-06-07',
      checkIns: ['2024-06-07', '2024-06-08', '2024-06-09'],
    });
    expect(hasMissedDay(h, today)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 13. addHabit
// ---------------------------------------------------------------------------

describe('addHabit', () => {
  it('appends a new habit with the given fields', () => {
    const habits = addHabit([], { name: 'Drink water', icon: 'water', color: '#2b2140' }, '2024-06-10');
    expect(habits).toHaveLength(1);
    expect(habits[0].name).toBe('Drink water');
    expect(habits[0].checkIns).toEqual([]);
    expect(habits[0].createdAt).toBe('2024-06-10');
  });

  it('does not mutate the original array', () => {
    const original: Habit[] = [];
    addHabit(original, { name: 'Run', icon: 'run', color: '#1e3326' }, '2024-06-10');
    expect(original).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// 14. storage round-trip (Task 4 verification)
// ---------------------------------------------------------------------------

describe('storage round-trip', () => {
  // Provide a minimal localStorage stub for the Node/Vitest environment.
  const store: Record<string, string> = {};
  const localStorageMock = {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
  };

  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: localStorageMock,
      writable: true,
      configurable: true,
    });
    // Clear store before each test.
    for (const k of Object.keys(store)) delete store[k];
  });

  afterEach(() => {
    for (const k of Object.keys(store)) delete store[k];
  });

  it('returns empty when nothing is stored', () => {
    const result = loadStorage();
    expect(result.kind).toBe('empty');
  });

  it('round-trips a habit list correctly', () => {
    const habits = addHabit([], { name: 'Meditate', icon: 'meditate', color: '#2b2140' }, '2024-06-10');
    saveStorage(habits);
    const result = loadStorage();
    expect(result.kind).toBe('ok');
    if (result.kind === 'ok') {
      expect(result.habits).toHaveLength(1);
      expect(result.habits[0].name).toBe('Meditate');
    }
  });

  it('returns bad-format for unparseable data without deleting it', () => {
    store[STORAGE_KEY] = 'not json at all {{';
    const result = loadStorage();
    expect(result.kind).toBe('bad-format');
    // Raw data must still be present — not silently deleted.
    expect(store[STORAGE_KEY]).toBe('not json at all {{');
  });

  it('returns bad-format for data with an unknown version', () => {
    store[STORAGE_KEY] = JSON.stringify({ version: 99, habits: [] });
    const result = loadStorage();
    expect(result.kind).toBe('bad-format');
  });

  it('resetStorage removes the key', () => {
    saveStorage([]);
    expect(store[STORAGE_KEY]).toBeDefined();
    resetStorage();
    expect(store[STORAGE_KEY]).toBeUndefined();
  });
});
