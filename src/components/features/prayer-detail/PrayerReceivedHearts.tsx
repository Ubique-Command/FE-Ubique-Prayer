import { ApiFeedback } from '@/components/commons/ApiFeedback';
import { usePrayerHearts } from '@/libs/queries/prayers';
import { formatPrayerDate } from '@/libs/utils/prayer-detail';
import styles from './PrayerDetail.module.css';

export function PrayerReceivedHearts({ postId }: { postId: string }) {
  const hearts = usePrayerHearts(postId, true);
  const items = hearts.data?.pages.flatMap(page => page.items) ?? [];
  return <section className={styles.timeline} aria-label="받은 마음 목록">
    <h3>받은 마음 {hearts.data?.pages[0].total ?? ''}</h3>
    <ApiFeedback pending={hearts.isPending} error={hearts.error} retry={() => void hearts.refetch()} />
    {!hearts.isError && items.map(heart => <article key={heart.id} className={styles.heart}><p>{heart.message}</p><small>{heart.sender.name}{heart.group && ` · ${heart.group}`} · {formatPrayerDate(heart.createdAt)}</small></article>)}
    {hearts.isSuccess && !items.length && <p>아직 받은 마음이 없어요.</p>}
    {hearts.hasNextPage && <button onClick={() => void hearts.fetchNextPage()} disabled={hearts.isFetchingNextPage}>더 보기</button>}
  </section>;
}
