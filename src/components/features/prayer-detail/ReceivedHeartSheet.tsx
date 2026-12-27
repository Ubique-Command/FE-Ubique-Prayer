'use client';

import { useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Icon } from '@/components/commons/Icon';
import { receivedHeartSchema } from '@/libs/utils/prayer-detail';
import { useMutation } from '@tanstack/react-query';
import { prayerApi, getApiErrorMessage } from '@/libs/apis';
import { useInvalidatePrayers, usePrayerOptions } from '@/libs/queries/prayers';
import styles from './PrayerDetail.module.css';

interface Props { opened: boolean; postId: string; onClose: () => void; onSent: () => void }
export function ReceivedHeartSheet({ opened, postId, onClose, onSent }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const { register, control, handleSubmit, reset, formState: { isValid, isSubmitting } } = useForm<{ message: string }>({ defaultValues: { message: '' }, resolver: zodResolver(receivedHeartSchema), mode: 'onChange' });
  const options = usePrayerOptions();
  const message = useWatch({ control, name: 'message' });
  const [error, setError] = useState('');
  const invalidate = useInvalidatePrayers();
  const mutation = useMutation({ mutationFn: (message: string) => prayerApi.sendHeart(postId, message), onSuccess: invalidate });
  useEffect(() => {
    const dialog = ref.current;
    if (opened) dialog?.showModal(); else dialog?.close();
  }, [opened]);
  const close = () => { if (mutation.isPending) return; reset(); setError(''); onClose(); };
  return <dialog ref={ref} className={styles.sheet} aria-labelledby="heart-sheet-title" onCancel={event => { event.preventDefault(); close(); }} onClick={event => { if (event.target === event.currentTarget) { const rect = event.currentTarget.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close(); } }}>
<div className={styles.sheetHeader}><h2 id="heart-sheet-title">받은 마음 남기기</h2><span>요청자에게만 보여요</span></div>
    <form onSubmit={handleSubmit(async values => {
      try { await mutation.mutateAsync(values.message); reset(); setError(''); onSent(); }
      catch (error) { setError(getApiErrorMessage(error)); }
    })}>
      <label className={styles.messageLabel} htmlFor="heart-message">받은 마음</label>
      <textarea id="heart-message" placeholder="기도하면서 떠오른 말씀이나 마음을 나눠주세요" rows={5} maxLength={300} disabled={mutation.isPending} {...register('message')} autoFocus />
      <div className={styles.counter}>{message.length}/300</div>
      <p className={styles.sender}>보내는 사람 · <strong>{options.data?.viewer.name ?? '로그인한 사용자'}</strong></p>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <button type="submit" className={styles.primary} disabled={!isValid || isSubmitting || mutation.isPending}>
        <Icon name="send" />
        {mutation.isPending ? '보내는 중…' : '보내기'}
      </button>

    </form>
  </dialog>;
}
