import { PrayerIcon } from '@/components/features/prayer-posts/PrayerIcon';
import styles from './PrayerDetail.module.css';

interface Props { count: number; ready: boolean; prayedToday: boolean; onPray: () => void; onSendHeart: () => void }
export function PrayerDetailActions({ count, ready, prayedToday, onPray, onSendHeart }: Props) {
  return <section className={styles.actions} aria-label="함께 기도하기">
    <button type="button" className={`${styles.pray} ${prayedToday ? styles.done : ''}`} disabled={!ready} aria-pressed={prayedToday} onClick={onPray}><PrayerIcon name="pray" />{prayedToday ? '오늘 기도했어요' : '함께 기도'} <span className={styles.count}>{count}</span></button>
    <button type="button" className={styles.pray} onClick={onSendHeart}><PrayerIcon name="mail" />받은 마음 남기기</button>
  </section>;
}
