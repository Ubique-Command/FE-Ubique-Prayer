'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { readSavedPrayers, prayerTerms } from '@/libs/utils/prayer-create';
import type { PrayerPost } from '@/types/prayerPost';
import { Box, Text, Title } from '@mantine/core';
import { PrayerPostCard, PrayerPostsFilters, PrayerAnswerBanner, PrayerBottomNavigation } from '@/components/features/prayer-posts';
import { categories, demoPrayerPosts, groups, terms } from '@/libs/mocks/prayerPosts';
import { getKstDate } from '@/libs/utils/prayer-posts';
import { usePrayerRecordsStore, usePrayerFiltersStore } from '@/stores/prayer-posts';
import styles from './PrayerPostsPage.module.css';

export function PrayerPostsPage() {
  const router = useRouter();
  const [localPosts, setLocalPosts] = useState<PrayerPost[]>([]);
  const [replacedIds, setReplacedIds] = useState<string[]>([]);
  const { group, selectedCategories, term, onlyPrayed, setGroup, setSelectedCategories, setTerm, setOnlyPrayed, setScrollY } = usePrayerFiltersStore();
  const { records, ready, hydrate, pray: recordPrayer } = usePrayerRecordsStore();
  const [today, setToday] = useState('');
  const [notice, setNotice] = useState('');
  const [dataReady, setDataReady] = useState(false);

  useEffect(() => {
    const hydrateTimer = window.setTimeout(() => {
      hydrate();
      try {
        const saved = readSavedPrayers();
        setReplacedIds(saved.map(prayer => prayer.id));
        setLocalPosts(saved.filter(prayer => prayer.values.visibility !== 'private').map(prayer => ({
          id: prayer.id, title: prayer.values.title, body: prayer.values.body,
          group: prayer.values.visibility === 'intercession' ? '' : prayer.values.group,
          categories: prayer.values.categories, term: prayerTerms.find(term => term.value === prayer.values.term)!.label,
          author: '고정훈', color: '#805abb', createdAt: prayer.createdAt, prayerCount: demoPrayerPosts.find(post => post.id === prayer.id)?.prayerCount ?? 0, isMine: true,
        })));
      } catch { /* 저장소를 읽지 못하면 기본 예시 목록을 보여준다. */ }
      setToday(getKstDate());
      setDataReady(true);
    }, 0);
    const refresh = () => { hydrate(); setToday(getKstDate()); };
    const interval = window.setInterval(() => setToday(getKstDate()), 1000);
    window.addEventListener('focus', refresh);
    window.addEventListener('storage', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearTimeout(hydrateTimer);
      window.clearInterval(interval);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('storage', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [hydrate]);

  useEffect(() => {
    if (!dataReady) return;
    const frame = window.requestAnimationFrame(() => window.scrollTo(0, usePrayerFiltersStore.getState().scrollY));
    return () => window.cancelAnimationFrame(frame);
  }, [dataReady]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const allPosts = [...demoPrayerPosts.filter(post => !replacedIds.includes(post.id)), ...localPosts];
  const hasPrayed = (id: string) => Boolean(records[id]?.length);
  const answered = allPosts.filter(post => post.answer && (post.hasPrayed || hasPrayed(post.id)));
  const posts = allPosts.filter(post => post.group === group
    && (!onlyPrayed || post.hasPrayed || hasPrayed(post.id))
    && (!selectedCategories.length || post.categories.some(category => selectedCategories.includes(category)))
    && (!term || post.term === term))
    .sort((a, b) => (onlyPrayed ? Number(Boolean(b.answer)) - Number(Boolean(a.answer)) : Number(Boolean(a.answer)) - Number(Boolean(b.answer))) || b.createdAt.localeCompare(a.createdAt));

  const pray = (id: string) => {
    const date = getKstDate();
    setToday(date);
    if (recordPrayer(id)) setNotice('함께 기도해주셔서 감사해요. 내일 다시 기도할 수 있어요.');
  };
  const resetFilters = () => { setSelectedCategories([]); setTerm(null); setOnlyPrayed(false); };

  return (
    <Box className={styles.page}>
      <header className={styles.header}><Title order={1} className={styles.title}>함께 기도해요</Title></header>
      <main className={styles.main}>
        {answered.length > 0 && !onlyPrayed && <PrayerAnswerBanner count={answered.length} title={answered[0].title} onClick={() => { resetFilters(); setOnlyPrayed(true); setGroup(answered[0].group); }} />}
        <PrayerPostsFilters groups={groups} categories={categories} terms={terms} group={group} selectedCategories={selectedCategories} term={term} onlyPrayed={onlyPrayed} onGroupChange={setGroup} onTogglePrayed={() => setOnlyPrayed(value => !value)} onCategoryToggle={category => setSelectedCategories(previous => previous.includes(category) ? previous.filter(item => item !== category) : [...previous, category])} onTermToggle={item => setTerm(previous => previous === item ? null : item)} />
        <div className={styles.list} aria-label="기도제목 목록">{posts.map(post => <PrayerPostCard key={post.id} post={post} count={post.prayerCount + (records[post.id]?.length ?? 0)} prayedToday={!ready || Boolean(records[post.id]?.includes(today))} onPray={() => pray(post.id)} onOpen={() => { setScrollY(window.scrollY); router.push(post.isMine ? `/prayer-create?id=${encodeURIComponent(post.id)}` : `/prayer-detail?id=${encodeURIComponent(post.id)}&from=list`); }} />)}</div>
        {!posts.length && <div className={styles.empty}><Text fw={700}>조건에 맞는 기도제목이 없어요</Text><Text c="dimmed" size="sm">다른 그룹이나 필터를 선택해보세요.</Text><button className={styles.reset} onClick={resetFilters}>필터 초기화</button></div>}
        <Text className={styles.demoLabel}>예시 데이터로 구성된 화면입니다.</Text>
      </main>
      <button className={styles.writeButton} aria-label="기도제목 올리기" onClick={() => router.push('/prayer-create')}>＋</button>
      <PrayerBottomNavigation onTogether={() => { resetFilters(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} onMyPosts={() => setNotice('내 기도제목 화면은 준비 중이에요.')} onMyPage={() => setNotice('MY 화면은 준비 중이에요.')} />
      <div role="status" aria-live="polite" className={notice ? styles.toast : styles.hidden}>{notice}</div>
    </Box>
  );
}
