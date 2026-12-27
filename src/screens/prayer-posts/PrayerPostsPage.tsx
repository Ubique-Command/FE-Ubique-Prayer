'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Text } from '@mantine/core';
import { PrayerPostCard, PrayerPostsFilters, PrayerAnswerBanner, PrayerBottomNavigation } from '@/components/features/prayer-posts';
import { ApiFeedback } from '@/components/commons/ApiFeedback';
import { Icon } from '@/components/commons/Icon';
import { usePrayerFiltersStore } from '@/stores/prayer-posts';
import { useAnswerNews, usePray, usePrayerDayRefresh, usePrayerList, usePrayerOptions } from '@/libs/queries/prayers';
import { getApiErrorMessage, toPrayerPost } from '@/libs/apis';
import { prayerTerms } from '@/libs/utils/prayer-create';
import type { ApiTerm, PrayerOptions, PrayerListParams } from '@/types/prayerApi';
import styles from './PrayerPostsPage.module.css';
import type { PrayerTab } from '@/components/features/prayer-posts/PrayerBottomNavigation';
import { PrayerWorkspacePanel } from '@/components/features/prayer-posts/PrayerWorkspacePanel';
import { useApiSession } from '@/components/providers/ApiSessionProvider';
import { developmentPrayerViewer, developmentPrayerOptions } from '@/libs/development/prayer-role-preview';
import { prayerFeedFilter } from '@/libs/utils/prayer-navigation';

export function PrayerPostsPage() {
  const router = useRouter();
  const { group, mine, feed, myStatus, setFeed, setMyStatus, selectedCategories, term, onlyPrayed, setGroup, setMine, setSelectedCategories, setTerm, setOnlyPrayed, setScrollY } = usePrayerFiltersStore();
  const [week, setWeek] = useState('');
  useEffect(() => {
    const update = () => {
      const date = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Seoul' }));
      setWeek(`${date.getMonth() + 1}월 ${['첫째', '둘째', '셋째', '넷째', '다섯째'][Math.floor((date.getDate() - 1) / 7)]} 주`);
    };
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, []);
  const [notice, setNotice] = useState('');
  const [workspace, setWorkspace] = useState<'mycell' | 'cells' | 'me' | null>(null);
  const options = usePrayerOptions();
  const session = useApiSession();
  // TODO(REMOVE_AFTER_BE_ROLE_API): let frontend role previews work without a backend viewer field.
  const preview = process.env.NODE_ENV === 'development' && session.rolePreview;
  const viewer = preview ? developmentPrayerViewer(session.role, session.userId) : options.data?.viewer;
  const workspaceOptions = viewer ? (preview ? developmentPrayerOptions(viewer) : options.data) : undefined;
  const screenOptions: PrayerOptions | undefined = options.data ?? (preview && viewer ? developmentPrayerOptions(viewer) : undefined);
  const groupFilter = prayerFeedFilter(
    viewer, screenOptions?.feedGroups ?? screenOptions?.groups ?? [], feed === 'intercession' ? feed : group,
  );
  const params: PrayerListParams = { categories: selectedCategories, term: term ? term as ApiTerm : undefined,
    onlyPrayed: !mine && onlyPrayed, mine,
    status: mine && myStatus !== 'ALL' ? myStatus : undefined,
    ...(!mine && !onlyPrayed ? groupFilter.params : {}),
  };
  const list = usePrayerList(params, Boolean(options.data));
  // Use server totals so counts include every page and the current topic/term filters.
  const countParams: PrayerListParams = { mine: true, categories: selectedCategories, term: term ? term as ApiTerm : undefined };
  const openPrayers = usePrayerList({ ...countParams, status: 'OPEN' }, mine && Boolean(options.data));
  const answeredPrayers = usePrayerList({ ...countParams, status: 'ANSWERED' }, mine && Boolean(options.data));
  const openCount = openPrayers.data?.pages[0]?.total;
  const answeredCount = answeredPrayers.data?.pages[0]?.total;
  const statusCounts = { OPEN: openCount, ANSWERED: answeredCount,
    ALL: openCount !== undefined && answeredCount !== undefined ? openCount + answeredCount : undefined };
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
  const selectGroup = (value: string) => {
    setFeed(value === 'intercession' ? 'intercession' : 'group');
    setGroup(value === 'intercession' ? '' : value);
    setOnlyPrayed(false);
    setScrollY(0);
  };
  const resetFilters = () => { setSelectedCategories([]); setTerm(null); selectGroup(''); };
  const posts = list.data?.pages.flatMap(page => page.items).map(post => toPrayerPost(post)) ?? [];
  return <Box className={styles.page}>
    {workspace && workspaceOptions ? <PrayerWorkspacePanel key={`${workspace}-${workspaceOptions.viewer.userId}`} tab={workspace} options={workspaceOptions} preview={preview} onOpenCell={id => {
      setWorkspace(null); setMine(false); selectGroup(String(id));
    }} /> : <main className={styles.main}>
      <ApiFeedback error={answers.error} retry={() => void answers.refetch()} />
      <ApiFeedback pending={options.isPending} error={options.error} retry={() => void options.refetch()} />
      {screenOptions && <PrayerPostsFilters resultCount={list.data?.pages[0]?.total} groupFilter={groupFilter}
        categories={screenOptions.categories} terms={prayerTerms.map(item => ({ value: item.value.toUpperCase(), label: item.value === 'short' ? '2달' : item.value === 'medium' ? '6달' : '1년' }))}
        myStatus={myStatus} statusCounts={statusCounts} onMyStatusChange={value => { setMyStatus(value); setScrollY(0); }}
        onlyPrayed={onlyPrayed} onOnlyPrayedChange={value => { setOnlyPrayed(value); setScrollY(0); }}
        mine={mine} onReset={() => { setSelectedCategories([]); setTerm(null); setScrollY(0); }} selectedCategories={selectedCategories} term={term}
        onGroupChange={selectGroup}
        onCategoryToggle={category => setSelectedCategories(previous => previous.includes(category) ? previous.filter(item => item !== category) : [...previous, category])}
        onTermToggle={value => setTerm(previous => previous === value ? null : value)}>
        <header className={styles.header}>
          {!mine && <p className={styles.week}>{week}</p>}
          <h1 className={styles.title}>{mine ? '내 기도' : <>이번 주, 우리가<br />함께 품을 기도</>}</h1>
          {!mine && !onlyPrayed && Boolean(answers.data?.count) && <PrayerAnswerBanner count={answers.data!.count} title={answers.data!.items[0]?.title ?? '응답 소식'} onClick={() => { resetFilters(); setOnlyPrayed(true); }} />}
        </header>
      </PrayerPostsFilters>}
      <ApiFeedback pending={Boolean(options.data) && list.isPending} error={list.error} retry={() => void list.refetch()} />
      {!list.isError && <div className={styles.list} aria-label="기도제목 목록">{posts.map(post => <PrayerPostCard key={post.id} post={post} count={post.prayerCount} prayedToday={post.prayedToday}
        pending={pray.isPending && pray.variables === post.id}
        onPray={() => pray.mutate(post.id, { onSuccess: result => setNotice(result.added ? '함께 기도해주셔서 감사해요.' : '오늘은 이미 기도했어요.'), onError: error => setNotice(getApiErrorMessage(error)) })}
        onOpen={() => { setScrollY(window.scrollY); router.push(`/prayer-detail?id=${encodeURIComponent(post.id)}&from=list`); }} />)}</div>}
      {list.isSuccess && !posts.length && <div className={styles.empty}><Text fw={700}>{selectedCategories.length || term ? '조건에 맞는 기도가 없어요.' : onlyPrayed ? '아직 함께 기도한 제목이 없어요.' : '이번 주엔 아직 올라온 기도가 없어요.'}</Text><Text c="dimmed" size="sm">먼저 마음을 나눠볼까요?</Text><button className={styles.reset} onClick={resetFilters}>필터 초기화</button></div>}
      {list.hasNextPage && <button className={styles.reset} disabled={list.isFetchingNextPage} onClick={() => void list.fetchNextPage()}>{list.isFetchingNextPage ? '불러오는 중…' : '더 보기'}</button>}
    </main>}
    {!workspace && <button className={styles.writeButton} aria-label="기도제목 올리기" onClick={() => router.push('/prayer-create')}><Icon name="pen" /></button>}
    <PrayerBottomNavigation active={workspace ?? (mine ? 'mine' : 'home')} role={viewer?.navigationRole}
      onChange={(tab: PrayerTab) => {
        if (tab === 'home' || tab === 'mine') {
          setWorkspace(null); setMine(tab === 'mine'); resetFilters();
        } else setWorkspace(tab);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }} />
    <div role="status" aria-live="polite" className={notice ? styles.toast : styles.hidden}>{notice}</div>
  </Box>;
}
