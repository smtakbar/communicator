import { ComponentChildren } from 'preact';

interface EmptyStateProps {
  icon?: string;
  title: string;
  description: string;
  action?: ComponentChildren;
}

export function EmptyState({ icon = '🎙️', title, description, action }: EmptyStateProps) {
  return (
    <div class="card empty-state">
      <div style="font-size:2rem;" aria-hidden="true">
        {icon}
      </div>
      <div style="font-weight:700;font-size:1rem;color:var(--ink-primary);">{title}</div>
      <div style="font-size:0.875rem;max-width:300px;">{description}</div>
      {action}
    </div>
  );
}
