'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { Icon } from '@/components/commons/Icon';
import { getApiErrorMessage } from '@/libs/apis';
import { apiClient } from '@/libs/apis/client';
import { useInvalidatePrayers } from '@/libs/queries/prayers';
import styles from './PrayerDetail.module.css';

export function PrayerOwnerSheet({ mode, postId, title, onClose, onSaved }: {
  mode: 'menu' | 'record' | null; postId: string; title: string; onClose: () => void; onSaved: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [type, setType] = useState<'ANSWER' | 'NOTE'>('ANSWER');
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const invalidate = useInvalidatePrayers();
  const mutation = useMutation({ mutationFn: () => apiClient.post(`/api/prayers/${encodeURIComponent(postId)}/updates`, { type, content: text }), onSuccess: invalidate });
  useEffect(() => {
    const dialog = ref.current;
    if (mode && !dialog?.open) dialog?.showModal();
    else if (!mode && dialog?.open) dialog.close();
  }, [mode]);
  const close = () => { if (!mutation.isPending) { setText(''); setError(''); onClose(); } };
  return <dialog ref={ref} className={`${styles.sheet} ${mode === 'record' ? styles.recordEditor : ''}`} aria-label={mode === 'menu' ? '내 기도제목 메뉴' : '응답 기록'} onCancel={event => { event.preventDefault(); close(); }}>
    {mode === 'menu' ? <><div className={styles.sheetHeader}><h2>내 기도제목</h2><button aria-label="닫기" onClick={close}><Icon name="close" /></button></div><button className={styles.menuRow} onClick={() => { close(); router.push(`/prayer-create?id=${encodeURIComponent(postId)}`); }}>수정하기</button></> : <form onSubmit={async event => {
      event.preventDefault(); if (!text.trim() || mutation.isPending) return;
      try { await mutation.mutateAsync(); setText(''); setError(''); onSaved(); } catch (e) { setError(getApiErrorMessage(e)); }
    }}>
      <header className={styles.recordHeader}><button type="button" aria-label="닫기" onClick={close} disabled={mutation.isPending}><Icon name="close" /></button><button className={styles.recordButton} disabled={!text.trim() || mutation.isPending}>기록하기</button></header>
      <p className={styles.sender}>{title}</p>
      <div className={styles.recordSegments}>{(['ANSWER', 'NOTE'] as const).map(value => <button type="button" key={value} aria-pressed={type === value} onClick={() => setType(value)}>{value === 'ANSWER' ? '응답됐어요' : '근황 나누기'}</button>)}</div>
      <label className={styles.recordLabel} htmlFor="prayer-update">{type === 'ANSWER' ? '어떻게 응답되었나요' : '요즘 어떻게 지내고 있나요'}</label>
      <textarea id="prayer-update" maxLength={500} value={text} onChange={event => setText(event.target.value)} placeholder={type === 'ANSWER' ? '응답된 이야기를 나눠주세요' : '기도해 준 분들께 근황을 전해보세요'} disabled={mutation.isPending} />
      {error && <p className={styles.error} role="alert">{error}</p>}
    </form>}
  </dialog>;
}
