'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { ConfirmationDialog } from '@/components/commons/ConfirmationDialog';
import { ApiFeedback } from '@/components/commons/ApiFeedback';
import { PrayerCreateFields, PrayerCreateHeader, PrayerCreateResult } from '@/components/features/prayer-create';
import { defaultPrayerValues, expandsPrayerAudience, prayerCreateSchema } from '@/libs/utils/prayer-create';
import { getApiErrorCode, getApiErrorMessage, prayerApi, toPrayerWrite, toSavedPrayer } from '@/libs/apis';
import { useInvalidatePrayers, usePrayerDetail, usePrayerOptions } from '@/libs/queries/prayers';
import type { PrayerCreateValues, SavedPrayer } from '@/types/prayerCreate';
import type { PrayerDetail, PrayerOptions } from '@/types/prayerApi';
import styles from './PrayerCreatePage.module.css';

interface Props { prayerId?: string }
export function PrayerCreatePage({ prayerId }: Props) {
  const options = usePrayerOptions();
  const detail = usePrayerDetail(prayerId);
  const router = useRouter();
  if (options.isPending || (prayerId && detail.isPending)) return <main className={styles.message}><ApiFeedback pending /></main>;
  if (options.error || (prayerId && detail.error)) return <main className={styles.message}><ApiFeedback error={options.error ?? detail.error} retry={() => { void options.refetch(); if (prayerId) void detail.refetch(); }} /><button onClick={() => router.push('/prayer-posts')}>목록으로</button></main>;
  if (prayerId && !detail.data?.post.isMine) return <main className={styles.message}><p role="alert">작성자만 수정할 수 있어요.</p><button onClick={() => router.push('/prayer-posts')}>목록으로</button></main>;
  return <PrayerEditor key={prayerId ?? 'new'} options={options.data!} initial={prayerId ? detail.data : undefined} />;
}

function PrayerEditor({ options, initial }: { options: PrayerOptions; initial?: PrayerDetail }) {
  const router = useRouter();
  const [existing, setExisting] = useState<SavedPrayer | undefined>(() => initial ? toSavedPrayer(initial.post) : undefined);
  const [saved, setSaved] = useState<SavedPrayer>();
  const [error, setError] = useState('');
  const [conflict, setConflict] = useState(false);
  const [confirm, setConfirm] = useState<'discard' | 'expand' | null>(null);
  const [pending, setPending] = useState<PrayerCreateValues>();
  const form = useForm<PrayerCreateValues>({ defaultValues: existing?.values ?? {
    ...defaultPrayerValues, group: options.groups[0] ? String(options.groups[0].id) : '',
    visibility: options.groups.length ? 'cell' : 'private',
  }, resolver: zodResolver(prayerCreateSchema), mode: 'onChange' });
  const { reset, formState: { isDirty, isValid, isSubmitting } } = form;
  const invalidate = useInvalidatePrayers();
  const mutation = useMutation({ mutationFn: ({ values, confirmed }: { values: PrayerCreateValues; confirmed: boolean }) => {
    const body = toPrayerWrite(values, existing, confirmed);
    return existing ? prayerApi.edit(existing.id, body) : prayerApi.create(body);
  }, onSuccess: invalidate });

  useEffect(() => {
    if (!isDirty || saved) return;
    const beforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', beforeUnload);
    return () => window.removeEventListener('beforeunload', beforeUnload);
  }, [isDirty, saved]);
  const close = () => {
    if (mutation.isPending) return;
    if (isDirty && !saved) setConfirm('discard'); else router.push('/prayer-posts');
  };
  const persist = async (values: PrayerCreateValues, confirmed = false) => {
    try {
      const detail = await mutation.mutateAsync({ values, confirmed });
      const prayer = toSavedPrayer(detail.post);
      setSaved(prayer); reset(prayer.values); setError(''); setConflict(false);
    } catch (e) {
      if (getApiErrorCode(e) === 'AUDIENCE_EXPANSION_CONFIRMATION_REQUIRED') { setPending(values); setConfirm('expand'); }
      else { setError(getApiErrorMessage(e)); setConflict(getApiErrorCode(e) === 'STALE_PRAYER'); }
    }
  };
  const reload = async () => {
    if (!existing) return;
    try {
      const detail = await prayerApi.detail(existing.id);
      const latest = toSavedPrayer(detail.post); setExisting(latest); reset(latest.values); setError(''); setConflict(false);
    } catch (e) { setError(getApiErrorMessage(e)); }
  };
  return <div className={styles.page}>
    <PrayerCreateHeader editing={Boolean(existing)} onClose={close} />
    {saved ? <PrayerCreateResult prayer={saved} editing={Boolean(existing)} onEdit={() => { setExisting(saved); setSaved(undefined); }} /> : <FormProvider {...form}>
      <form className={styles.form} onSubmit={form.handleSubmit(values => {
        if (existing && expandsPrayerAudience(existing.values, values)) { setPending(values); setConfirm('expand'); }
        else return persist(values);
      })} noValidate>
        <fieldset disabled={mutation.isPending} style={{ border: 0, margin: 0, padding: 0, minWidth: 0 }}><PrayerCreateFields createdAt={existing?.createdAt} options={options} /></fieldset>
        {error && <p className={styles.error} role="alert">{error}</p>}
        {conflict && <button type="button" onClick={() => void reload()}>입력한 내용을 버리고 최신 내용 불러오기</button>}
        <footer className={styles.footer}><button className={styles.submit} type="submit" disabled={!isValid || isSubmitting || mutation.isPending}>{mutation.isPending ? '저장 중…' : existing ? '수정 완료' : '올리기'}</button></footer>
      </form>
    </FormProvider>}
    <ConfirmationDialog opened={confirm !== null} title={confirm === 'discard' ? '작성을 그만둘까요?' : '공개 범위를 변경할까요?'} description={confirm === 'discard' ? '지금 나가면 작성 중인 내용이 사라져요.' : '이전에 볼 수 없었던 사람도 이 기도제목을 볼 수 있게 돼요.'}
      confirmLabel={confirm === 'discard' ? '나가기' : '변경하고 저장'} cancelLabel={confirm === 'discard' ? '계속 쓰기' : '다시 확인하기'}
      onCancel={() => { setConfirm(null); setPending(undefined); }} onConfirm={() => { const action = confirm; setConfirm(null); if (action === 'discard') router.push('/prayer-posts'); else if (pending) { void persist(pending, true); setPending(undefined); } }} />
  </div>;
}
