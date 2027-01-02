import { useQuery } from '@tanstack/react-query';
import { Icon } from '@/components/commons/Icon';
import { prayerApi } from '@/libs/apis';
import { usePrayerList } from '@/libs/queries/prayers';
import { bothNotices, categoryTitle, countdown, stamp, terms, type Box } from '@/libs/utils/prayer-posts';
import { useBoard } from '@/stores/prayer-posts';
import type { ApiPost, PrayerListParams } from '@/types/prayerApi';
import { PrayerButton, ErrorBlock } from './Controls';
import s from './Board.module.css';

function Card({ post, open, box }: { post: ApiPost; open: () => void; box?: Box }) {
  return (
    <article className={s.card}>
      <button type="button" className={s.story} onClick={open}>
        <span className={s.metadata}>
          {categoryTitle(post)}
          <span className={s.tag}>{terms[post.term]}</span>
          {post.status === 'ANSWERED' && <span className={s.tag}>응답된 기도</span>}
          {box && (
            <span className={s.countdown}>
              {box === 'mine' && post.unread && '새 응원 · '}
              {countdown(post)}
            </span>
          )}
        </span>
        <strong>{post.title}</strong>
        {post.body && <span className={s.excerpt}>{post.body}</span>}
      </button>
      <div className={s.row}>
        <small>
          {post.group} {post.author.name} | {stamp(post.createdAt)}
        </small>
        <PrayerButton post={post} />
      </div>
    </article>
  );
}

export function Feed({
  params,
  userId,
  open,
  all,
  box,
}: {
  params: PrayerListParams;
  userId: number;
  open: (id: number) => void;
  all: boolean;
  box?: Box;
}) {
  const list = usePrayerList(params);
  const news = useQuery({
    queryKey: ['prayers', userId, 'notices'],
    queryFn: ({ signal }) => prayerApi.notices(signal),
    enabled: all,
    refetchOnWindowFocus: true,
  });
  const navigate = useBoard((a) => a.navigate);
  const posts = list.data?.pages.flatMap((page) => page.items) ?? [];
  if (list.isPending)
    return (
      <p className={s.empty} role="status">
        불러오는 중이에요.
      </p>
    );
  if (list.isError && !list.isFetchNextPageError)
    return <ErrorBlock error={list.error} retry={() => list.refetch()} />;
  const items = bothNotices(posts, all && !!news.data?.updates, all && !!news.data?.encouragements);
  return (
    <>
      {items.map((item) =>
        typeof item === 'string' ? (
          <button
            key={item}
            className={s.shortcut}
            onClick={() => navigate('box', item === 'updates' ? 'prayed' : 'mine')}
          >
            <Icon name={item === 'updates' ? 'bell' : 'heart'} />
            {item === 'updates'
              ? '중보 중인 기도제목에 근황이 등록되었어요.'
              : '요청한 기도제목에 응원이 등록되었어요.'}
            <Icon name="right" />
          </button>
        ) : (
          <Card key={item.id} post={item} open={() => open(item.id)} box={box} />
        ),
      )}
      {!posts.length && (
        <p className={s.empty}>
          {box === 'prayed' ? '아직 중보 중인 기도가 없어요.' : '나눈 기도제목이 없어요.'}
        </p>
      )}
      {list.isFetchNextPageError && <p role="alert">다음 목록을 불러오지 못했어요.</p>}
      {list.hasNextPage && (
        <button className={s.outline} disabled={list.isFetchingNextPage} onClick={() => list.fetchNextPage()}>
          {list.isFetchingNextPage ? '불러오는 중…' : '더 보기'}
        </button>
      )}
    </>
  );
}
