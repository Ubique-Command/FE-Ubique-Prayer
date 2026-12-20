'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { PrayerIcon } from './PrayerIcon';
import styles from './PrayerPosts.module.css';
import type { PrayerFeedTab } from '@/libs/utils/prayer-navigation';
interface Props {
  groups: { id: string; name: string }[]; categories: readonly string[]; terms: { value: string; label: string }[];
  resultCount?: number; group: string; selectedCategories: string[]; term: string | null; mine?: boolean; children?: ReactNode;
  tabs: { id: PrayerFeedTab; label: string }[]; activeTab: PrayerFeedTab; onTabChange: (tab: PrayerFeedTab) => void;
  statusCounts?: Partial<Record<'OPEN' | 'ANSWERED' | 'ALL', number>>;
  myStatus: 'OPEN' | 'ANSWERED' | 'ALL'; onMyStatusChange: (status: 'OPEN' | 'ANSWERED' | 'ALL') => void;
  onGroupChange: (group: string) => void; onReset: () => void;
  onCategoryToggle: (category: string) => void; onTermToggle: (term: string) => void;
}
export function PrayerPostsFilters({ resultCount, groups, categories, terms, group, selectedCategories, term, mine, children, tabs, activeTab, onTabChange, myStatus, statusCounts, onMyStatusChange, onGroupChange, onCategoryToggle, onTermToggle, onReset }: Props) {
  const [sheet, setSheet] = useState<'group' | 'filter' | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (sheet && !dialog?.open) dialog?.showModal();
    else if (!sheet && dialog?.open) dialog.close();
  }, [sheet]);
  const count = selectedCategories.length + Number(Boolean(term));
  return <>
    <div className={styles.toolbar}>
      {!mine && <button className={styles.groupSelect} onClick={() => setSheet('group')} aria-label="그룹 바꾸기">{groups.find(item => item.id === group)?.name ?? '소속 그룹 없음'}<PrayerIcon name="down" /></button>}
      <button className={styles.iconButton} onClick={() => setSheet('filter')} aria-label={`필터${count ? ` ${count}개 적용 중` : ''}`}><PrayerIcon name="filter" />{count > 0 && <span className={styles.filterDot} />}</button>
    </div>
    {children}
    {mine ? <div className={styles.mineSegments} aria-label="내 기도 상태">
      {([{ id: 'OPEN', label: '기도 중' }, { id: 'ANSWERED', label: '응답' }, { id: 'ALL', label: '전체' }] as const).map(item =>
        <button key={item.id} aria-pressed={myStatus === item.id} onClick={() => onMyStatusChange(item.id)}>{item.label} <span className={styles.statusCount}>{statusCounts?.[item.id] ?? '…'}</span></button>)}
    </div> : <div className={styles.tabs} aria-label="기도 목록 보기">
      {tabs.map(tab => <button key={tab.id} aria-pressed={activeTab === tab.id} onClick={() => onTabChange(tab.id)}>{tab.label}</button>)}
    </div>}
    {count > 0 && <div className={styles.filterState}>필터 {count}개 적용 중<button onClick={onReset}>해제</button></div>}
    <dialog ref={dialogRef} className={styles.sheet} aria-labelledby="prayer-filter-title"
      onCancel={event => { event.preventDefault(); setSheet(null); }}
      onClick={event => { if (event.target === event.currentTarget) {
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientY < rect.top || event.clientX < rect.left || event.clientX > rect.right) setSheet(null);
      } }}>
      <header className={styles.sheetHeader}><h2 id="prayer-filter-title" className={styles.sheetTitle}>{sheet === 'group' ? '어떤 그룹의 기도를 볼까요' : '필터'}</h2>
        {sheet === 'filter' && <button className={styles.filterReset} onClick={onReset}>초기화</button>}
      </header>
      <div className={styles.sheetBody}>
      {sheet === 'group' ? <div className={styles.groupOptions}>{groups.map(item => <button key={item.id} aria-pressed={group === item.id} onClick={() => { onGroupChange(item.id); setSheet(null); }}>{item.name}{group === item.id && <PrayerIcon name="check" />}</button>)}</div>
        : <><fieldset className={styles.field}><legend>주제 <small>하나라도 겹치면 보여요</small></legend><div className={styles.chips}>{categories.map(category => <button key={category} className={styles.chip} aria-pressed={selectedCategories.includes(category)} onClick={() => onCategoryToggle(category)}>{category}</button>)}</div></fieldset>
          <fieldset className={styles.field}><legend>기간</legend><div className={styles.termSegments}>
            <button aria-pressed={!term} onClick={() => { if (term) onTermToggle(term); }}>전체</button>
            {terms.map(item => <button key={item.value} aria-pressed={term === item.value} onClick={() => { if (term !== item.value) onTermToggle(item.value); }}>{item.label}</button>)}
          </div></fieldset>
          <button className={styles.applyButton} onClick={() => setSheet(null)}>{resultCount === undefined ? '불러오는 중…' : `${resultCount}개 보기`}</button></>}
      </div>
    </dialog>
  </>;
}
