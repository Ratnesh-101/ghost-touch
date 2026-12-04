import { useEffect, useRef, type JSX, type KeyboardEvent } from 'react';
import { AccessibleButton } from './AccessibleButton';

export interface StatusSheetProps {
  text: string;
  title: string;
  closeLabel: string;
  onClose: () => void;
}

/** Modal bottom sheet displaying the full status card message when visually clipped. */
export function StatusSheet({ text, title, closeLabel, onClose }: StatusSheetProps): JSX.Element {
  const textRef = useRef<HTMLParagraphElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    textRef.current?.focus();
  }, []);

  useEffect(() => {
    const onDocKeyDown = (e: globalThis.KeyboardEvent): void => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCloseRef.current();
      }
    };
    document.addEventListener('keydown', onDocKeyDown);
    return () => {
      document.removeEventListener('keydown', onDocKeyDown);
    };
  }, []);

  const getFocusable = (): HTMLElement[] => {
    const panel = panelRef.current;
    if (!panel) return [];
    const candidates = panel.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    return Array.from(candidates).filter((el) => !el.hasAttribute('disabled'));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>): void => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onCloseRef.current();
      return;
    }
    if (e.key === 'Tab') {
      const focusable = getFocusable();
      if (focusable.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey) {
        if (!active || active === first || !panelRef.current?.contains(active) || active.tabIndex === -1) {
          e.preventDefault();
          last.focus();
        }
      } else if (!active || active === last || !panelRef.current?.contains(active) || active.tabIndex === -1) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  return (
    <div
      className="gt-explore__sheet"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gt-status-sheet-title"
    >
      <div className="gt-explore__sheet-backdrop" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        className="gt-explore__sheet-panel"
        onKeyDown={handleKeyDown}
      >
        <h2 id="gt-status-sheet-title" className="gt-explore__sheet-title">
          {title}
        </h2>
        <p ref={textRef} className="gt-explore__sheet-text" tabIndex={-1}>
          {text}
        </p>
        <AccessibleButton
          type="button"
          className="gt-control gt-explore__sheet-close"
          onClick={onClose}
        >
          {closeLabel}
        </AccessibleButton>
      </div>
    </div>
  );
}
