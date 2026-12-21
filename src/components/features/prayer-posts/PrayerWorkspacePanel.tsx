'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { prayerApi } from '@/libs/apis/prayers';
import { ApiFeedback } from '@/components/commons/ApiFeedback';
import type { PrayerOptions } from '@/types/prayerApi';
import styles from './PrayerWorkspacePanel.module.css';
import { developmentCells, developmentCellMembers } from '@/libs/development/prayer-role-preview';

const roleNames = { MEMBER: '셀원', CELL_LEADER: '셀 리더·부리더', INTERCESSOR: '중보기도팀', CLERGY: '사역자' };
const memberRoleNames: Record<string, string> = { CELL_LEADER: '리더', CELL_ASSISTANT: '부리더', MEMBER: '셀원' };
export function PrayerWorkspacePanel({ tab, options, preview = false, onOpenCell }: { tab: 'mycell' | 'cells' | 'me'; options: PrayerOptions; preview?: boolean; onOpenCell?: (id: number) => void }) {
  const [selected, setSelected] = useState<number>();
  // TODO(REMOVE_AFTER_BE_ROLE_API): remove these synthetic views when BE permissions are finalized.
  const previewEnabled = process.env.NODE_ENV === 'development' && preview;
  const cells = useQuery({ queryKey: ['prayers', options.viewer.userId, 'cells'], queryFn: ({ signal }) => prayerApi.cells(signal), enabled: tab !== 'me' && !previewEnabled });
  const cellItems = previewEnabled ? developmentCells(options.viewer) : cells.data;
  const active = cellItems?.find(cell => cell.id === selected) ?? cellItems?.[0];
  const members = useQuery({ queryKey: ['prayers', options.viewer.userId, 'cell-members', active?.id],
    queryFn: ({ signal }) => prayerApi.cellMembers(active!.id, signal), enabled: tab !== 'me' && Boolean(active) && !previewEnabled });

  const memberItems = previewEnabled ? developmentCellMembers(options.viewer) : members.data;
  const previewNotice = previewEnabled ? <p className={styles.previewNotice}>개발 미리보기 · 예시 데이터입니다</p> : null;
  if (tab === 'me') return <main className={styles.page}>
    {previewNotice}<p className={styles.eyebrow}>나의 기도 공간</p><h1>{options.viewer.name}</h1>
    <p className={styles.muted}>{roleNames[options.viewer.navigationRole]}</p>
    <section className={styles.section}><h2>함께하는 곳</h2>
      {options.groups.length ? options.groups.map(group => <div className={styles.row} key={group.id}><span>{group.name}</span><span className={styles.muted}>{group.type === 'MINISTRY' ? '사역팀' : '셀'}</span></div>) : <p className={styles.muted}>등록된 셀·사역팀이 없어요.</p>}
    </section>
  </main>;

  const totals = (cellItems ?? []).reduce((sum, cell) => ({ prayers: sum.prayers + cell.prayers, prayed: sum.prayed + cell.prayedThisWeek, answered: sum.answered + cell.answered }), { prayers: 0, prayed: 0, answered: 0 });
  const summary = tab === 'mycell' && active ? { prayers: active.prayers, prayed: active.prayedThisWeek, answered: active.answered } : totals;
  return <main className={styles.page}>
    {previewNotice}<p className={styles.eyebrow}>{tab === 'cells' ? '사역자' : '함께 돌보는 기도'}</p>
    <h1>{tab === 'cells' ? '셀 현황' : active?.name ?? '내 셀'}</h1>
    <ApiFeedback pending={!previewEnabled && cells.isPending} error={previewEnabled ? null : cells.error} retry={() => void cells.refetch()} />
    {cellItems && <>
      <div className={styles.stats}>
        <div><strong>{summary.prayers}</strong><span>기도제목</span></div>
        <div><strong>{summary.prayed}</strong><span>이번 주 기도 받은</span></div>
        <div><strong>{summary.answered}</strong><span>응답</span></div>
      </div>
      {tab === 'cells' ? <div className={styles.tableWrap}><table><caption className={styles.srOnly}>활성 셀별 기도 현황</caption><thead><tr><th scope="col">셀</th><th scope="col">인원</th><th scope="col">기도</th><th scope="col">기도 받은</th><th scope="col">응답</th></tr></thead>
        <tbody>{cellItems.map(cell => <tr key={cell.id}><th scope="row"><button aria-pressed={active?.id === cell.id} onClick={() => { if (previewEnabled) setSelected(cell.id); else onOpenCell?.(cell.id); }}>{cell.name}</button></th><td>{cell.members}</td><td>{cell.prayers}</td><td>{cell.prayedThisWeek}</td><td>{cell.answered}</td></tr>)}</tbody></table></div>
        : cellItems.length > 1 && <div className={styles.cellChoices}>{cellItems.map(cell => <button key={cell.id} aria-pressed={active?.id === cell.id} onClick={() => setSelected(cell.id)}>{cell.name}</button>)}</div>}
      {active && tab === 'mycell' && <section className={styles.section}><h2>{`함께하는 셀원 · ${active.members}명`}</h2>
        <ApiFeedback pending={!previewEnabled && members.isPending} error={previewEnabled ? null : members.error} retry={() => void members.refetch()} />
        {memberItems?.map(member => <div key={member.userId} className={styles.row}><div><span>{member.name}{member.userId === options.viewer.userId ? ' (나)' : ''}</span><p className={styles.muted}>{memberRoleNames[member.role] ?? '셀원'}</p></div><span className={styles.muted}>기도 {member.prayers}개</span></div>)}
        {memberItems?.length === 0 && <p className={styles.muted}>아직 등록된 셀원이 없어요.</p>}
      </section>}
      {!cellItems.length && <p className={styles.muted}>활성 셀이 없어요.</p>}
      <p className={styles.note}>나만 보기와 중보기도 요청은 셀 현황에 포함되지 않아요.</p>
    </>}
  </main>;
}
