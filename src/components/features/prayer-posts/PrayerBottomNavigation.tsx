import styles from './PrayerPosts.module.css';

interface Props { mine: boolean; onTogether: () => void; onMyPosts: () => void; onMyPage: () => void }

export function PrayerBottomNavigation({ mine, onTogether, onMyPosts, onMyPage }: Props) {
  return (
    <nav className={styles.navigation} aria-label="하단 메뉴">
      <button aria-current={!mine ? 'page' : undefined} onClick={onTogether}><span aria-hidden="true">🙏</span>함께 기도</button>
      <button aria-current={mine ? 'page' : undefined} onClick={onMyPosts}><span aria-hidden="true">📝</span>내 기도제목</button>
      <button onClick={onMyPage}><span aria-hidden="true">👤</span>MY</button>
    </nav>
  );
}
