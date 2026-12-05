import styles from './PrayerPosts.module.css';

interface Props { count: number; title: string; onClick: () => void }

export function PrayerAnswerBanner({ count, title, onClick }: Props) {
  return (
    <button className={styles.banner} onClick={onClick}>
      <span className={styles.bannerIcon} aria-hidden="true">🙌</span>
      <span className={styles.bannerText}>
        <strong>내가 기도한 제목 중 {count}개가 응답됐어요</strong>
        <span>{title}</span>
      </span>
      <span aria-hidden="true">›</span>
    </button>
  );
}
