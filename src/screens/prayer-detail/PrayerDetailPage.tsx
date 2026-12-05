'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PrayerDetailActions, PrayerDetailContent, PrayerDetailHeader, ReceivedHeartSheet, PrayerReceivedHearts } from '@/components/features/prayer-detail';
import { ApiFeedback } from '@/components/commons/ApiFeedback';
import { getApiErrorMessage, toPrayerPost } from '@/libs/apis';
import { usePrayerDayRefresh, usePrayerDetail, usePray } from '@/libs/queries/prayers';
import { useBottomSheetStore } from '@/stores/layouts';
import styles from './PrayerDetailPage.module.css';

interface Props { prayerId: string; fromList: boolean }
export function PrayerDetailPage({ prayerId, fromList }: Props) {
  const router = useRouter();
  const detail = usePrayerDetail(prayerId);
  const pray = usePray();
  const { activeBottomSheet, setActiveBottomSheet } = useBottomSheetStore();
  const [notice, setNotice] = useState('');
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
    <PrayerDetailHeader onBack={back} />
    <main className={styles.main}>
      <ApiFeedback pending={detail.isPending} error={detail.error} retry={() => void detail.refetch()} />
      {detail.isError && <button onClick={() => router.push('/prayer-posts')}>목록으로 돌아가기</button>}
      {post && !detail.isError && <>
        <PrayerDetailContent post={post} daysRemaining={post.daysRemaining} />
        {post.isMine ? <>
          <p>🙏 {post.prayerCount}번 기도 받았어요</p>
          <Link href={`/prayer-create?id=${encodeURIComponent(post.id)}`}>기도제목 수정하기</Link>
          <PrayerReceivedHearts postId={post.id} />
        </> : <>
          <PrayerDetailActions count={post.prayerCount} ready={!pray.isPending} prayedToday={post.prayedToday} onPray={() => pray.mutate(post.id, {
            onSuccess: result => setNotice(result.added ? '함께 기도해주셔서 감사해요.' : '오늘은 이미 기도했어요.'), onError: error => setNotice(getApiErrorMessage(error)),
          })} onSendHeart={() => setActiveBottomSheet(sheetKey)} />
          <ReceivedHeartSheet opened={activeBottomSheet === sheetKey} postId={post.id} onClose={() => setActiveBottomSheet(null)} onSent={() => { setActiveBottomSheet(null); setNotice('받은 마음을 보냈어요.'); }} />
        </>}
      </>}
    </main>
    <div role="status" aria-live="polite" className={notice ? styles.toast : styles.hidden}>{notice}</div>
  </div>;
}
