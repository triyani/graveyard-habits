// GhostGuide.tsx — first-run ghost guide bubble

const GUIDE_KEY = 'graveyard-habits:guide-seen';

type GhostGuideProps = {
  /** Which step to show: 'add' points at the add button, 'checkin' at the today tab */
  step: 'add' | 'checkin';
  onDismiss: () => void;
};

export default function GhostGuide({ step, onDismiss }: GhostGuideProps) {
  function handleDismiss() {
    try {
      localStorage.setItem(GUIDE_KEY, '1');
    } catch {
      // storage unavailable — dismiss anyway
    }
    onDismiss();
  }

  const message =
    step === 'add'
      ? 'Hey there! 👆 Tap "Plant a new habit" to summon your first tombstone.'
      : 'Nice one! 👉 Switch to Today to check in and wake your ghost.';

  return (
    <div
      className={`ghost-guide ghost-guide--${step}`}
      role="dialog"
      aria-modal="false"
      aria-label="Welcome guide"
    >
      {/* Cute ghost */}
      <div className="ghost-guide-ghost" aria-hidden="true">
        <svg viewBox="0 0 40 50" width="40" height="50">
          <path
            d="M5 25 Q5 5 20 5 Q35 5 35 25 L35 45 Q30 40 25 45 Q20 50 15 45 Q10 40 5 45 Z"
            fill="var(--ghost-white)"
          />
          <ellipse cx="14" cy="24" rx="3" ry="4" fill="var(--near-black)" />
          <ellipse cx="26" cy="24" rx="3" ry="4" fill="var(--near-black)" />
          <ellipse cx="11" cy="30" rx="2.5" ry="1.5" fill="var(--candle-orange)" opacity="0.4" />
          <ellipse cx="29" cy="30" rx="2.5" ry="1.5" fill="var(--candle-orange)" opacity="0.4" />
        </svg>
      </div>

      {/* Speech bubble */}
      <div className="ghost-guide-bubble">
        <p className="ghost-guide-text">{message}</p>
        <button
          type="button"
          className="ghost-guide-dismiss"
          onClick={handleDismiss}
          aria-label="Dismiss welcome guide"
        >
          Got it, boo!
        </button>
      </div>
    </div>
  );
}

/** Returns true if the guide has already been dismissed. */
export function guideAlreadySeen(): boolean {
  try {
    return localStorage.getItem(GUIDE_KEY) === '1';
  } catch {
    return false;
  }
}
