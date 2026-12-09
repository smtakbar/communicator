import { EmptyState } from '../components/EmptyState';

export function ProgressScreen() {
  return (
    <div style="display:flex;flex-direction:column;gap:16px;">
      <h1 style="font-size:1.25rem;">Your progress</h1>
      <EmptyState
        icon="📈"
        title="No practice sessions yet"
        description="Complete your first spoken session to see your score trend, pace, and filler progress here."
      />
    </div>
  );
}
