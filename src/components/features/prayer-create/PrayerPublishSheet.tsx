'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import styles from './PrayerCreate.module.css';

export function PrayerPublishSheet({ opened, editing, pending, onClose, children }: {
  opened: boolean; editing: boolean; pending: boolean; onClose: () => void; children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (opened && !dialog?.open) dialog?.showModal();
    else if (!opened && dialog?.open) dialog.close();
  }, [opened]);
  return <dialog ref={ref} className={styles.publishSheet} aria-labelledby="publish-title"
    onClick={event => {
      if (pending || event.target !== event.currentTarget) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
    }}
    onCancel={event => { event.preventDefault(); if (!pending) onClose(); }}>
    <header className={styles.publishHeader}>
      <h2 id="publish-title">{editing ? '수정 설정' : '올리기 설정'}</h2><span>언제든 바꿀 수 있어요</span>
    </header>
    {children}
  </dialog>;
}
