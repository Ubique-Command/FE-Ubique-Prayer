'use client';
import Image from 'next/image';
import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from '@/components/commons/Icon';
import type { PrayerFeedFilter } from '@/libs/utils/prayer-navigation';
import styles from './PrayerPosts.module.css';

interface Props {
  groupFilter: PrayerFeedFilter; categories: readonly string[]; terms: { value: string; label: string }[];
  resultCount?: number; selectedCategories: string[]; term: string | null; mine?: boolean; children?: ReactNode;
  onlyPrayed: boolean; onOnlyPrayedChange: (onlyPrayed: boolean) => void;
  statusCounts?: Partial<Record<'OPEN' | 'ANSWERED' | 'ALL', number>>;
  myStatus: 'OPEN' | 'ANSWERED' | 'ALL'; onMyStatusChange: (status: 'OPEN' | 'ANSWERED' | 'ALL') => void;
  onGroupChange: (group: string) => void; onReset: () => void;
  onCategoryToggle: (category: string) => void; onTermToggle: (term: string) => void;
}

function PrayerGroupChips({ groupFilter, onlyPrayed, onGroupChange }: Pick<Props, 'groupFilter' | 'onlyPrayed' | 'onGroupChange'>) {
  const { chips, active, params } = groupFilter;
  const selectedRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const chip = selectedRef.current;
    const row = chip?.parentElement;
    if (!chip || !row) return;
    if (chip.offsetLeft < row.scrollLeft || chip.offsetLeft + chip.offsetWidth > row.scrollLeft + row.clientWidth) {
      chip.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }, [active.id, onlyPrayed]);

  const unitLabel = active.id === 'cells' ? '셀' : '사역팀';
  return <>
    <div className={styles.groupChips} role="group" aria-label="기도제목 그룹 필터">
      {chips.map(chip => {
        const selected = !onlyPrayed && chip.id === active.id;
        return <button key={chip.id} type="button" ref={selected ? selectedRef : null}
          className={styles.groupChip} aria-pressed={selected} onClick={() => onGroupChange(chip.id)}>
          {chip.name}
        </button>;
      })}
    </div>
    {!onlyPrayed && active.options && <div className={styles.unitPicker}>
      <Icon name="users" size={18} />
      <select aria-label={`${unitLabel} 선택`} value={params.unitId ?? active.id}
        onChange={event => onGroupChange(event.target.value)}>
        <option value={active.id}>모든 {unitLabel}</option>
        {active.options.map(unit => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
      </select>
      <Icon name="right" size={16} className={styles.dropdownChevron} />
    </div>}
  </>;
}

export function PrayerPostsFilters({ resultCount, groupFilter, categories, terms, selectedCategories, term, mine, children, onlyPrayed, onOnlyPrayedChange, myStatus, statusCounts, onMyStatusChange, onGroupChange, onCategoryToggle, onTermToggle, onReset }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const count = selectedCategories.length + Number(Boolean(term));
  return <>
    <div className={mine ? styles.toolbar : styles.homeToolbar}>
      {!mine && (
        <Image
          className={styles.homeLogo}
          src="/PRAYFUL_compact_horizontal.svg"
          alt="PRAYFUL"
          width={132}
          height={37}
          loading="eager"
          unoptimized
        />
      )}
      <button className={styles.iconButton} onClick={() => dialogRef.current?.showModal()} aria-label={`필터${count ? ` ${count}개 적용 중` : ''}`}><Icon name="filter" />{count > 0 && <span className={styles.filterDot} />}</button>
    </div>
    {!mine && <PrayerGroupChips groupFilter={groupFilter} onlyPrayed={onlyPrayed} onGroupChange={onGroupChange} />}
    {children}
    {mine ? <div className={styles.mineSegments} aria-label="내 기도 상태">
      {([{ id: 'OPEN', label: '기도 중' }, { id: 'ANSWERED', label: '응답' }, { id: 'ALL', label: '전체' }] as const).map(item =>
        <button key={item.id} aria-pressed={myStatus === item.id} onClick={() => onMyStatusChange(item.id)}>{item.label} <span className={styles.statusCount}>{statusCounts?.[item.id] ?? '…'}</span></button>)}
    </div> : <div className={styles.tabs} role="group" aria-label="기도 목록 보기">
      <button aria-pressed={!onlyPrayed} onClick={() => onOnlyPrayedChange(false)}>기도제목</button>
      <button aria-pressed={onlyPrayed} onClick={() => onOnlyPrayedChange(true)}>내가 기도한</button>
    </div>}
    {count > 0 && <div className={styles.filterState}>필터 {count}개 적용 중<button onClick={onReset}>해제</button></div>}
    <dialog ref={dialogRef} className={styles.sheet} aria-labelledby="prayer-filter-title"
      onClick={event => { if (event.target === event.currentTarget) {
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientY < rect.top || event.clientX < rect.left || event.clientX > rect.right) event.currentTarget.close();
      } }}>
      <header className={styles.sheetHeader}><h2 id="prayer-filter-title" className={styles.sheetTitle}>필터</h2>
        <button className={styles.filterReset} onClick={onReset}>초기화</button>
      </header>
      <div className={styles.sheetBody}>
        <fieldset className={styles.field}><legend>주제 <small>하나라도 겹치면 보여요</small></legend><div className={styles.chips}>{categories.map(category => <button key={category} className={styles.chip} aria-pressed={selectedCategories.includes(category)} onClick={() => onCategoryToggle(category)}>{category}</button>)}</div></fieldset>
        <fieldset className={styles.field}><legend>기간</legend><div className={styles.termSegments}>
          <button aria-pressed={!term} onClick={() => { if (term) onTermToggle(term); }}>전체</button>
          {terms.map(item => <button key={item.value} aria-pressed={term === item.value} onClick={() => { if (term !== item.value) onTermToggle(item.value); }}>{item.label}</button>)}
        </div></fieldset>
        <button className={styles.applyButton} onClick={() => dialogRef.current?.close()}>{resultCount === undefined ? '불러오는 중…' : `${resultCount}개 보기`}</button>
      </div>
    </dialog>
  </>;
}
