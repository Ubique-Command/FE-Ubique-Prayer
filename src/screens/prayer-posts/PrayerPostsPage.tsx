'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Text, Title } from '@mantine/core';
import { PrayerPostCard, PrayerPostsFilters, PrayerAnswerBanner, PrayerBottomNavigation } from '@/components/features/prayer-posts';
import { ApiFeedback } from '@/components/commons/ApiFeedback';
import { usePrayerFiltersStore } from '@/stores/prayer-posts';
import { useAnswerNews, usePray, usePrayerDayRefresh, usePrayerList, usePrayerOptions } from '@/libs/queries/prayers';
import { getApiErrorMessage, toPrayerPost } from '@/libs/apis';
import { prayerTerms } from '@/libs/utils/prayer-create';
import type { ApiTerm } from '@/types/prayerApi';
import styles from './PrayerPostsPage.module.css';

export function PrayerPostsPage() {
  const router = useRouter();
  const { group, mine, selectedCategories, term, onlyPrayed, setGroup, setMine, setSelectedCategories, setTerm, setOnlyPrayed, setScrollY } = usePrayerFiltersStore();
  const [notice, setNotice] = useState('');
  const options = usePrayerOptions();
  const list = usePrayerList({ unitId: group ? Number(group) : undefined, categories: selectedCategories,
    term: term ? term as ApiTerm : undefined, onlyPrayed, mine });
  const answers = useAnswerNews();
  const pray = usePray();
  usePrayerDayRefresh();
  useEffect(() => {
    if (!list.isSuccess) return;
    const frame = requestAnimationFrame(() => window.scrollTo(0, usePrayerFiltersStore.getState().scrollY));
    return () => cancelAnimationFrame(frame);
  }, [list.isSuccess]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 3500); return () => clearTimeout(timer);
  }, [notice]);
  const resetFilters = () => { setSelectedCategories([]); setTerm(null); setOnlyPrayed(false); };
  const posts = list.data?.pages.flatMap(page => page.items).map(post => toPrayerPost(post)) ?? [];
  return <Box className={styles.page}>
    <header className={styles.header}><Title order={1} className={styles.title}>{mine ? '내 기도제목' : '함께 기도해요'}</Title></header>
    <main className={styles.main}>
      {!mine && !onlyPrayed && Boolean(answers.data?.count) && <PrayerAnswerBanner count={answers.data!.count} title={answers.data!.items[0]?.title ?? '응답 소식을 확인해보세요'} onClick={() => { resetFilters(); setGroup(''); setOnlyPrayed(true); }} />}
      <ApiFeedback error={answers.error} retry={() => void answers.refetch()} />
      <ApiFeedback pending={options.isPending} error={options.error} retry={() => void options.refetch()} />
      {options.data && <PrayerPostsFilters groups={[{ id: '', name: mine ? '전체' : '볼 수 있는 전체' }, ...options.data.groups.map(item => ({ id: String(item.id), name: item.name }))]}
        categories={options.data.categories} terms={prayerTerms.map(item => ({ value: item.value.toUpperCase(), label: item.label }))}
        group={group} selectedCategories={selectedCategories} term={term} onlyPrayed={onlyPrayed}
        onGroupChange={value => { setGroup(value); setScrollY(0); }} onTogglePrayed={() => setOnlyPrayed(value => !value)}
        onCategoryToggle={category => setSelectedCategories(previous => previous.includes(category) ? previous.filter(item => item !== category) : [...previous, category])}
        onTermToggle={value => setTerm(previous => previous === value ? null : value)} />}
      <ApiFeedback pending={list.isPending} error={list.error} retry={() => void list.refetch()} />
      {!list.isError && <div className={styles.list} aria-label="기도제목 목록">{posts.map(post => <PrayerPostCard key={post.id} post={post} count={post.prayerCount} prayedToday={Boolean(post.prayedToday)}
        pending={pray.isPending && pray.variables === post.id}
        onPray={() => pray.mutate(post.id, { onSuccess: result => setNotice(result.added ? '함께 기도해주셔서 감사해요.' : '오늘은 이미 기도했어요.'), onError: error => setNotice(getApiErrorMessage(error)) })}
        onOpen={() => { setScrollY(window.scrollY); router.push(`/prayer-detail?id=${encodeURIComponent(post.id)}&from=list`); }} />)}</div>}
      {list.isSuccess && !posts.length && <div className={styles.empty}><Text fw={700}>조건에 맞는 기도제목이 없어요</Text><Text c="dimmed" size="sm">다른 그룹이나 필터를 선택해보세요.</Text><button className={styles.reset} onClick={resetFilters}>필터 초기화</button></div>}
      {list.hasNextPage && <button className={styles.reset} disabled={list.isFetchingNextPage} onClick={() => void list.fetchNextPage()}>{list.isFetchingNextPage ? '불러오는 중…' : '더 보기'}</button>}
    </main>
    <button className={styles.writeButton} aria-label="기도제목 올리기" onClick={() => router.push('/prayer-create')}>＋</button>
    <PrayerBottomNavigation mine={mine} onTogether={() => { setMine(false); resetFilters(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
      onMyPosts={() => { setMine(true); resetFilters(); window.scrollTo(0, 0); }} onMyPage={() => setNotice('MY 화면은 준비 중이에요.')} />
    <div role="status" aria-live="polite" className={notice ? styles.toast : styles.hidden}>{notice}</div>
  </Box>;
}
