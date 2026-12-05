'use client';

import { useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { receivedHeartSchema, saveReceivedHeart } from '@/libs/utils/prayer-detail';
import styles from './PrayerDetail.module.css';

interface Props { opened: boolean; postId: string; group: string; onClose: () => void; onSent: () => void }
export function ReceivedHeartSheet({ opened, postId, group, onClose, onSent }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const { register, control, handleSubmit, reset, formState: { isValid, isSubmitting } } = useForm<{ message: string }>({ defaultValues: { message: '' }, resolver: zodResolver(receivedHeartSchema), mode: 'onChange' });
  const message = useWatch({ control, name: 'message' });
  const [error, setError] = useState('');
  useEffect(() => {
    const dialog = ref.current;
    if (opened) dialog?.showModal(); else dialog?.close();
  }, [opened]);
  const close = () => { reset(); setError(''); onClose(); };
  return <dialog ref={ref} className={styles.sheet} aria-labelledby="heart-sheet-title" onCancel={event => { event.preventDefault(); close(); }} onClick={event => { if (event.target === event.currentTarget) { const rect = event.currentTarget.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close(); } }}>
    <div className={styles.sheetHeader}><h2 id="heart-sheet-title">받은 마음 남기기</h2><button type="button" aria-label="닫기" onClick={close}>×</button></div>
    <p className={styles.sender}>고정훈 · {group}</p>
    <p className={styles.hint}>기도하며 받은 마음을 나눠주세요. 작성자에게만 전달돼요.</p>
    <form onSubmit={handleSubmit(values => {
      try { saveReceivedHeart(postId, values.message, group); reset(); setError(''); onSent(); }
      catch { setError('저장하지 못했어요. 잠시 후 다시 시도해주세요.'); }
    })}>
      <label className={styles.messageLabel} htmlFor="heart-message">받은 마음</label>
      <textarea id="heart-message" placeholder="기도하며 떠오른 마음을 적어주세요" rows={5} maxLength={300} {...register('message')} autoFocus />
      <div className={styles.counter}>{message.length}/300</div>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <button type="submit" className={styles.primary} disabled={!isValid || isSubmitting}>보내기</button>
      <p className={styles.hint}>예시 화면 · 이 브라우저에만 저장됩니다.</p>
    </form>
  </dialog>;
}
