import type { PrayerPost } from '@/types/prayerPost';
import { formatPrayerDate } from '@/libs/utils/prayer-detail';
import { visibilityLabels } from '@/libs/apis';
import styles from './PrayerDetail.module.css';

interface Props { post: PrayerPost; daysRemaining: number | null }
export function PrayerDetailContent({ post, daysRemaining }: Props) {
  const updates = post.updates?.length ? post.updates : post.answer ? [{ type: 'answer' as const, text: post.answer, date: '' }] : [];
  return <>
    <div className={styles.tags}>{post.categories.map(category => <span key={category}>{category}</span>)}<span>{post.term}{daysRemaining !== null && ` · ${daysRemaining > 0 ? `D-${daysRemaining}` : '기간 종료'}`}</span><span className={styles.scope}>{visibilityLabels[post.visibility]}</span></div>
    <h2 className={styles.postTitle}>{post.title}</h2>
    <div className={styles.author}><span className={styles.avatar} style={{ background: post.color }} aria-hidden="true">{post.author.slice(-2)}</span><div><strong>{post.author}</strong><p>{post.group} · {formatPrayerDate(post.createdAt)} 작성</p></div></div>
    {post.body && <div className={styles.body}>{post.body}</div>}
    {updates.length > 0 && <section className={styles.timeline} aria-label="응답 및 근황"><h3>응답 · 근황</h3>{updates.map((update, index) => <div key={`${update.date}-${index}`}><strong>{update.type === 'answer' ? '✓ 응답됐어요' : '근황 나누기'}{update.date && ` · ${formatPrayerDate(update.date)}`}</strong><p>{update.text}</p></div>)}</section>}
  </>;
}
