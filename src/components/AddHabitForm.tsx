// AddHabitForm.tsx — add a new habit (name, icon, colour)

import { useState } from 'react';
import { ICON_KEYS, TOMBSTONE_COLORS, type IconKey, type TombstoneColor } from '../lib/habits';

type AddHabitFormProps = {
  habitCount: number;
  onAdd: (fields: { name: string; icon: IconKey; color: TombstoneColor }) => void;
};

const MAX_HABITS = 8;
const MAX_NAME = 40;

// Human-readable icon labels
const ICON_LABELS: Record<IconKey, string> = {
  water: '💧 Water',
  book: '📚 Book',
  run: '🏃 Run',
  meditate: '🧘 Meditate',
  sleep: '🌙 Sleep',
  exercise: '💪 Exercise',
  journal: '📓 Journal',
  'no-sugar': '🚫🍬 No Sugar',
  stretch: '🤸 Stretch',
  read: '📖 Read',
  walk: '🚶 Walk',
  focus: '🎯 Focus',
};

// Colour labels for accessibility
const COLOR_LABELS: Record<TombstoneColor, string> = {
  '#2b2140': 'Faded purple',
  '#1e3326': 'Moss green',
  '#3b1a1a': 'Dark crimson',
  '#1a2e3b': 'Midnight blue',
  '#2e2a1a': 'Earthy brown',
  '#1a1a2e': 'Deep indigo',
};

export default function AddHabitForm({ habitCount, onAdd }: AddHabitFormProps) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState<IconKey>('water');
  const [color, setColor] = useState<TombstoneColor>('#2b2140');
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState(false);

  const isFull = habitCount >= MAX_HABITS;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (isFull) {
      setError('The graveyard is full — 8 tombstones is plenty.');
      return;
    }

    const trimmed = name.trim();
    if (trimmed.length === 0) {
      setError('This ghost needs a name first…');
      return;
    }
    if (trimmed.length > MAX_NAME) {
      setError(`Names can be at most ${MAX_NAME} characters. Yours has ${trimmed.length}.`);
      return;
    }

    onAdd({ name: trimmed, icon, color });
    setName('');
    setIcon('water');
    setColor('#2b2140');
    setError('');
    setExpanded(false);
  }

  if (isFull) {
    return (
      <aside className="add-habit-form add-habit-form--full" role="complementary" aria-label="Add habit">
        <p className="add-habit-full-msg">
          🪦 The graveyard is full — 8 tombstones is plenty.
        </p>
      </aside>
    );
  }

  return (
    <section className="add-habit-form" aria-label="Add a new habit">
      {!expanded ? (
        <button
          id="add-habit-btn"
          type="button"
          className="add-habit-open-btn"
          onClick={() => setExpanded(true)}
          aria-expanded={false}
        >
          + Plant a new habit
        </button>
      ) : (
        <form
          className="add-habit-fields"
          onSubmit={handleSubmit}
          noValidate
          aria-label="New habit form"
        >
          <h2 className="add-habit-heading">Plant a new habit</h2>

          {/* Name */}
          <div className="add-habit-field">
            <label htmlFor="habit-name" className="add-habit-label">
              Habit name
            </label>
            <input
              id="habit-name"
              type="text"
              className="add-habit-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={MAX_NAME + 1}
              placeholder="e.g. Drink 8 glasses of water"
              autoFocus
              aria-describedby={error ? 'habit-name-error' : undefined}
              aria-invalid={!!error}
            />
            <span className="add-habit-charcount" aria-live="polite">
              {name.trim().length}/{MAX_NAME}
            </span>
          </div>

          {error && (
            <p id="habit-name-error" className="add-habit-error" role="alert" aria-live="assertive">
              {error}
            </p>
          )}

          {/* Icon picker */}
          <fieldset className="add-habit-field">
            <legend className="add-habit-label">Icon</legend>
            <div className="add-habit-icon-grid" role="radiogroup" aria-label="Choose icon">
              {ICON_KEYS.map((key) => (
                <label
                  key={key}
                  className={`add-habit-icon-opt${icon === key ? ' add-habit-icon-opt--selected' : ''}`}
                  title={ICON_LABELS[key]}
                >
                  <input
                    type="radio"
                    name="habit-icon"
                    value={key}
                    checked={icon === key}
                    onChange={() => setIcon(key)}
                    className="sr-only"
                    aria-label={ICON_LABELS[key]}
                  />
                  <span aria-hidden="true">{ICON_LABELS[key].split(' ').slice(0, 1).join('')}</span>
                  <span className="add-habit-icon-label">{ICON_LABELS[key].split(' ').slice(1).join(' ')}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {/* Colour picker */}
          <fieldset className="add-habit-field">
            <legend className="add-habit-label">Tombstone colour</legend>
            <div className="add-habit-color-grid">
              {TOMBSTONE_COLORS.map((c) => (
                <label
                  key={c}
                  className={`add-habit-color-opt${color === c ? ' add-habit-color-opt--selected' : ''}`}
                  title={COLOR_LABELS[c]}
                >
                  <input
                    type="radio"
                    name="habit-color"
                    value={c}
                    checked={color === c}
                    onChange={() => setColor(c as TombstoneColor)}
                    className="sr-only"
                    aria-label={COLOR_LABELS[c]}
                  />
                  <span
                    className="add-habit-color-swatch"
                    style={{ backgroundColor: c }}
                    aria-hidden="true"
                  />
                </label>
              ))}
            </div>
          </fieldset>

          <div className="add-habit-actions">
            <button type="submit" className="add-habit-submit-btn">
              🌱 Plant it
            </button>
            <button
              type="button"
              className="add-habit-cancel-btn"
              onClick={() => {
                setExpanded(false);
                setError('');
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
