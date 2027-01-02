'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useApiSession } from '@/components/providers/ApiSessionProvider';
import { Icon } from '@/components/commons/Icon';

import {
  prayerKeys,
  usePrayerDetail,
  useInvalidatePrayers,
  usePrayerDayRefresh,
} from '@/libs/queries/prayers';

import { prayerApi, getApiErrorMessage } from '@/libs/apis';
import { stamp, terms, categoryTitle } from '@/libs/utils/prayer-posts';
import { useBoard } from '@/stores/prayer-posts';

import type { ApiPost, PrayerDetail } from '@/types/prayerApi';

import {
  Confirm,
  Overlay,
  PrayerButton,
  ErrorBlock,
  Toast,
  Toggle,
} from '@/components/features/board/Controls';

import s from '@/components/features/board/Board.module.css';

export function PrayerDetailPage({
  prayerId,
  fromList,
}: {
  prayerId: string;
  fromList: boolean;
}) {
  const router = useRouter();
  const query = usePrayerDetail(prayerId);

  usePrayerDayRefresh();

  const back = () => {
    if (fromList) {
      router.back();
      return;
    }

    router.replace('/prayer-posts');
  };

  if (query.isPending) {
    return (
      <p className={s.empty} role="status">
        기도제목을 불러오고 있어요.
      </p>
    );
  }

  if (query.isError && !query.data) {
    return (
      <>
        <button
          className={s.icon}
          onClick={back}
          aria-label="뒤로"
        >
          <Icon name="back" />
        </button>

        <ErrorBlock
          error={query.error}
          retry={() => query.refetch()}
        />
      </>
    );
  }

  if (!query.data) {
    return (
      <p className={s.empty} role="status">
        기도제목을 찾을 수 없어요.
      </p>
    );
  }

  return (
    <Detail
      key={prayerId}
      data={query.data}
      back={back}
    />
  );
}

function Detail({
  data,
  back,
}: {
  data: PrayerDetail;
  back: () => void;
}) {
  const { post: p } = data;

  // 기존 캐시 및 누락된 응답 필드에 대한 방어 처리
  const comments = data.comments ?? [];

  const router = useRouter();
  const id = String(p.id);

  const { userId } = useApiSession();
  const client = useQueryClient();

  const notify = useBoard((a) => a.notify);
  const invalidate = useInvalidatePrayers();

  const [menu, setMenu] = useState<'owner' | 'delete'>();
  const [message, setMessage] = useState('');

  const request = useRef<string | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const bottom = useRef(false);

  const last = comments.reduce(
    (highest, c) => Math.max(highest, c.id),
    0,
  );

  const answered = p.status === 'ANSWERED';

  const detailKey = prayerKeys.detail(userId, id);

  /**
   * 댓글 읽음 처리
   */
  useEffect(() => {
    const element = end.current;

    if (!element || !last || p.unread !== true) {
      return;
    }

    let cancelled = false;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || cancelled) {
        return;
      }

      observer.disconnect();

      void prayerApi
        .read(id, last)
        .then(() => {
          void client.invalidateQueries({
            queryKey: prayerKeys.all(userId),
          });
        })
        .catch(() => {
          if (!cancelled) {
            notify('댓글 읽음 상태를 저장하지 못했어요.');
          }
        });
    });

    observer.observe(element);

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [id, last, p.unread, userId, client, notify]);

  /**
   * 댓글 작성 후 하단 스크롤
   */
  useEffect(() => {
    if (!bottom.current) {
      return;
    }

    end.current?.scrollIntoView({
      block: 'end',
    });

    bottom.current = false;
  }, [last]);

  /**
   * 댓글 작성
   */
  const comment = useMutation({
    mutationFn: ({
      content,
      requestId,
    }: {
      content: string;
      requestId: string;
    }) => prayerApi.comment(id, content, requestId),

    onSuccess: async (item) => {
      // 진행 중인 조회 요청이 최신 캐시를 덮어쓰지 않도록 처리
      await client.cancelQueries({
        queryKey: detailKey,
        exact: true,
      });

      request.current = null;
      setMessage('');

      bottom.current = true;

      client.setQueryData<PrayerDetail>(detailKey, (prev) => {
        if (!prev) {
          return prev;
        }

        const previousComments = prev.comments ?? [];

        const exists = previousComments.some(
          (c) => c.id === item.id,
        );

        if (exists) {
          return prev;
        }

        return {
          ...prev,
          comments: [...previousComments, item],
        };
      });

      await invalidate();
    },
  });

  /**
   * 기도 응답 상태 변경
   */
  const answer = useMutation({
    mutationFn: () => prayerApi.answer(p, !answered),

    onSuccess: async (next) => {
      await client.cancelQueries({
        queryKey: detailKey,
        exact: true,
      });

      // 기존 댓글 및 근황 데이터 보존
      client.setQueryData<PrayerDetail>(detailKey, (prev) => {
        if (!prev) {
          return next;
        }

        return {
          ...prev,
          post: {
            ...prev.post,
            ...next.post,
          },
        };
      });

      notify(
        answered
          ? '응답 표시를 해제했어요.'
          : '응답된 기도로 표시했어요.',
      );

      setMenu(undefined);

      await invalidate();
    },

    onError: (error) => {
      setMenu(undefined);
      notify(getApiErrorMessage(error));

      void invalidate();
    },
  });

  /**
   * 기도제목 삭제
   */
  const remove = useMutation({
    mutationFn: () => prayerApi.remove(p),

    onSuccess: async () => {
      await client.cancelQueries({
        queryKey: detailKey,
        exact: true,
      });

      client.removeQueries({
        queryKey: detailKey,
        exact: true,
      });

      notify('기도제목을 삭제했어요.');

      router.replace('/prayer-posts');

      // 삭제된 상세 조회를 다시 호출하지 않도록 제외
      void client.invalidateQueries({
        queryKey: prayerKeys.all(userId),
        predicate: (query) => {
          const [, , type, prayerId] = query.queryKey;

          return !(type === 'detail' && prayerId === id);
        },
      });
    },
  });

  /**
   * 댓글 전송
   */
  function send(e: FormEvent) {
    e.preventDefault();

    const content = message.trim();

    if (!content || comment.isPending) {
      return;
    }

    request.current ??= crypto.randomUUID();

    comment.mutate({
      content,
      requestId: request.current,
    });
  }

  return (
    <main className={s.screen}>
      <header className={s.header}>
        <button
          className={s.icon}
          onClick={back}
          aria-label="뒤로"
        >
          <Icon name="back" />
        </button>

        <h1 className={s.center}>기도제목</h1>

        {p.isMine && (
          <button
            className={s.icon}
            aria-label="더보기"
            onClick={() => setMenu('owner')}
          >
            ⋯
          </button>
        )}
      </header>

      <div className={s.scroll}>
        {p.isMine && !answered && (
          <div className={s.answer}>
            <b>기도가 응답되었나요?</b>

            <Toggle
              label="응답된 기도"
              checked={false}
              disabled={answer.isPending}
              onChange={() => answer.mutate()}
            />
          </div>
        )}

        <article className={s.detail}>
          <div className={s.metadata}>
            {categoryTitle(p)}

            {answered && (
              <span className={s.tag}>
                응답된 기도
              </span>
            )}
          </div>

          <h2>{p.title}</h2>

          <div className={s.row}>
            <small>
              {p.group} {p.author.name}
            </small>

            <small>{stamp(p.createdAt)}</small>
          </div>

          <Period post={p} />

          {p.body && (
            <p className={s.body}>{p.body}</p>
          )}

          <div className={s.stats}>
            <span>
              {p.participantCount != null && (
                <>
                  <b>{p.participantCount}</b>명이 함께{' '}
                </>
              )}

              <b>{p.prayerCount}</b>번 기도했어요
            </span>

            <PrayerButton post={p} />
          </div>
        </article>

        {comments.length > 0 && (
          <section className={s.comments}>
            <h3>댓글 {comments.length}</h3>

            {comments.map((c) => (
              <article key={c.id}>
                <div className={s.row}>
                  <strong>
                    {c.affiliation} {c.author.name}{' '}

                    {c.requester && (
                      <span className={s.tag}>
                        기도 요청자
                      </span>
                    )}
                  </strong>

                  <small>{stamp(c.createdAt)}</small>
                </div>

                <p>{c.content}</p>
              </article>
            ))}
          </section>
        )}

        <div className={s.marker} ref={end} />
      </div>

      <form className={s.composer} onSubmit={send}>
        {comment.isError && (
          <p role="alert">
            {getApiErrorMessage(comment.error)}
            {' '}다시 전송해주세요.
          </p>
        )}

        <div>
          <textarea
            value={message}
            maxLength={1000}
            rows={1}
            placeholder="기도하면서 받은 마음을 나눠주세요."
            aria-label="댓글"
            disabled={comment.isPending}
            onChange={(e) => {
              setMessage(e.target.value);

              // 내용이 변경되면 새로운 요청으로 처리
              request.current = null;

              if (comment.isError) {
                comment.reset();
              }
            }}
          />

          <button
            type="submit"
            aria-label="댓글 전송"
            disabled={!message.trim() || comment.isPending}
          >
            <Icon name="send" />
          </button>
        </div>

        {message && (
          <small>{message.length}/1000</small>
        )}
      </form>

      {menu === 'owner' && p.isMine && (
        <Overlay
          title="기도제목 관리"
          sheet
          onClose={() => setMenu(undefined)}
        >
          <button
            className={s.option}
            onClick={() =>
              router.replace('/prayer-create?id=' + id)
            }
          >
            수정하기
          </button>

          {answered && (
            <div className={s.option}>
              <Toggle
                label="응답된 기도"
                checked
                disabled={answer.isPending}
                onChange={() => answer.mutate()}
              />
            </div>
          )}

          <button
            className={s.option}
            onClick={() => setMenu('delete')}
          >
            삭제하기
          </button>
        </Overlay>
      )}

      {menu === 'delete' && p.isMine && (
        <Confirm
          title="기도제목을 삭제할까요?"
          confirm="삭제하기"
          busy={remove.isPending}
          onConfirm={() => remove.mutate()}
          onClose={() => {
            if (remove.isPending) {
              return;
            }

            setMenu(undefined);
            remove.reset();
          }}
        >
          <p>
            댓글과 기도 기록도 함께 삭제되며
            되돌릴 수 없어요.
          </p>

          {remove.isError && (
            <p role="alert">
              {getApiErrorMessage(remove.error)}
            </p>
          )}
        </Confirm>
      )}

      <Toast />
    </main>
  );
}

function Period({ post }: { post: ApiPost }) {
  return (
    <div className={s.period}>
      <Icon name="calendar" />

      {post.daysRemaining < 0 ? (
        '기간 종료'
      ) : (
        <>
          기도 기간 {terms[post.term]} ·{' '}
          {stamp(post.createdAt).slice(0, 5)} –{' '}
          {post.endsOn.slice(5).replace('-', '.')}{' '}

          <b>
            {post.daysRemaining === 0
              ? 'D-DAY'
              : `D-${post.daysRemaining}`}
          </b>
        </>
      )}
    </div>
  );
}