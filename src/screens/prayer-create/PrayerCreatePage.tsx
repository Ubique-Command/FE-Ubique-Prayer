'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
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
import { PrayerPublishSheet } from '@/components/features/prayer-create/PrayerPublishSheet';

interface Props { prayerId?: string }
// Local development authentication is supplied by ApiSessionProvider, exactly as
// on /prayer-posts. Keep the real create/edit API and audience checks in this page.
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
  const [settingsOpened, setSettingsOpened] = useState(false);
  const form = useForm<PrayerCreateValues>({ defaultValues: existing?.values ?? {
    ...defaultPrayerValues, group: options.groups[0] ? String(options.groups[0].id) : '',
    visibility: options.groups.length ? 'cell' : 'private',
  }, resolver: zodResolver(prayerCreateSchema), mode: 'onChange' });
  const { reset, formState: { isDirty, isValid, isSubmitting } } = form;
  const title = useWatch({ control: form.control, name: 'title' });
  const body = useWatch({ control: form.control, name: 'body' });
  const invalidate = useInvalidatePrayers();
  const mutation = useMutation({ mutationFn: ({ values, confirmed }: { values: PrayerCreateValues; confirmed: boolean }) => {
    const body = toPrayerWrite(values, existing, confirmed);
    return existing ? prayerApi.edit(existing.id, body) : prayerApi.create(body);
  }, onSuccess: invalidate });

  useEffect(() => {
    if ((!isDirty && !title && !body) || saved) return;
    const beforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', beforeUnload);
    return () => window.removeEventListener('beforeunload', beforeUnload);
  }, [isDirty, saved, title, body]);
  const close = () => {
    if (mutation.isPending) return;
    if ((isDirty || (!existing && Boolean(title || body))) && !saved) setConfirm('discard'); else router.push('/prayer-posts');
  };
  const persist = async (values: PrayerCreateValues, confirmed = false) => {
    try {
      const detail = await mutation.mutateAsync({ values, confirmed });
      const prayer = toSavedPrayer(detail.post);
      router.replace(`/prayer-detail?id=${encodeURIComponent(prayer.id)}&saved=${existing ? 'updated' : 'created'}`);
      setSettingsOpened(false); setSaved(prayer); reset(prayer.values); setError(''); setConflict(false);
    } catch (e) {
      if (getApiErrorCode(e) === 'AUDIENCE_EXPANSION_CONFIRMATION_REQUIRED') { setPending(values); setSettingsOpened(false); setConfirm('expand'); }
      else { setSettingsOpened(true); setError(getApiErrorMessage(e)); setConflict(getApiErrorCode(e) === 'STALE_PRAYER'); }
    }
  };
  const reload = async () => {
    if (!existing) return;
    try {
      const detail = await prayerApi.detail(existing.id);
      const latest = toSavedPrayer(detail.post); setExisting(latest); reset(latest.values); setError(''); setConflict(false);
    } catch (e) { setError(getApiErrorMessage(e)); }
  };
  const openSettings = async () => {
    if (await form.trigger(['title', 'body'])) setSettingsOpened(true);
  };
  const submit = form.handleSubmit(values => {
    if (existing && expandsPrayerAudience(existing.values, values)) {
      setPending(values); setSettingsOpened(false); setConfirm('expand');
    } else return persist(values);
  });
  return <div className={styles.page}>
    <PrayerCreateHeader editing={Boolean(existing)} onClose={close}
      onPublish={saved ? undefined : () => void openSettings()}
      publishDisabled={!title.trim() || mutation.isPending} />
    {saved ? <PrayerCreateResult prayer={saved} editing={Boolean(existing)} onEdit={() => { setExisting(saved); setSaved(undefined); }} /> : <FormProvider {...form}>
      <form className={styles.form} onSubmit={event => { event.preventDefault(); void openSettings(); }} noValidate>
        <fieldset disabled={mutation.isPending} className={styles.editorFieldset}>
          <PrayerCreateFields section="content" createdAt={existing?.createdAt} options={options} />
        </fieldset>
      </form>
      <PrayerPublishSheet opened={settingsOpened} editing={Boolean(existing)} pending={mutation.isPending} onClose={() => setSettingsOpened(false)}>
        <form onSubmit={submit} noValidate>
          <fieldset disabled={mutation.isPending} className={styles.editorFieldset}>
            <PrayerCreateFields section="settings" createdAt={existing?.createdAt} options={options} />
          </fieldset>
          {error && <p className={styles.error} role="alert">{error}</p>}
          {conflict && <button type="button" onClick={() => void reload()}>입력한 내용을 버리고 최신 내용 불러오기</button>}
          <footer className={styles.footer}><button className={styles.submit} type="submit" disabled={!isValid || isSubmitting || mutation.isPending}>{mutation.isPending ? '저장 중…' : existing ? '저장하기' : '올리기'}</button></footer>
        </form>
      </PrayerPublishSheet>
    </FormProvider>}
    <ConfirmationDialog confirmColor={confirm === 'discard' ? '#00857e' : undefined} opened={confirm !== null} title={confirm === 'discard' ? '작성을 그만둘까요?' : '공개 범위를 변경할까요?'} description={confirm === 'discard' ? '지금 나가면 작성 중인 내용이 사라져요.' : '이전에 볼 수 없었던 사람도 이 기도제목을 볼 수 있게 돼요.'}
      confirmLabel={confirm === 'discard' ? '나가기' : '변경하고 저장'} cancelLabel={confirm === 'discard' ? '계속 쓰기' : '다시 확인하기'}
      onCancel={() => { if (confirm === 'expand') setSettingsOpened(true); setConfirm(null); setPending(undefined); }} onConfirm={() => { const action = confirm; setConfirm(null); if (action === 'discard') router.push('/prayer-posts'); else if (pending) { void persist(pending, true); setPending(undefined); } }} />
  </div>;
}
