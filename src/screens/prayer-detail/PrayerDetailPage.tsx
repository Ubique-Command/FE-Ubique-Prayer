'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PrayerDetailActions, PrayerDetailContent, PrayerDetailHeader, ReceivedHeartSheet, PrayerReceivedHearts } from '@/components/features/prayer-detail';
import { ApiFeedback } from '@/components/commons/ApiFeedback';
import { getApiErrorMessage, toPrayerPost } from '@/libs/apis';
import { usePrayerDayRefresh, usePrayerDetail, usePray } from '@/libs/queries/prayers';
import { useBottomSheetStore } from '@/stores/layouts';
import styles from './PrayerDetailPage.module.css';
import { PrayerOwnerSheet } from '@/components/features/prayer-detail/PrayerOwnerSheet';

interface Props { prayerId: string; fromList: boolean; saved?: string }
export function PrayerDetailPage({ prayerId, fromList, saved }: Props) {
  const router = useRouter();
  const detail = usePrayerDetail(prayerId);
  const pray = usePray();
  const { activeBottomSheet, setActiveBottomSheet } = useBottomSheetStore();
  const [notice, setNotice] = useState(saved === 'created' ? '기도제목을 올렸어요.' : saved === 'updated' ? '수정 내용을 저장했어요.' : '');
  const [ownerSheet, setOwnerSheet] = useState<'menu' | 'record' | null>(null);
  const sheetKey = `received-heart:${prayerId}`;
  const post = detail.data ? toPrayerPost(detail.data.post, detail.data.updates) : undefined;
  usePrayerDayRefresh();
  useEffect(() => () => setActiveBottomSheet(null), [setActiveBottomSheet]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 3500); return () => clearTimeout(timer);
  }, [notice]);
  const back = () => { if (fromList && window.history.length > 1) router.back(); else router.push('/prayer-posts'); };
  return <div className={styles.page}>
    <PrayerDetailHeader onBack={back} onMenu={post?.isMine ? () => setOwnerSheet('menu') : undefined} />
    <main className={styles.main}>
      <ApiFeedback pending={detail.isPending} error={detail.error} retry={() => void detail.refetch()} />
      {detail.isError && <button onClick={() => router.push('/prayer-posts')}>목록으로 돌아가기</button>}
      {post && !detail.isError && <>
        <PrayerDetailContent post={post} daysRemaining={post.daysRemaining} onRecord={() => setOwnerSheet('record')} />
        {post.isMine ? <>
          <PrayerReceivedHearts postId={post.id} />
          <PrayerOwnerSheet mode={ownerSheet} postId={post.id} title={post.title} onClose={() => setOwnerSheet(null)} onSaved={() => { setOwnerSheet(null); setNotice('기록했어요'); }} />
        </> : <>
          <PrayerDetailActions count={post.prayerCount} ready={!pray.isPending} prayedToday={post.prayedToday} onPray={() => { if (post.prayedToday) { setNotice('오늘은 이미 함께 기도했어요'); return; } pray.mutate(post.id, {
            onSuccess: result => setNotice(result.added ? '함께 기도했어요' : '오늘은 이미 함께 기도했어요'), onError: error => setNotice(getApiErrorMessage(error)),
          }); }} onSendHeart={() => setActiveBottomSheet(sheetKey)} />
          <ReceivedHeartSheet opened={activeBottomSheet === sheetKey} postId={post.id} onClose={() => setActiveBottomSheet(null)} onSent={() => { setActiveBottomSheet(null); setNotice('받은 마음을 보냈어요.'); }} />
        </>}
      </>}
    </main>
    <div role="status" aria-live="polite" className={notice ? styles.toast : styles.hidden}>{notice}</div>
  </div>;
}
