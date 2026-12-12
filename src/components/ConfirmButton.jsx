import { useEffect, useRef, useState } from 'react';

/**
 * Two-step destructive button: first click asks "Are you sure?", second confirms.
 * Escape or Cancel backs out and returns focus to the original button.
 */
export default function ConfirmButton({ label, prompt = 'Are you sure?', confirmLabel = 'Yes, delete', onConfirm, className = 'danger' }) {
  const [armed, setArmed] = useState(false);
  const confirmRef = useRef(null);
  const triggerRef = useRef(null);
  const wasArmed = useRef(false);

  useEffect(() => {
    if (armed) confirmRef.current?.focus();
    else if (wasArmed.current) triggerRef.current?.focus();
    wasArmed.current = armed;
  }, [armed]);

  if (!armed) {
    return (
      <button type="button" ref={triggerRef} className={className} onClick={() => setArmed(true)}>
        {label}
      </button>
    );
  }
  return (
    <span className="confirm" role="group" aria-label={prompt} onKeyDown={(e) => e.key === 'Escape' && setArmed(false)}>
      <span>{prompt}</span>
      <button
        type="button"
        ref={confirmRef}
        className="danger"
        onClick={() => {
          setArmed(false);
          onConfirm();
        }}
      >
        {confirmLabel}
      </button>
      <button type="button" onClick={() => setArmed(false)}>
        Cancel
      </button>
    </span>
  );
}
