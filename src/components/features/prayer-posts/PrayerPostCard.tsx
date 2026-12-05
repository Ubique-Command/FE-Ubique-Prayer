import { Box, Text } from '@mantine/core';
import type { PrayerPost } from '@/types/prayerPost';
import styles from './PrayerPosts.module.css';

interface Props { post: PrayerPost; prayedToday: boolean; pending: boolean; count: number; onPray: () => void; onOpen: () => void }
export function PrayerPostCard({ post, prayedToday, count, pending, onPray, onOpen }: Props) {
  return (
    <Box component="article" className={styles.card}>
      <button className={styles.cardContent} onClick={onOpen} aria-label={`${post.title} 상세 보기`}>
        <span className={styles.tags}>{[...post.categories, post.term].map(tag => <span className={styles.tag} key={tag}>{tag}</span>)}</span>
        <Text component="h2" className={styles.cardTitle}>{post.title}</Text>
        <Text className={styles.description}>{post.body}</Text>
        {post.answer && <Text className={styles.answer}>🙌 {post.answer}</Text>}
      </button>
      <div className={styles.cardFooter}>
        <span className={styles.avatar} style={{ background: post.color }} aria-hidden="true">{post.author.slice(-2)}</span>
        <div className={styles.authorInfo}><Text fw={700}>{post.author}{post.isMine && <span className={styles.muted}> (나)</span>}</Text>
          <Text className={styles.metadata}>🙏 {count}{post.isMine && post.heartCount ? `　💌 ${post.heartCount}` : ''}　{post.createdAt.slice(5, 10).replace('-', '.')}</Text>
        </div>
        {post.isMine ? <span className={styles.ownPost}>내 기도제목</span> : <button className={styles.prayButton} disabled={prayedToday || pending} onClick={onPray}>{pending ? '기록 중…' : prayedToday ? '✓ 오늘 기도함' : '🙏 기도했어요'}</button>}
      </div>
    </Box>
  );
}
