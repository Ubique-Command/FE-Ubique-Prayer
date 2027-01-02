'use client';

import { useLayoutEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Icon } from '@/components/commons/Icon';
import { prayerApi } from '@/libs/apis';
import { usePrayerList } from '@/libs/queries/prayers';
import { memberRows, stamp } from '@/libs/utils/prayer-posts';
import { useBoard } from '@/stores/prayer-posts';
import type { Member, PrayerListParams } from '@/types/prayerApi';
import { ErrorBlock } from './Controls';
import s from './Board.module.css';

type Props = { params: PrayerListParams; open: (id: number) => void };

export function MemberDirectory({ params, open, userId }: { userId: number } & Props) {
  const { member, selectMember } = useBoard();
  const scroll = useRef<HTMLDivElement>(null);
  const roster = useQuery({
    queryKey: ['prayers', userId, 'members', params],
    queryFn: ({ signal }) => prayerApi.members(params, signal),
    refetchOnWindowFocus: true,
  });
  if (roster.isPending)
    return (
      <p className={s.empty} role="status">
        구성원을 불러오고 있어요.
      </p>
    );
  if (roster.isError) return <ErrorBlock error={roster.error} retry={() => roster.refetch()} />;
  const members = memberRows(roster.data);
  const selected = members.find((m) => m.key === member?.key);
  return (
    <>
      {members.length === 0 && <p className={s.empty}>등록된 구성원이 없어요.</p>}
      {members.map((m) => (
        <button
          type="button"
          key={m.key}
          className={s.person}
          aria-haspopup="dialog"
          onClick={() => selectMember(m.key)}
        >
          <strong>{m.name}</strong>
          <span>{m.prayerCount > 0 ? '기도제목 ' + m.prayerCount + '개' : '나눈 기도제목이 없어요'}</span>
          <Icon name="right" />
        </button>
      ))}
      {selected && member && (
        <MemberPrayers
          key={selected.key}
          person={selected}
          params={params}
          open={(id) => {
            selectMember(selected.key, scroll.current?.scrollTop ?? 0);
            open(id);
          }}
          close={() => selectMember()}
          initialScroll={member.top}
          scroll={scroll}
        />
      )}
    </>
  );
}

function MemberPrayers({
  params,
  person,
  open,
  close,
  initialScroll,
  scroll,
}: Props & {
  person: Member;
  close: () => void;
  initialScroll: number;
  scroll: React.RefObject<HTMLDivElement | null>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const list = usePrayerList({ ...params, authorId: person.userId ?? undefined }, person.userId !== null);
  const posts = list.data?.pages.flatMap((page) => page.items) ?? [];
  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);
  useLayoutEffect(() => {
    if (scroll.current && initialScroll > 0) scroll.current.scrollTop = initialScroll;
  }, [initialScroll, list.isSuccess, scroll]);
  return (
    <dialog
      ref={dialog}
      aria-labelledby="member-title"
      className={s.memberDialog}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <header className={s.header}>
        <button className={s.icon} type="button" aria-label="구성원 목록으로 돌아가기" onClick={close}>
          <Icon name="back" />
        </button>
        <h2 id="member-title" className={s.center}>
          {person.name}님의 기도제목
        </h2>
      </header>
      <div className={s.scroll} ref={scroll}>
        <div className={s.feed}>
          {person.userId === null ? (
            <p className={s.empty}>나눈 기도제목이 없어요.</p>
          ) : list.isPending ? (
            <p className={s.empty} role="status">
              불러오는 중이에요.
            </p>
          ) : list.isError && !list.isFetchNextPageError ? (
            <ErrorBlock error={list.error} retry={() => list.refetch()} />
          ) : (
            <>
              <div className={s.personCount}>기도제목 {list.data?.pages[0].total ?? 0}개</div>
              {posts.length === 0 && <p className={s.empty}>나눈 기도제목이 없어요.</p>}
              {posts.map((p) => (
                <button type="button" key={p.id} className={s.memberPost} onClick={() => open(p.id)}>
                  <span>
                    <strong>{p.title}</strong>
                    {p.status === 'ANSWERED' && <span className={s.tag}>응답된 기도</span>}
                    <small>
                      {stamp(p.createdAt)}
                      {p.daysRemaining < 0 ? ' · 기간 종료' : ''}
                    </small>
                  </span>
                  <Icon name="right" />
                </button>
              ))}
              {list.isFetchNextPageError && <p role="alert">다음 목록을 불러오지 못했어요.</p>}
              {list.hasNextPage && (
                <button
                  type="button"
                  className={s.outline}
                  disabled={list.isFetchingNextPage}
                  onClick={() => list.fetchNextPage()}
                >
                  {list.isFetchingNextPage ? '불러오는 중…' : '더 보기'}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
