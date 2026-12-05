'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ConfirmationDialog } from '@/components/commons/ConfirmationDialog';
import { PrayerCreateFields, PrayerCreateHeader, PrayerCreateResult } from '@/components/features/prayer-create';
import { defaultPrayerValues, expandsPrayerAudience, prayerCreateSchema, readSavedPrayers, savePrayer } from '@/libs/utils/prayer-create';
import { demoPrayerPosts } from '@/libs/mocks/prayerPosts';
import type { PrayerCreateValues, SavedPrayer } from '@/types/prayerCreate';
import styles from './PrayerCreatePage.module.css';

interface Props { prayerId?: string }
export function PrayerCreatePage({ prayerId }: Props) {
  const router = useRouter();
  const form = useForm<PrayerCreateValues>({ defaultValues: defaultPrayerValues, resolver: zodResolver(prayerCreateSchema), mode: 'onChange' });
  const { reset, formState: { isDirty, isValid, isSubmitting } } = form;
  const [existing, setExisting] = useState<SavedPrayer>();
  const [saved, setSaved] = useState<SavedPrayer>();
  const [ready, setReady] = useState(!prayerId);
  const [error, setError] = useState('');
  const [loadFailed, setLoadFailed] = useState(false);
  const [confirm, setConfirm] = useState<'discard' | 'expand' | null>(null);
  const [pending, setPending] = useState<PrayerCreateValues>();

  useEffect(() => {
    if (!prayerId) return;
    const timer = window.setTimeout(() => {
      try {
        let prayer = readSavedPrayers().find(item => item.id === prayerId);
        const demo = demoPrayerPosts.find(item => item.id === prayerId && item.isMine);
        if (!prayer && demo) {
          prayer = { id: demo.id, createdAt: `${demo.createdAt}T00:00:00+09:00`, updatedAt: `${demo.createdAt}T00:00:00+09:00`, values: { title: demo.title, body: demo.body, categories: demo.categories, otherCategory: '', term: demo.term === '중기' ? 'medium' : demo.term === '장기' ? 'long' : 'short', visibility: 'cell', group: demo.group } };
        }
        if (!prayer) { setLoadFailed(true); setError('수정할 기도제목을 찾을 수 없어요.'); }
        else { setExisting(prayer); reset(prayer.values); }
      } catch { setLoadFailed(true); setError('저장한 기도제목을 불러오지 못했어요.'); }
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [prayerId, reset]);

  useEffect(() => {
    if (!isDirty || saved) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isDirty, saved]);

  const close = () => {
    if (isDirty && !saved) setConfirm('discard');
    else router.push('/prayer-posts');
  };
  const persist = (values: PrayerCreateValues) => {
    try {
      const prayer = savePrayer(values, existing);
      setSaved(prayer);
      reset(prayer.values);
      setError('');
    } catch { setError('저장하지 못했어요. 브라우저 저장 공간을 확인하고 다시 시도해주세요.'); }
  };
  const submit = (values: PrayerCreateValues) => {
    if (existing && expandsPrayerAudience(existing.values, values)) {
      setPending(values);
      setConfirm('expand');
    } else persist(values);
  };

  return (
    <div className={styles.page}>
      <PrayerCreateHeader editing={Boolean(existing || prayerId)} onClose={close} />
      {!ready ? <p className={styles.message}>기도제목을 불러오고 있어요.</p> : saved ? <PrayerCreateResult prayer={saved} editing={Boolean(existing)} onEdit={() => { setExisting(saved); setSaved(undefined); }} /> : loadFailed ? <div className={styles.message}><p role="alert">{error}</p><button onClick={() => router.push('/prayer-posts')}>목록으로 돌아가기</button></div> : <FormProvider {...form}>
        <form className={styles.form} onSubmit={form.handleSubmit(submit)} noValidate>
          <PrayerCreateFields createdAt={existing?.createdAt} />
          <p className={styles.demo}>예시 화면 · 입력한 내용은 이 브라우저에만 저장됩니다.</p>
          {error && <p className={styles.error} role="alert">{error}</p>}
          <footer className={styles.footer}><button className={styles.submit} type="submit" disabled={!isValid || isSubmitting}>{existing ? '수정 완료' : '올리기'}</button></footer>
        </form>
      </FormProvider>}
      <ConfirmationDialog opened={confirm !== null} title={confirm === 'discard' ? '작성을 그만둘까요?' : '공개 범위를 변경할까요?'} description={confirm === 'discard' ? '지금 나가면 작성 중인 내용이 사라져요.' : '이전에 볼 수 없었던 사람도 이 기도제목을 볼 수 있게 돼요.'} confirmLabel={confirm === 'discard' ? '나가기' : '변경하고 저장'} cancelLabel={confirm === 'discard' ? '계속 쓰기' : '다시 확인하기'} onCancel={() => { setConfirm(null); setPending(undefined); }} onConfirm={() => {
        const action = confirm;
        setConfirm(null);
        if (action === 'discard') router.push('/prayer-posts');
        else if (pending) { persist(pending); setPending(undefined); }
      }} />
    </div>
  );
}
