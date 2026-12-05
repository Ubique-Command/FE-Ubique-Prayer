import styles from './PrayerPosts.module.css';

interface Props { onTogether: () => void; onMyPosts: () => void; onMyPage: () => void }

export function PrayerBottomNavigation({ onTogether, onMyPosts, onMyPage }: Props) {
  return (
    <nav className={styles.navigation} aria-label="하단 메뉴">
      <button aria-current="page" onClick={onTogether}><span aria-hidden="true">🙏</span>함께 기도</button>
      <button onClick={onMyPosts}><span aria-hidden="true">📝</span>내 기도제목</button>
      <button onClick={onMyPage}><span aria-hidden="true">👤</span>MY</button>
    </nav>
  );
}
