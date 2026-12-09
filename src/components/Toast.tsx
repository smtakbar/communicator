interface ToastProps {
  message: string | null;
  onDismiss: () => void;
}

export function Toast({ message, onDismiss }: ToastProps) {
  if (!message) return null;
  return (
    <div class="toast" role="status" aria-live="polite">
      <span>{message}</span>
      <button type="button" class="btn btn--ghost btn--sm" style="color:inherit;" onClick={onDismiss}>
        OK
      </button>
    </div>
  );
}
