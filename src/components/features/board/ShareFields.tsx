import { useRef } from 'react';
import { privateShare, clergyShare, toggleShare, isCell } from '@/libs/utils/prayer-posts';
import type { Share, PrayerOptions } from '@/types/prayerApi';
import s from './Board.module.css';

export function ShareFields({
  options,
  shares,
  onChange,
}: {
  options: PrayerOptions;
  shares: Share[];
  onChange: (s: Share[]) => void;
}) {
  const previous = useRef<Share[]>([clergyShare]);
  const personal = shares.some((a) => a.visibility === 'PRIVATE');
  const clergy = options.viewer.navigationRole === 'CLERGY';
  const cell = options.groups.find(isCell);
  const teams = options.groups.filter((g) => !isCell(g));
  function choice(label: string, target: Share, disabled = false) {
    const selected = shares.find((a) =>
      target.visibility === 'INTERCESSION'
        ? a.visibility === 'INTERCESSION'
        : a.unitId === target.unitId && a.visibility === target.visibility,
    );
    return (
      <label key={label + '-' + target.unitId} className={s.choice}>
        <input
          type="checkbox"
          checked={!personal && !!selected}
          disabled={personal || (disabled && !selected)}
          onChange={() => onChange(toggleShare(shares, selected ?? target))}
        />
        {label}
      </label>
    );
  }
  return (
    <>
      <h3>공유 범위</h3>
      <section className={s.choices}>
        <label className={s.choice}>
          <input
            type="checkbox"
            checked={personal}
            onChange={() => {
              if (personal) onChange(previous.current);
              else {
                previous.current = shares;
                onChange([privateShare]);
              }
            }}
          />
          나만 보기
        </label>
        {!clergy && cell && (
          <>
            {choice('우리 셀 전체', { unitId: cell.id, visibility: 'UNIT_MEMBERS' })}
            {choice('우리 셀 리더·부리더만', { unitId: cell.id, visibility: 'UNIT_LEADERS' })}
          </>
        )}
        {!clergy &&
          teams.map((t) => {
            const restricted = shares.some((a) => a.unitId === t.id && a.visibility === 'UNIT_LEADERS');
            return choice(t.name + (restricted ? ' (기존 리더·부리더만)' : ''), {
              unitId: t.id,
              visibility: restricted ? 'UNIT_LEADERS' : 'UNIT_MEMBERS',
            });
          })}
        {shares
          .filter(
            (a) =>
              a.unitId !== null &&
              a.visibility !== 'INTERCESSION' &&
              (clergy || !options.groups.some((g) => g.id === a.unitId)),
          )
          .map((a) => choice('이전 소속 (해제 필요)', a))}
        {choice('중보기도팀', { visibility: 'INTERCESSION', unitId: null }, !options.intercessionAvailable)}
        <label className={s.choice}>
          <input type="checkbox" disabled checked={!personal} />
          목회자
        </label>
        <p>나만 보는 기도제목이 아닐 경우 목회자에게는 항상 기도제목이 공유됩니다.</p>
        {!options.intercessionAvailable && <p>중보기도팀 수신 설정이 필요해요.</p>}
      </section>
    </>
  );
}
