import { Title } from '@mantine/core';
import styles from './PrayerDetail.module.css';

export function PrayerDetailHeader({ onBack }: { onBack: () => void }) {
  return <header className={styles.header}><button type="button" aria-label="뒤로" onClick={onBack}>‹</button><Title order={1}>기도제목</Title></header>;
}
