'use client';
import { useLayoutEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useApiSession } from '@/components/providers/ApiSessionProvider';
import { Icon } from '@/components/commons/Icon';
import { AdminLoginHotspot } from '@/components/features/admin-login/AdminLoginHotspot';
import { usePrayerOptions, usePrayerDayRefresh } from '@/libs/queries/prayers';
import { isCell, listParams, homeGroups } from '@/libs/utils/prayer-posts';
import { useBoard } from '@/stores/prayer-posts';
import { FilterSheet } from '@/components/features/board/Filters';
import { MyProfile } from '@/components/features/board/MyProfile';
import { MemberDirectory } from '@/components/features/board/MemberDirectory';
import { Feed } from '@/components/features/board/Feed';
import { ErrorBlock, Toggle, Toast } from '@/components/features/board/Controls';
import s from '@/components/features/board/Board.module.css';

const tabs = [
  ['home', '홈', 'home'],
  ['box', '기도함', 'book'],
  ['my', '마이', 'user'],
] as const;
export function PrayerPostsPage() {
  const router = useRouter();
  const { userId } = useApiSession();
  const options = usePrayerOptions();
  usePrayerDayRefresh();
  const board = useBoard();
  const { tab, box, hide, byMember, group, selectedUnit, filters, update, navigate, remember, scrollY } =
    board;
  const [filtering, setFiltering] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const params = listParams(board);
  const key = tab + JSON.stringify(params);
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    el.scrollTop = scrollY;
    if (scrollY <= el.scrollTop) return;
    const observer = new ResizeObserver(() => {
      el.scrollTop = scrollY;
      if (el.scrollTop >= scrollY) observer.disconnect();
    });
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, [key, scrollY, options.isSuccess]);
  if (options.isPending)
    return (
      <p className={s.empty} role="status">
        소속을 확인하고 있어요.
      </p>
    );
  if (options.isError) return <ErrorBlock error={options.error} retry={() => options.refetch()} />;
  const o = options.data;
  const clergy = o.viewer.navigationRole === 'CLERGY';
  const chips = homeGroups(o);
  const dropdown = clergy && (group === 'cells' || group === 'teams');
  const active = !!filters.term || filters.categories.length > 0;
  function open(id: number) {
    remember(scroller.current?.scrollTop ?? 0);
    router.push('/prayer-detail?id=' + id + '&from=list');
  }
  return (
    <main className={s.screen}>
      {tab === 'home' && (
        <>
          <header className={s.header}>
            <Image
              width={132}
              height={37}
              className={s.logo}
              src="/PRAYFUL_compact_horizontal.svg"
              alt="PRAYFUL"
              priority
            />
            <AdminLoginHotspot />
            <button
              className={s.icon}
              aria-label="필터"
              data-active={active}
              onClick={() => setFiltering(true)}
            >
              <Icon name="filter" />
            </button>
          </header>
          <div className={s.groups}>
            {chips.map(([id, name]) => (
              <button
                key={id}
                aria-pressed={id === group}
                onClick={() => update({ group: id, selectedUnit: undefined, byMember: false })}
              >
                {name}
              </button>
            ))}
          </div>
          {dropdown && (
            <div className={s.dropdown}>
              <select
                aria-label={group === 'cells' ? '셀 선택' : '사역팀 선택'}
                value={selectedUnit ?? ''}
                onChange={(e) =>
                  update({ selectedUnit: Number(e.target.value) || undefined, byMember: false })
                }
              >
                <option value="">{group === 'cells' ? '모든 셀' : '모든 사역팀'}</option>
                {o.feedGroups
                  .filter((g) => isCell(g) === (group === 'cells'))
                  .map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
              </select>
            </div>
          )}
          {!!params.unitId && (
            <div className={s.switchRow}>
              <Toggle
                label="구성원별로 보기"
                checked={byMember}
                onChange={() => update({ byMember: !byMember })}
              />
            </div>
          )}
        </>
      )}
      {tab === 'box' && (
        <>
          <header className={s.header}>
            <h1>기도함</h1>
          </header>
          <div className={s.tabs}>
            <button aria-pressed={box === 'mine'} onClick={() => update({ box: 'mine' })}>
              중보 요청한 기도
            </button>
            <button aria-pressed={box === 'prayed'} onClick={() => update({ box: 'prayed' })}>
              중보 중인 기도
            </button>
          </div>
          <div className={s.switchRow}>
            <Toggle
              label="응답된 기도 제외"
              checked={hide[box]}
              onChange={() => update({ hide: { ...hide, [box]: !hide[box] } })}
            />
          </div>
        </>
      )}
      <div ref={scroller} className={s.scroll}>
        {tab === 'my' ? (
          <MyProfile options={o} />
        ) : (
          <div className={s.feed}>
            {tab === 'home' && (group === 'noCell' || group === 'noTeams') ? (
              <p className={s.empty}>
                {group === 'noCell' ? '등록된 셀이 없어요.' : '가입한 사역팀이 없어요.'}
                <br />
                소속 확인은 관리자에게 문의해주세요.
              </p>
            ) : params.scope === 'MEMBERS' ? (
              <MemberDirectory userId={userId} params={params} open={open} />
            ) : (
              <Feed
                params={params}
                open={open}
                userId={userId}
                all={tab === 'home' && group === 'all'}
                box={tab === 'box' ? box : undefined}
              />
            )}
          </div>
        )}
      </div>
      {tab === 'home' && (
        <button
          className={s.fab}
          aria-label="기도제목 작성"
          onClick={() => {
            remember(scroller.current?.scrollTop ?? 0);
            router.push('/prayer-create');
          }}
        >
          <Icon name="pen" />
        </button>
      )}
      <nav className={s.nav}>
        {tabs.map(([id, label, icon]) => (
          <button key={id} aria-current={tab === id ? 'page' : undefined} onClick={() => navigate(id)}>
            <Icon name={icon} />
            {label}
          </button>
        ))}
      </nav>
      {filtering && (
        <FilterSheet
          categories={o.categories}
          value={filters}
          close={() => setFiltering(false)}
          apply={(v) => {
            update({ filters: v });
            setFiltering(false);
          }}
        />
      )}
      <Toast />
    </main>
  );
}
