import { Title } from '@mantine/core';
import styles from './PrayerCreate.module.css';

interface Props { editing: boolean; onClose: () => void }
export function PrayerCreateHeader({ editing, onClose }: Props) {
  return (
    <header className={styles.header}>
      <button type="button" className={styles.close} aria-label="닫기" onClick={onClose}>×</button>
      <Title order={1} className={styles.title}>{editing ? '기도제목 수정' : '기도제목 올리기'}</Title>
    </header>
  );
}
