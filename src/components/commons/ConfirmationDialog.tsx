'use client';

import { useEffect, useRef } from 'react';
import styles from './ConfirmationDialog.module.css';

interface Props {
  opened: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  confirmColor?: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmationDialog({ opened, title, description, confirmLabel, confirmColor, cancelLabel, onConfirm, onCancel }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (opened) dialog?.showModal();
    else dialog?.close();
  }, [opened]);

  return (
    <dialog ref={ref} className={styles.dialog} aria-labelledby="confirmation-title" aria-describedby="confirmation-description" onCancel={event => { event.preventDefault(); onCancel(); }}>
      <h2 id="confirmation-title">{title}</h2>
      <p id="confirmation-description">{description}</p>
      <div className={styles.actions}>
        <button type="button" onClick={onCancel} autoFocus>{cancelLabel}</button>
        <button type="button" style={confirmColor ? { backgroundColor: confirmColor } : undefined} onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </dialog>
  );
}
