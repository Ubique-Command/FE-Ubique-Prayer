import type { PrayerPost } from '@/types/prayerPost';
import { formatPrayerDate } from '@/libs/utils/prayer-detail';
import { PrayerIcon } from '@/components/features/prayer-posts/PrayerIcon';
import { visibilityLabels } from '@/libs/apis';
import styles from './PrayerDetail.module.css';

interface Props { post: PrayerPost; daysRemaining: number | null; onRecord?: () => void }
export function PrayerDetailContent({ post, daysRemaining, onRecord }: Props) {
  const updates = post.updates?.length ? post.updates : post.answer ? [{ type: 'answer' as const, text: post.answer, date: '' }] : [];
  return <>
    <div className={styles.tags}>{post.status === 'ANSWERED' && '응답 · '}{post.categories.join(' · ')}</div>
    <h1 className={styles.postTitle}>{post.title}</h1>
    <div className={styles.author}>
      {!post.isMine && <><span>{post.author}</span><span>·</span></>}
      {(post.visibility === 'PRIVATE' || post.visibility === 'UNIT_LEADERS') && <PrayerIcon name="lock" />}
      <span>{post.visibility === 'UNIT_MEMBERS' ? post.group : post.visibility === 'UNIT_LEADERS' ? `${post.group} 셀리더만` : visibilityLabels[post.visibility]}</span>
      <span>·</span><span>{formatPrayerDate(post.createdAt)}</span><span>·</span>
      <span>{daysRemaining !== null && daysRemaining <= 0 ? '기간 종료' : `${post.endsOn.replaceAll('-', '.')}까지`}</span>
    </div>
    {post.body && <div className={styles.body}>{post.body}</div>}
    {post.isMine && <p className={styles.statline} aria-live="polite">{post.visibility === 'PRIVATE' ? '나만 보는 기도예요.' : `${post.prayerCount}번 함께 기도했어요 · 받은 마음 ${post.heartCount ?? 0}`}</p>}
    {(post.isMine || updates.length > 0) && <section className={styles.timeline} aria-label="응답과 근황">
      <h3>응답과 근황 {post.isMine && <button className={styles.recordButton} onClick={onRecord}>응답 기록하기</button>}</h3>
      {updates.length ? updates.map((update, index) => <div key={`${update.date}-${index}`}><strong>{update.type === 'answer' ? '응답' : '근황'}{update.date && ` · ${formatPrayerDate(update.date)}`}</strong><p>{update.text}</p></div>) : <p className={styles.emptyUpdates}>응답되었거나 나누고 싶은 근황이 생기면 기록해 주세요.<br />함께 기도한 분들에게 전해져요.</p>}
    </section>}
    {!post.isMine && <p className={styles.statline} aria-live="polite">{post.prayerCount}번 함께 기도했어요</p>}
  </>;
}
