import Link from 'next/link';
import type { SavedPrayer } from '@/types/prayerCreate';
import { getPrayerAudience } from '@/libs/utils/prayer-create';
import styles from './PrayerCreate.module.css';
import { PrayerFormIcon } from './PrayerFormIcon';

interface Props { prayer: SavedPrayer; editing: boolean; onEdit: () => void }
export function PrayerCreateResult({ prayer, editing, onEdit }: Props) {
  return (
    <section className={styles.result} role="status">
      <span className={styles.resultIcon}><PrayerFormIcon name="check" /></span>
      <h2>{editing ? '기도제목을 수정했어요' : '기도제목을 올렸어요'}</h2>
      <h3>{prayer.values.title}</h3>
      <p>{getPrayerAudience(prayer.values, prayer.groupName)}</p>
      <Link className={styles.secondary} href={`/prayer-detail?id=${encodeURIComponent(prayer.id)}`}>기도제목 보기</Link>
      <Link className={styles.primary} href="/prayer-posts">함께 기도 목록으로</Link>
      <button type="button" className={styles.secondary} onClick={onEdit}>기도제목 수정하기</button>
    </section>
  );
}
