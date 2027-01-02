'use client';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useApiSession } from '@/components/providers/ApiSessionProvider';
import { Icon } from '@/components/commons/Icon';
import { Confirm, Overlay, ErrorBlock } from '@/components/features/board/Controls';
import { CategoryChips } from '@/components/features/board/Filters';
import { ShareFields } from '@/components/features/board/ShareFields';
import { usePrayerDetail, usePrayerOptions, useInvalidatePrayers } from '@/libs/queries/prayers';
import { getApiErrorCode, getApiErrorMessage, prayerApi } from '@/libs/apis';
import { defaultForm, fromPost, stamp, terms, termKeys, validWrite } from '@/libs/utils/prayer-posts';
import type { ApiPost, PrayerOptions, PrayerWrite } from '@/types/prayerApi';
import { useBoard } from '@/stores/prayer-posts';
import s from '@/components/features/board/Board.module.css';

export function PrayerCreatePage({ prayerId }: { prayerId?: string }) {
  const options = usePrayerOptions();
  const detail = usePrayerDetail(prayerId);
  const router = useRouter();
  if (options.isError || detail.isError)
    return (
      <>
        <button className={s.icon} aria-label="닫기" onClick={() => router.replace('/prayer-posts')}>
          <Icon name="close" />
        </button>
        <ErrorBlock
          error={options.error ?? detail.error}
          retry={() => {
            void options.refetch();
            if (prayerId) void detail.refetch();
          }}
        />
      </>
    );
  if (!options.data || (prayerId && !detail.data))
    return (
      <p role="status" className={s.empty}>
        불러오는 중이에요.
      </p>
    );
  if (detail.data && !detail.data.post.isMine)
    return (
      <button className={s.outline} onClick={() => router.replace('/prayer-posts')}>
        작성자만 수정할 수 있어요. 목록으로
      </button>
    );
  return <Editor key={prayerId ?? 'new'} options={options.data} original={detail.data?.post} />;
}
type Modal = 'exit' | 'load' | 'categories' | 'expand' | 'stale';
function Editor({ options, original }: { options: PrayerOptions; original?: ApiPost }) {
  const router = useRouter();
  const client = useQueryClient();
  const { userId } = useApiSession();
  const invalidate = useInvalidatePrayers();
  const [initial] = useState(() => (original ? fromPost(original) : defaultForm(options)));
  const [form, set] = useState<PrayerWrite>(initial);
  const [modal, show] = useState<Modal>();
  const [categories, pick] = useState<string[]>([]);
  const [source, setSource] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [version] = useState(original?.version);
  const { notify, navigate, update, hide } = useBoard();
  const sending = useRef(false);
  const history = useQuery({
    queryKey: ['prayers', userId, 'recent'],
    queryFn: ({ signal }) => prayerApi.list({ mine: true }, 0, signal, 6),
    enabled: modal === 'load',
  });
  const submit = useMutation({
    mutationFn: async (confirmed: boolean) => {
      const payload = {
        ...form,
        title: form.title.trim(),
        body: form.body.trim(),
        otherCategory: form.categories.includes('기타') ? form.otherCategory.trim() : '',
        version,
        confirmAudienceExpansion: confirmed,
      };
      return original ? prayerApi.edit(String(original.id), payload) : prayerApi.create(payload);
    },
    onSuccess: async (detail) => {
      client.setQueryData(['prayers', userId, 'detail', String(detail.post.id)], detail);
      await invalidate();
      if (original) {
        notify('기도제목을 수정했어요.');
        router.replace('/prayer-detail?id=' + original.id);
      } else {
        navigate('box');
        update({ hide: { ...hide, mine: true } });
        notify('기도제목을 등록했어요.');
        router.replace('/prayer-posts');
      }
    },
    onError: (e) => {
      sending.current = false;
      if (getApiErrorCode(e) === 'AUDIENCE_EXPANSION_CONFIRMATION_REQUIRED') show('expand');
      else if (getApiErrorCode(e) === 'STALE_PRAYER') show('stale');
      else setError(getApiErrorMessage(e));
    },
  });
  function save(confirmed = false) {
    if (!validWrite(form) || sending.current) return;
    sending.current = true;
    show(undefined);
    setError('');
    submit.mutate(confirmed);
  }
  function patch(value: Partial<PrayerWrite>) {
    set({ ...form, ...value });
    setError('');
  }
  function exit() {
    if (original) router.replace('/prayer-detail?id=' + original.id);
    else router.replace('/prayer-posts');
  }
  const changed = JSON.stringify(initial) !== JSON.stringify(form);
  const close = () => show(undefined);
  return (
    <main className={s.screen}>
      <header className={s.header}>
        <button
          className={s.icon}
          disabled={submit.isPending}
          aria-label="닫기"
          onClick={() => (changed ? show('exit') : exit())}
        >
          <Icon name="close" />
        </button>
        <h1 className={s.center}>기도제목 {original ? '수정' : '작성'}</h1>
      </header>
      <div className={s.scroll}>
        <fieldset className={s.form} disabled={submit.isPending}>
          {!original && (
            <button className={s.history} onClick={() => show('load')}>
              <Icon name="calendar" />
              지난 기도제목 불러오기
            </button>
          )}
          <h3>
            기도 카테고리 <small>여러 개 선택 가능</small>
          </h3>
          <button
            className={s.select}
            aria-label="기도제목 카테고리 선택"
            onClick={() => {
              pick(form.categories);
              show('categories');
            }}
          >
            {form.categories.join(' · ') || '기도제목 카테고리 선택'}
            <Icon name="right" size={15} />
          </button>
          {form.categories.includes('기타') && (
            <label className={s.field}>
              기타 카테고리
              <input
                value={form.otherCategory}
                maxLength={40}
                placeholder="카테고리를 입력해주세요"
                onChange={(e) => patch({ otherCategory: e.target.value })}
              />
              <small>{form.otherCategory.length}/40</small>
              {!form.otherCategory.trim() && <span role="alert">기타 카테고리를 입력해주세요.</span>}
            </label>
          )}
          <label className={s.field}>
            기도제목
            <input
              placeholder="기도제목을 입력해주세요"
              maxLength={40}
              value={form.title}
              onChange={(e) => patch({ title: e.target.value })}
            />
            <small>{form.title.length}/40</small>
            {form.title && !form.title.trim() && <span role="alert">기도제목을 입력해주세요.</span>}
          </label>
          <label className={s.field}>
            상세내용 (선택)
            <textarea
              rows={5}
              placeholder="함께 기도하고 싶은 내용을 나눠주세요"
              maxLength={1000}
              value={form.body}
              onChange={(e) => patch({ body: e.target.value })}
            />
            <small>{form.body.length}/1000</small>
          </label>
          <h3>기도 기간</h3>
          <div className={s.chips}>
            {termKeys.map((key) => (
              <button key={key} aria-pressed={form.term === key} onClick={() => patch({ term: key })}>
                {terms[key]}
              </button>
            ))}
          </div>
          <ShareFields
            key={source}
            options={options}
            shares={form.shares}
            onChange={(shares) => patch({ shares })}
          />
        </fieldset>
      </div>
      <footer className={s.footer}>
        {error && <p role="alert">{error}</p>}
        <button className={s.primary} disabled={submit.isPending || !validWrite(form)} onClick={() => save()}>
          {submit.isPending ? '저장 중…' : original ? '수정 완료' : '작성 완료'}
        </button>
      </footer>
      {modal === 'categories' && (
        <Overlay title="기도 카테고리 선택" sheet onClose={close}>
          <div className={s.categorySheetContent}>
            <span className={s.categorySheetDescription}>여러 개 선택 가능</span>
            <CategoryChips choices={options.categories} selected={categories} onChange={pick} />
            <button
              className={s.primary}
              disabled={!categories.length}
              onClick={() => {
                patch({ categories });
                close();
              }}
            >
              선택 완료
            </button>
          </div>
        </Overlay>
      )}
      {modal === 'load' && (
        <Overlay title="지난 기도제목 불러오기" sheet onClose={close}>
          <p>내용과 공유 범위를 가져와 새 기도제목으로 작성해요.</p>
          {history.isPending ? (
            '불러오는 중…'
          ) : history.isError ? (
            <ErrorBlock error={history.error} retry={() => history.refetch()} />
          ) : !history.data.items.length ? (
            <p>지난 기도제목이 없어요.</p>
          ) : (
            history.data.items.map((item) => (
              <button
                key={item.id}
                className={s.option}
                onClick={() => {
                  const previous = fromPost(item);
                  const allowed = previous.shares.filter((share) =>
                    share.visibility === 'INTERCESSION'
                      ? options.intercessionAvailable
                      : share.unitId === null || options.groups.some((g) => g.id === share.unitId),
                  );
                  const restricted = allowed.some(
                    (share) =>
                      share.visibility === 'UNIT_LEADERS' &&
                      options.groups.some(
                        (g) => g.id === share.unitId && ['TEAM', 'MINISTRY'].includes(g.type),
                      ),
                  );
                  if (restricted || allowed.length !== previous.shares.length) {
                    previous.shares = [{ visibility: 'PRIVATE', unitId: null }];
                    setError('현재 사용할 수 없는 공유 범위가 있어 나만 보기로 가져왔어요.');
                  } else setError('');
                  set(previous);
                  setSource(item.id);
                  close();
                }}
              >
                {item.title}
                <small>{stamp(item.createdAt)}</small>
              </button>
            ))
          )}
        </Overlay>
      )}
      {modal === 'exit' && (
        <Confirm
          title={original ? '수정 내용을 취소할까요?' : '작성을 그만둘까요?'}
          cancel={original ? '계속 수정하기' : '계속 쓰기'}
          confirm="나가기"
          onConfirm={exit}
          onClose={close}
        >
          {!original && <p>입력한 내용은 저장되지 않아요.</p>}
        </Confirm>
      )}
      {modal === 'expand' && (
        <Confirm
          title="공유 범위를 넓힐까요?"
          confirm="수정하기"
          onClose={close}
          onConfirm={() => save(true)}
        >
          <p>추가한 사람도 이 글과 기존 댓글을 볼 수 있어요.</p>
        </Confirm>
      )}
      {modal === 'stale' && (
        <Confirm
          title="다른 곳에서 수정된 글이에요"
          cancel="계속 보기"
          confirm="다시 불러오기"
          busy={loading}
          onClose={close}
          onConfirm={() => {
            setLoading(true);
            window.location.reload();
          }}
        >
          <p>다시 불러오면 입력한 내용은 사라져요.</p>
        </Confirm>
      )}
    </main>
  );
}
