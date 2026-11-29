// Tombstone.tsx — one habit tombstone card

import type { Habit } from '../lib/habits';
import { currentStreak, gardenStage, ghostLevel } from '../lib/habits';

// ---------------------------------------------------------------------------
// Icon SVGs (inline, no external assets)
// ---------------------------------------------------------------------------

const ICON_SVG: Record<string, JSX.Element> = {
  water: (
    <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="currentColor">
      <path d="M12 2C8 8 5 12 5 15.5a7 7 0 0014 0C19 12 16 8 12 2z" />
    </svg>
  ),
  book: (
    <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="currentColor">
      <path d="M4 4h7v16H4zm9 0h7v16h-7z" />
    </svg>
  ),
  run: (
    <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="currentColor">
      <circle cx="14" cy="4" r="2" />
      <path d="M6 20l4-6 2 3 3-5 4 8M8 10l3-3 3 2 3-2" strokeWidth="1.5" stroke="currentColor" fill="none" strokeLinecap="round" />
    </svg>
  ),
  meditate: (
    <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="currentColor">
      <circle cx="12" cy="5" r="2" />
      <path d="M6 22c0-4 2-7 6-7s6 3 6 7M9 11c0 2 1.5 3 3 3s3-1 3-3" />
    </svg>
  ),
  sleep: (
    <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="currentColor">
      <path d="M21 12.79A9 9 0 1111.21 3a7 7 0 009.79 9.79z" />
    </svg>
  ),
  exercise: (
    <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M6 8h2v8H6zm10 0h2v8h-2zM4 10h2m12 0h2M8 12h8" />
    </svg>
  ),
  journal: (
    <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="currentColor">
      <rect x="4" y="3" width="13" height="18" rx="2" />
      <rect x="17" y="5" width="3" height="14" rx="1" />
      <line x1="8" y1="8" x2="13" y2="8" stroke="#12100e" strokeWidth="1.5" />
      <line x1="8" y1="12" x2="13" y2="12" stroke="#12100e" strokeWidth="1.5" />
    </svg>
  ),
  'no-sugar': (
    <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="currentColor">
      <circle cx="12" cy="14" r="6" />
      <line x1="4" y1="4" x2="20" y2="20" stroke="#12100e" strokeWidth="2" />
    </svg>
  ),
  stretch: (
    <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="4" r="2" fill="currentColor" stroke="none" />
      <path d="M5 20l7-10 7 10M5 10l7 4 7-4" />
    </svg>
  ),
  read: (
    <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="currentColor">
      <path d="M12 20c-4-4-8-4-10-3V6c2-1 6-1 10 3 4-4 8-4 10-3v11c-2-1-6-1-10 3z" />
    </svg>
  ),
  walk: (
    <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="currentColor">
      <circle cx="12" cy="4" r="2" />
      <path d="M9 8l-3 8h3l1-3 2 2v7h2v-8l-2-2 1-4" />
      <path d="M15 8l2 3-3 2" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  focus: (
    <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="10" />
    </svg>
  ),
};

// ---------------------------------------------------------------------------
// Ghost SVG
// ---------------------------------------------------------------------------

function GhostSVG({ dimmed, level }: { dimmed: boolean; level: number }) {
  const size = 20 + level * 6; // grows with level: 20, 26, 32, 38
  return (
    <svg
      viewBox="0 0 40 50"
      width={size}
      height={size}
      aria-hidden="true"
      style={{ opacity: dimmed ? 0.3 : 1, transition: 'opacity 0.4s' }}
    >
      {/* body */}
      <path
        d="M5 25 Q5 5 20 5 Q35 5 35 25 L35 45 Q30 40 25 45 Q20 50 15 45 Q10 40 5 45 Z"
        fill="var(--ghost-white)"
      />
      {/* eyes */}
      <ellipse cx="14" cy="24" rx="3" ry="4" fill="var(--near-black)" />
      <ellipse cx="26" cy="24" rx="3" ry="4" fill="var(--near-black)" />
      {/* cheek blush */}
      <ellipse cx="11" cy="30" rx="3" ry="2" fill="var(--candle-orange)" opacity="0.4" />
      <ellipse cx="29" cy="30" rx="3" ry="2" fill="var(--candle-orange)" opacity="0.4" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Plant decorations by garden stage
// ---------------------------------------------------------------------------

function Plants({ stage }: { stage: ReturnType<typeof gardenStage> }) {
  if (stage === 'wilted') {
    return (
      <div className="tomb-plants tomb-plants--wilted" aria-hidden="true">
        {/* Drooping stems */}
        <svg viewBox="0 0 60 30" width="60" height="30">
          <path d="M10 30 Q10 15 5 10" stroke="#4a5a40" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M30 30 Q30 12 25 8" stroke="#4a5a40" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M50 30 Q50 15 55 10" stroke="#4a5a40" strokeWidth="2" fill="none" strokeLinecap="round" />
          {/* Drooped leaves */}
          <ellipse cx="4" cy="10" rx="5" ry="3" fill="#3a4a30" transform="rotate(-30 4 10)" />
          <ellipse cx="24" cy="8" rx="5" ry="3" fill="#3a4a30" transform="rotate(15 24 8)" />
          <ellipse cx="56" cy="10" rx="5" ry="3" fill="#3a4a30" transform="rotate(30 56 10)" />
        </svg>
      </div>
    );
  }
  if (stage === 'sprout') {
    return (
      <div className="tomb-plants tomb-plants--sprout" aria-hidden="true">
        <svg viewBox="0 0 60 30" width="60" height="30">
          <line x1="10" y1="30" x2="10" y2="14" stroke="#2d6a3f" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="10" cy="12" rx="6" ry="4" fill="#2d6a3f" transform="rotate(-10 10 12)" />
          <line x1="30" y1="30" x2="30" y2="10" stroke="#2d6a3f" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="30" cy="8" rx="7" ry="4" fill="#34a85a" />
          <line x1="50" y1="30" x2="50" y2="16" stroke="#2d6a3f" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="50" cy="14" rx="6" ry="4" fill="#2d6a3f" transform="rotate(10 50 14)" />
        </svg>
      </div>
    );
  }
  if (stage === 'blooming') {
    return (
      <div className="tomb-plants tomb-plants--blooming" aria-hidden="true">
        <svg viewBox="0 0 70 36" width="70" height="36">
          {/* stems */}
          <line x1="10" y1="36" x2="10" y2="20" stroke="#2d6a3f" strokeWidth="2" strokeLinecap="round" />
          <line x1="35" y1="36" x2="35" y2="12" stroke="#2d6a3f" strokeWidth="2" strokeLinecap="round" />
          <line x1="60" y1="36" x2="60" y2="20" stroke="#2d6a3f" strokeWidth="2" strokeLinecap="round" />
          {/* flowers */}
          <circle cx="10" cy="18" r="6" fill="#c0392b" opacity="0.85" />
          <circle cx="10" cy="18" r="3" fill="#ede6d6" />
          <circle cx="35" cy="10" r="8" fill="#e67e22" opacity="0.9" />
          <circle cx="35" cy="10" r="3.5" fill="#ede6d6" />
          <circle cx="60" cy="18" r="6" fill="#c0392b" opacity="0.85" />
          <circle cx="60" cy="18" r="3" fill="#ede6d6" />
          {/* leaves */}
          <ellipse cx="20" cy="28" rx="8" ry="3" fill="#1e3326" transform="rotate(-20 20 28)" />
          <ellipse cx="50" cy="28" rx="8" ry="3" fill="#1e3326" transform="rotate(20 50 28)" />
        </svg>
      </div>
    );
  }
  // full
  return (
    <div className="tomb-plants tomb-plants--full" aria-hidden="true">
      <svg viewBox="0 0 80 42" width="80" height="42">
        {/* rich foliage */}
        <line x1="8" y1="42" x2="8" y2="22" stroke="#2d6a3f" strokeWidth="2" strokeLinecap="round" />
        <line x1="25" y1="42" x2="25" y2="14" stroke="#2d6a3f" strokeWidth="2" strokeLinecap="round" />
        <line x1="40" y1="42" x2="40" y2="10" stroke="#2d6a3f" strokeWidth="2" strokeLinecap="round" />
        <line x1="55" y1="42" x2="55" y2="14" stroke="#2d6a3f" strokeWidth="2" strokeLinecap="round" />
        <line x1="72" y1="42" x2="72" y2="22" stroke="#2d6a3f" strokeWidth="2" strokeLinecap="round" />
        {/* blooms */}
        <circle cx="8" cy="20" r="6" fill="#c0392b" />
        <circle cx="8" cy="20" r="2.5" fill="#ede6d6" />
        <circle cx="25" cy="12" r="8" fill="#e67e22" />
        <circle cx="25" cy="12" r="3" fill="#ede6d6" />
        <circle cx="40" cy="8" r="9" fill="#c0392b" />
        <circle cx="40" cy="8" r="3.5" fill="#ede6d6" />
        <circle cx="55" cy="12" r="8" fill="#e67e22" />
        <circle cx="55" cy="12" r="3" fill="#ede6d6" />
        <circle cx="72" cy="20" r="6" fill="#c0392b" />
        <circle cx="72" cy="20" r="2.5" fill="#ede6d6" />
        {/* ground cover */}
        <ellipse cx="40" cy="40" rx="38" ry="6" fill="#1e3326" />
      </svg>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Fireflies (shown at 'full' stage)
// ---------------------------------------------------------------------------

function Fireflies() {
  return (
    <div className="tomb-fireflies" aria-hidden="true">
      <span className="firefly firefly--1" />
      <span className="firefly firefly--2" />
      <span className="firefly firefly--3" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tombstone shape
// ---------------------------------------------------------------------------

function TombstoneShape({ color, icon, name }: { color: string; icon: string; name: string }) {
  return (
    <div className="tomb-stone" style={{ backgroundColor: color }} aria-hidden="true">
      {/* arched top via border-radius is handled in CSS */}
      <div className="tomb-stone-icon">{ICON_SVG[icon] ?? ICON_SVG['focus']}</div>
      <div className="tomb-stone-name">{name}</div>
      {/* carved line decoration */}
      <div className="tomb-stone-line" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

type TombstoneProps = {
  habit: Habit;
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function Tombstone({ habit }: TombstoneProps) {
  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, '0');
  const d = String(today.getDate()).padStart(2, '0');
  const todayStr = `${y}-${m}-${d}`;

  const streak = currentStreak(habit, todayStr);
  const level = ghostLevel(habit, todayStr);
  const stage = gardenStage(habit, todayStr);
  const dimmed = stage === 'wilted';
  const checkedToday = habit.checkIns.includes(todayStr);

  // Ghost float height: 0 = just above stone, level 3 = floating high
  const ghostOffset = -(level * 18 + 10); // px above the top of the stone

  return (
    <article
      className={`tomb-card tomb-card--${stage}${checkedToday ? ' tomb-card--done' : ''}`}
      aria-label={`${habit.name}, streak ${streak} day${streak === 1 ? '' : 's'}, ${stage}`}
    >
      {/* Ghost floats above the stone */}
      <div
        className={`tomb-ghost tomb-ghost--level${level}${dimmed ? ' tomb-ghost--dimmed' : ''}`}
        style={{ bottom: `calc(100% - 2.5rem + ${ghostOffset}px)` }}
        aria-hidden="true"
      >
        <GhostSVG dimmed={dimmed} level={level} />
      </div>

      {/* Tombstone body */}
      <TombstoneShape color={habit.color} icon={habit.icon} name={habit.name} />

      {/* Plants at the base */}
      <Plants stage={stage} />

      {/* Fireflies for full garden */}
      {stage === 'full' && <Fireflies />}

      {/* Streak count below */}
      <div className="tomb-streak">
        <span className="tomb-streak-num">{streak}</span>
        <span className="tomb-streak-label">{streak === 1 ? 'day' : 'days'}</span>
      </div>
    </article>
  );
}
