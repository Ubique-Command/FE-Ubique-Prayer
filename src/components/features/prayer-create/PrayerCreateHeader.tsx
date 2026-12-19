import { Title } from '@mantine/core';
import { PrayerFormIcon } from './PrayerFormIcon';
import styles from './PrayerCreate.module.css';

interface Props { editing: boolean; onClose: () => void; onPublish?: () => void; publishDisabled?: boolean }
export function PrayerCreateHeader({ editing, onClose, onPublish, publishDisabled }: Props) {
  return (
    <header className={styles.header}>
      <button type="button" className={styles.close} aria-label="닫기" onClick={onClose}><PrayerFormIcon name="close" /></button>
      <Title order={1} className={styles.title}>{editing ? '기도제목 수정' : '기도제목 쓰기'}</Title>
      {onPublish && <button type="button" className={styles.headerPublish} disabled={publishDisabled} onClick={onPublish}>{editing ? '저장' : '올리기'}</button>}
    </header>
  );
}
