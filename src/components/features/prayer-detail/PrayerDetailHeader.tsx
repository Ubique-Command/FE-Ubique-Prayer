import { Icon } from '@/components/commons/Icon';
import styles from './PrayerDetail.module.css';

export function PrayerDetailHeader({ onBack, onMenu }: { onBack: () => void; onMenu?: () => void }) {
  return (
    <header className={styles.header}>
      <button type="button" aria-label="뒤로" onClick={onBack}><Icon name="back" /></button>
      {onMenu && <button type="button" aria-label="더보기" onClick={onMenu}><Icon name="more" /></button>}
    </header>
  );
}
