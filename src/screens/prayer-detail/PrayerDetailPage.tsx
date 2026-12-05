'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PrayerDetailActions, PrayerDetailContent, PrayerDetailHeader, ReceivedHeartSheet } from '@/components/features/prayer-detail';
import { demoPrayerPosts, groups } from '@/libs/mocks/prayerPosts';
import { getKstDate } from '@/libs/utils/prayer-posts';
import { getPrayerDaysRemaining, getSenderGroup } from '@/libs/utils/prayer-detail';
import { usePrayerRecordsStore } from '@/stores/prayer-posts';
import { useBottomSheetStore } from '@/stores/layouts';
import styles from './PrayerDetailPage.module.css';

interface Props { prayerId: string; fromList: boolean }
export function PrayerDetailPage({ prayerId, fromList }: Props) {
  const router = useRouter();
  const { records, ready, hydrate, pray } = usePrayerRecordsStore();
  const { activeBottomSheet, setActiveBottomSheet } = useBottomSheetStore();
  const [today, setToday] = useState('');
  const [notice, setNotice] = useState('');
  const post = demoPrayerPosts.find(item => item.id === prayerId && !item.isMine);
  const sheetKey = `received-heart:${prayerId}`;
  useEffect(() => {
    const update = () => { hydrate(); setToday(getKstDate()); };
    const timer = window.setTimeout(update, 0);
    const interval = window.setInterval(() => setToday(getKstDate()), 1000);
    window.addEventListener('storage', update);
    window.addEventListener('focus', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(interval);
      window.removeEventListener('storage', update);
      window.removeEventListener('focus', update);
      document.removeEventListener('visibilitychange', update);
      setActiveBottomSheet(null);
    };
  }, [hydrate, setActiveBottomSheet]);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);
  const back = () => { if (fromList && window.history.length > 1) router.back(); else router.push('/prayer-posts'); };
  const prayedToday = Boolean(today && records[prayerId]?.includes(today));

  return <div className={styles.page}>
    <PrayerDetailHeader onBack={back} />
    {post ? <main className={styles.main}>
      <PrayerDetailContent post={post} daysRemaining={today ? getPrayerDaysRemaining(post) : null} />
      <PrayerDetailActions count={post.prayerCount + (records[post.id]?.length ?? 0)} ready={ready && Boolean(today)} prayedToday={prayedToday} onPray={() => {
        setToday(getKstDate());
        if (pray(post.id)) setNotice('함께 기도해주셔서 감사해요.');
      }} onSendHeart={() => setActiveBottomSheet(sheetKey)} />
      <p className={styles.demo}>예시 데이터 · 기도 기록과 받은 마음은 이 브라우저에 저장됩니다.</p>
      <ReceivedHeartSheet opened={activeBottomSheet === sheetKey} postId={post.id} group={getSenderGroup(post, groups)} onClose={() => setActiveBottomSheet(null)} onSent={() => { setActiveBottomSheet(null); setNotice('받은 마음을 저장했어요.'); }} />
    </main> : <main className={styles.empty}><h2>기도제목을 찾을 수 없어요</h2><p>삭제되었거나 볼 수 없는 기도제목이에요.</p><button onClick={() => router.push('/prayer-posts')}>목록으로 돌아가기</button></main>}
    <div role="status" aria-live="polite" className={notice ? styles.toast : styles.hidden}>{notice}</div>
  </div>;
}
