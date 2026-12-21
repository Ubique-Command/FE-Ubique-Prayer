import { PrayerIcon } from './PrayerIcon';
import styles from './PrayerPosts.module.css';
interface Props { count: number; title: string; onClick: () => void }
export function PrayerAnswerBanner({ count, title, onClick }: Props) {
  return <button className={styles.banner} title={title} onClick={onClick}>내가 기도한 제목 중 {count}개가 응답됐어요<PrayerIcon name="right" /></button>;
}
