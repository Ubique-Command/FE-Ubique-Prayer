import { Icon } from '@/components/commons/Icon';
import styles from './PrayerPosts.module.css';
interface Props { count: number; title: string; onClick: () => void }
export function PrayerAnswerBanner({ count, title, onClick }: Props) {
  return (
    <button className={styles.banner} title={title} onClick={onClick}>
      <Icon name="bell" className={styles.bell} />
      내가 기도한 제목 중 {count}개가 응답됐어요
      <Icon name="right" />
    </button>
  );
}
