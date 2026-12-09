import { Button } from '../components/Button';
import { Card } from '../components/Card';

interface PracticeScreenProps {
  onBackHome: () => void;
}

export function PracticeScreen({ onBackHome }: PracticeScreenProps) {
  return (
    <div style="display:flex;flex-direction:column;gap:16px;">
      <Card>
        <div style="display:flex;flex-direction:column;gap:12px;">
          <span class="pill pill--accent">Practice room</span>
          <h1 style="font-size:1.25rem;">Voice engine loading in Phase 2</h1>
          <p style="font-size:0.875rem;color:var(--ink-secondary);">
            The distraction-free voice interview room, auto-silence detector, and live audio meter are next.
          </p>
          <Button variant="secondary" onClick={onBackHome}>
            Back to Home
          </Button>
        </div>
      </Card>
    </div>
  );
}
