import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { getImplementedModes } from '../registry/features';

interface HomeScreenProps {
  onStartPractice: (modeId?: string) => void;
}

export function HomeScreen({ onStartPractice }: HomeScreenProps) {
  const modes = getImplementedModes();

  return (
    <div style="display:flex;flex-direction:column;gap:16px;">
      <Card>
        <div style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="pill pill--accent">Ready to speak</span>
            <span style="font-size:0.75rem;color:var(--ink-muted);">Free • No audio stored</span>
          </div>
          <h1 style="font-size:1.375rem;line-height:1.25;">Practise your next interview out loud</h1>
          <Button
            variant="primary"
            fullWidth
            data-tour="start-practice"
            onClick={() => onStartPractice()}
          >
            Start practice
          </Button>
        </div>
      </Card>

      <div class="stats-strip" aria-label="Your summary">
        <div class="stat-tile">
          <span class="stat-tile__label">Last score</span>
          <span class="stat-tile__value">—</span>
        </div>
        <div class="stat-tile">
          <span class="stat-tile__label">Streak</span>
          <span class="stat-tile__value">0 d</span>
        </div>
        <div class="stat-tile">
          <span class="stat-tile__label">Daily topic</span>
          <span class="stat-tile__value">Soon</span>
        </div>
      </div>

      <section aria-labelledby="modes-heading" style="display:flex;flex-direction:column;gap:10px;">
        <h2 id="modes-heading" style="font-size:1rem;font-weight:700;">
          Practice modes
        </h2>
        {modes.length === 0 ? (
          <EmptyState
            icon="🎙️"
            title="Practice modes coming right up"
            description="Voice HR Interview and Random-Topic Speaking unlock in the next build step."
          />
        ) : (
          <div class="mode-list">
            {modes.map((m) => (
              <button
                key={m.id}
                type="button"
                class="card card--interactive mode-card"
                data-tour={`mode-${m.modeId}`}
                onClick={() => onStartPractice(m.modeId)}
              >
                <div class="mode-card__icon" aria-hidden="true">
                  {m.icon || '🎯'}
                </div>
                <div class="mode-card__body">
                  <div class="mode-card__title">{m.label}</div>
                  {m.shortOutcome && <div class="mode-card__outcome">{m.shortOutcome}</div>}
                  {m.timeEstimate && <div class="mode-card__meta">{m.timeEstimate}</div>}
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
