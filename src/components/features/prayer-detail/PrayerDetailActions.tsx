import styles from './PrayerDetail.module.css';

interface Props { count: number; ready: boolean; prayedToday: boolean; onPray: () => void; onSendHeart: () => void }
export function PrayerDetailActions({ count, ready, prayedToday, onPray, onSendHeart }: Props) {
  return <section className={styles.actions} aria-label="함께 기도하기">
    <p className={styles.count} aria-live="polite">🙏 {count}번 기도 받았어요</p>
    <button type="button" className={styles.primary} disabled={!ready || prayedToday} onClick={onPray}>{prayedToday ? '✓ 오늘 기도했어요' : '🙏 기도했어요'}</button>
    {prayedToday && <p className={styles.hint}>내일 다시 할 수 있어요</p>}
    <button type="button" className={styles.secondary} onClick={onSendHeart}>💌 받은 마음 남기기</button>
  </section>;
}
