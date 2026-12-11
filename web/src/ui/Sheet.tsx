import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

export function Sheet({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  if (!open) return null;
  // Portal: inside <main> the sheet would sit under the tab bar's stacking context.
  return createPortal(
    <div className="shade on" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="grab" />
        <h3>{title}</h3>
        {children}
      </div>
    </div>,
    document.body,
  );
}
