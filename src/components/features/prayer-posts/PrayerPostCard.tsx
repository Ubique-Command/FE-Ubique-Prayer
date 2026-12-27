import type { PrayerPost } from '@/types/prayerPost';
import { Icon } from '@/components/commons/Icon';
import styles from './PrayerPosts.module.css';

interface Props { post: PrayerPost; prayedToday: boolean; pending: boolean; count: number; onPray: () => void; onOpen: () => void }
const visibility = { PRIVATE: '나만 보기', UNIT_LEADERS: '셀리더, 팀리더만', UNIT_MEMBERS: '그룹', INTERCESSION: '중보기도팀' };
export function PrayerPostCard({ post, prayedToday, count, pending, onPray, onOpen }: Props) {
  const answered = post.status === 'ANSWERED';
  return <article className={styles.card}>
    <button className={styles.cardContent} onClick={onOpen} aria-label={`${post.title} 상세 보기`}>
      <span className={styles.tags}>{[answered ? '응답' : '', ...post.categories].filter(Boolean).join(' · ')}</span>
      <h2 className={styles.cardTitle}>{post.title}</h2>
      <p className={styles.description}>{answered ? post.answer : post.body || '내용 없이 제목만 나눈 기도예요.'}</p>
    </button>
    <div className={styles.cardFooter}>
      <span className={styles.metadata}>{post.author}<span>·</span>{['PRIVATE', 'UNIT_LEADERS'].includes(post.visibility) && <Icon name="lock" />}<span>{visibility[post.visibility]}</span><span>·</span><time dateTime={post.createdAt}>{post.createdAt.slice(5, 10).replace('-', '.')}</time></span>
      {post.isMine ? <span className={styles.quiet}>내 기도제목 · {count}번 기도 받음</span>
        : answered ? <span className={styles.quiet}>{count}번 함께 기도했어요</span>
        : <button className={`${styles.prayButton} ${prayedToday ? styles.prayed : ''}`} disabled={prayedToday || pending} aria-pressed={prayedToday} onClick={onPray}>
          <Icon name={prayedToday ? 'pray-done' : 'pray'} />
          {pending ? '기록 중…' : prayedToday ? '기도했어요' : '함께 기도'}
          <span className={styles.count}>{count}</span>
        </button>}
    </div>
  </article>;
}
