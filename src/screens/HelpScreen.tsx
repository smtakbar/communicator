import { Card } from '../components/Card';
import { getImplementedFeatures } from '../registry/features';

export function HelpScreen() {
  const features = getImplementedFeatures();

  return (
    <div style="display:flex;flex-direction:column;gap:16px;">
      <h1 style="font-size:1.25rem;">Help &amp; guide</h1>
      <Card>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <h2 style="font-size:1rem;">Available features &amp; controls</h2>
          <ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:8px;font-size:0.875rem;color:var(--ink-secondary);">
            {features.map((f) => (
              <li key={f.id}>
                <strong style="color:var(--ink-primary);">{f.label}:</strong> {f.description}
              </li>
            ))}
          </ul>
        </div>
      </Card>
      <Card>
        <div style="display:flex;flex-direction:column;gap:8px;font-size:0.875rem;color:var(--ink-secondary);">
          <h2 style="font-size:1rem;color:var(--ink-primary);">Privacy &amp; audio FAQ</h2>
          <p>
            <strong>What happens to my audio?</strong> We never store your audio, video, or resume PDF. Audio is sent
            only for evaluation during your session.
          </p>
        </div>
      </Card>
    </div>
  );
}
