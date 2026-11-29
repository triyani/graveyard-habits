# Requirements — Graveyard Habits

## Introduction

Graveyard Habits is a habit tracker disguised as a haunted graveyard garden.
Each habit is one tombstone. A daily check-in raises a small ghost above it.
Long streaks grow the garden; missed days wilt the plants. The garden's state
shows streaks at a glance, without reading numbers. The scary UI *is* the
function. The app is a single-page web app with no backend, no account, and
no paid APIs. All data lives in the browser's localStorage.

Target: Kiroween 2026, Devpost, Costume Contest category (any app with a
polished, memorable "haunting" UI).

## Glossary

- **Habit**: one recurring daily behaviour the user wants to build, stored as
  a tombstone in the garden.
- **Check-in**: marking a habit done on one local calendar day.
- **Streak**: number of consecutive local days ending today or yesterday on
  which the habit was checked in.
- **Ghost level**: 0–3, rises one level per 7 days of streak.
- **Garden stage**: wilted (streak 0 after a missed day), sprout (1–6),
  blooming (7–29), full garden (30+, with fireflies).

## Requirements

### Requirement 1 — Add a habit

**User Story:** As a user, I want to add a habit with a name, an icon, and a
tombstone colour, so that it appears as a tombstone in my garden.

#### Acceptance Criteria

1. WHEN the user submits a habit name of 1–40 characters with an icon and a
   colour, THE SYSTEM SHALL add it to the garden and persist it.
2. WHEN the user submits an empty name, THE SYSTEM SHALL show a playful
   error ("This ghost needs a name first…") and add nothing.
3. WHEN the user submits a name longer than 40 characters, THE SYSTEM SHALL
   reject it with a clear message and add nothing.
4. WHEN 8 active habits already exist, THE SYSTEM SHALL refuse a 9th with a
   clear message ("The graveyard is full — 8 tombstones is plenty.").
5. WHEN the user picks an icon, THE SYSTEM SHALL offer exactly 12 built-in
   icons (water, book, run, meditate, sleep, exercise, journal, no-sugar,
   stretch, read, walk, focus).

### Requirement 2 — Daily check-in

**User Story:** As a user, I want to check in a habit once per day with one
tap, so that my ghost rises and my streak grows.

#### Acceptance Criteria

1. WHEN the user checks in a habit, THE SYSTEM SHALL record today's local
   date (device timezone, format YYYY-MM-DD) exactly once.
2. WHEN the user checks in the same habit a second time on the same local
   day, THE SYSTEM SHALL ignore the duplicate and the streak SHALL NOT
   increase.
3. WHEN the user cancels today's check-in, THE SYSTEM SHALL remove only
   today's entry; earlier entries SHALL be untouched.
4. WHEN a habit was checked in today, THE SYSTEM SHALL show it as done in
   the Today view and in the garden.

### Requirement 3 — Streaks

**User Story:** As a user, I want my streak counted from consecutive days, so
that missing a day honestly breaks it.

#### Acceptance Criteria

1. WHEN check-ins cover today and every day back to N days ago without a
   gap, THE SYSTEM SHALL report a streak of N+1 (today counted).
2. WHEN check-ins cover yesterday and back without a gap but today is not
   yet checked in, THE SYSTEM SHALL report the streak ending yesterday (today
   does not break a streak, because the day is not over).
3. WHEN yesterday has no check-in, THE SYSTEM SHALL report a streak of 0 if
   today is unchecked, or 1 if today is checked in.
4. THE SYSTEM SHALL compute streaks from the stored check-in dates only,
   never from a separately stored counter.

### Requirement 4 — Garden view

**User Story:** As a user, I want to see my garden of tombstones, so that
streaks are visible at a glance.

#### Acceptance Criteria

1. WHEN the garden renders, THE SYSTEM SHALL show one tombstone per active
   habit with its name, icon, and current streak.
2. WHEN a habit's streak reaches 7, 14, and 21 days, THE SYSTEM SHALL raise
   its ghost one level higher (max level 3).
3. WHEN a habit's streak is 0 after a missed day, THE SYSTEM SHALL show its
   plants wilted and its ghost dimmed.
4. WHEN a habit's streak is 1–6, THE SYSTEM SHALL show sprouts; 7–29,
   blooming flowers; 30+, a full garden with fireflies.
5. WHEN the garden is empty, THE SYSTEM SHALL show the ghost guide and the
   message "No ghosts here yet — plant your first habit!".

### Requirement 5 — Today view

**User Story:** As a user, I want a simple list of today's habits, so I can
check in fast.

#### Acceptance Criteria

1. WHEN the Today view renders, THE SYSTEM SHALL list every active habit
   with a clear done / not-done state for today.
2. WHEN the user taps a habit's check-in button, THE SYSTEM SHALL toggle
   today's check-in (Requirement 2) with a visible state change.
3. All interactive buttons SHALL be at least 44px tall.

### Requirement 6 — Statistics

**User Story:** As a user, I want simple weekly stats, so I can see progress
without a spreadsheet.

#### Acceptance Criteria

1. WHEN the stats view renders, THE SYSTEM SHALL show total check-ins in
   the last 7 days.
2. WHEN the stats view renders, THE SYSTEM SHALL show the longest streak per
   habit.
3. WHEN the stats view renders, THE SYSTEM SHALL show the percentage of
   active days this week (days with at least one check-in, out of 7).

### Requirement 7 — Local data only

**User Story:** As a user, I want my data stored only in my browser, so that
no account or server is needed.

#### Acceptance Criteria

1. THE SYSTEM SHALL persist all habits under the localStorage key
   `graveyard-habits:v1` and load them on start.
2. WHEN the user clicks Export, THE SYSTEM SHALL download the full data as
   a JSON file.
3. WHEN the user clicks Clear all data, THE SYSTEM SHALL ask for
   confirmation and then remove all stored habits.
4. WHEN stored data is unreadable or from an unknown format, THE SYSTEM
   SHALL NOT delete it silently; it SHALL show a message and offer a reset.
5. THE SYSTEM SHALL make no network requests to any backend or paid API and
   SHALL contain no API keys.

### Requirement 8 — Haunting, polished design

**User Story:** As a user, I want a dark, polished, spooky interface, so the
app feels like a haunted garden, not a spreadsheet.

#### Acceptance Criteria

1. THE SYSTEM SHALL use a consistent dark theme with the palette: near-black
   `#12100e`, moss green `#1e3326`, faded purple `#2b2140`, candle orange
   `#e67e22`, bone cream `#ede6d6`, ghost white `#f5f5f0`, Santa red
   `#c0392b` (accents only).
2. Headings SHALL use a readable gothic-style font; body text SHALL use a
   clear sans-serif; all text SHALL have enough contrast to read.
3. THE SYSTEM SHALL be usable at 360px width (mobile) and 1280px width
   (desktop) with no clipped text or overlapping buttons.
4. THE SYSTEM SHALL show a small ghost guide on first use: the ghost points
   at the "add habit" button, then at a check-in button, with 1–2 short
   sentences. The guide SHALL be dismissable and SHALL NOT block buttons.
5. Empty states and error messages SHALL be playful but SHALL always state
   the next step clearly.
