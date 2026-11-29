// App.tsx — shell: header, tabs, state, footer

import { useState, useEffect } from 'react';
import type { Habit, IconKey, TombstoneColor } from './lib/habits';
import { addHabit, toggleCheckIn } from './lib/habits';
import { loadStorage, saveStorage, exportJson, clearAll } from './lib/storage';
import type { BadFormatState } from './lib/storage';
import Garden from './components/Garden';
import TodayList from './components/TodayList';
import StatsView from './components/StatsView';
import AddHabitForm from './components/AddHabitForm';
import GhostGuide, { guideAlreadySeen } from './components/GhostGuide';

type Tab = 'garden' | 'today' | 'stats';

export default function App() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [tab, setTab] = useState<Tab>('garden');
  const [badFormat, setBadFormat] = useState<BadFormatState | null>(null);
  const [showGuide, setShowGuide] = useState(false);
  const [guideStep, setGuideStep] = useState<'add' | 'checkin'>('add');

  // Load from storage on mount
  useEffect(() => {
    const result = loadStorage();
    if (result.kind === 'ok') {
      setHabits(result.habits);
    } else if (result.kind === 'bad-format') {
      setBadFormat(result);
    }
    // 'empty' — just leave habits as []

    // Show guide only if not seen before and no habits
    if (!guideAlreadySeen()) {
      setShowGuide(true);
    }
  }, []);

  // Advance guide from 'add' to 'checkin' when first habit is added
  useEffect(() => {
    if (showGuide && habits.length > 0 && guideStep === 'add') {
      setGuideStep('checkin');
    }
  }, [habits.length, showGuide, guideStep]);

  function persist(next: Habit[]) {
    setHabits(next);
    saveStorage(next);
  }

  function handleAdd(fields: { name: string; icon: IconKey; color: TombstoneColor }) {
    persist(addHabit(habits, fields));
  }

  function handleToggle(habitId: string) {
    persist(toggleCheckIn(habits, habitId));
  }

  function handleExport() {
    exportJson(habits);
  }

  function handleClearAll() {
    if (window.confirm('💀 This will delete ALL your habits and check-ins. No undoing this. Really clear everything?')) {
      clearAll();
      setHabits([]);
      setBadFormat(null);
    }
  }

  function handleReset() {
    if (window.confirm('🗑️ Reset stored data? This cannot be undone.')) {
      clearAll();
      setBadFormat(null);
      setHabits([]);
    }
  }

  const activeCount = habits.filter((h) => !h.archived).length;

  return (
    <div className="app">
      {/* ------------------------------------------------------------------ */}
      {/* Header */}
      {/* ------------------------------------------------------------------ */}
      <header className="app-header">
        <div className="app-header-inner">
          <h1 className="app-title">
            <span className="app-title-ghost" aria-hidden="true">👻</span>
            Graveyard Habits
          </h1>
          <p className="app-subtitle">
            Build daily habits — your ghosts rise with every streak.
          </p>
        </div>
      </header>

      {/* ------------------------------------------------------------------ */}
      {/* Bad-format data warning — shown when stored data is unreadable */}
      {/* ------------------------------------------------------------------ */}
      {badFormat && (
        <div className="app-bad-format" role="alert" aria-live="assertive">
          <p>
            ⚠️ Your saved data looks a bit ghastly — we couldn't read it. Your
            habits are safe in storage; we just can't parse them right now.
          </p>
          <button
            type="button"
            className="app-bad-format-reset"
            onClick={handleReset}
          >
            Reset all data
          </button>
          <button
            type="button"
            className="app-bad-format-dismiss"
            onClick={() => setBadFormat(null)}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* Add-habit form (above tabs, always visible) */}
      {/* ------------------------------------------------------------------ */}
      <div className="app-add-habit">
        <AddHabitForm habitCount={activeCount} onAdd={handleAdd} />
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Ghost guide (first run) */}
      {/* ------------------------------------------------------------------ */}
      {showGuide && (
        <GhostGuide
          step={guideStep}
          onDismiss={() => setShowGuide(false)}
        />
      )}

      {/* ------------------------------------------------------------------ */}
      {/* Tab bar */}
      {/* ------------------------------------------------------------------ */}
      <nav className="app-tabs" role="tablist" aria-label="Views">
        {(['garden', 'today', 'stats'] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            className={`app-tab${tab === t ? ' app-tab--active' : ''}`}
            aria-selected={tab === t}
            aria-controls={`panel-${t}`}
            id={`tab-${t}`}
            onClick={() => setTab(t)}
          >
            {t === 'garden' && '🪦 Garden'}
            {t === 'today' && '✓ Today'}
            {t === 'stats' && '📊 Stats'}
          </button>
        ))}
      </nav>

      {/* ------------------------------------------------------------------ */}
      {/* Tab panels */}
      {/* ------------------------------------------------------------------ */}
      <main className="app-main">
        <div
          id="panel-garden"
          role="tabpanel"
          aria-labelledby="tab-garden"
          hidden={tab !== 'garden'}
        >
          <Garden habits={habits} />
        </div>

        <div
          id="panel-today"
          role="tabpanel"
          aria-labelledby="tab-today"
          hidden={tab !== 'today'}
        >
          <TodayList habits={habits} onToggle={handleToggle} />
        </div>

        <div
          id="panel-stats"
          role="tabpanel"
          aria-labelledby="tab-stats"
          hidden={tab !== 'stats'}
        >
          <StatsView habits={habits} />
        </div>
      </main>

      {/* ------------------------------------------------------------------ */}
      {/* Footer */}
      {/* ------------------------------------------------------------------ */}
      <footer className="app-footer">
        <button
          type="button"
          className="app-footer-btn app-footer-btn--export"
          onClick={handleExport}
          aria-label="Export all habit data as JSON file"
        >
          ⬇ Export JSON
        </button>
        <button
          type="button"
          className="app-footer-btn app-footer-btn--clear"
          onClick={handleClearAll}
          aria-label="Clear all habit data permanently"
        >
          🗑 Clear all data
        </button>
      </footer>
    </div>
  );
}
