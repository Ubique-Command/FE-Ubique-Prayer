import styles from './PrayerDetail.module.css';

export function PrayerDetailHeader({ onBack, onMenu }: { onBack: () => void; onMenu?: () => void }) {
  return <header className={styles.header}><button type="button" aria-label="뒤로" onClick={onBack}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m14 5-7 7 7 7" /></svg></button>{onMenu && <button type="button" aria-label="더보기" onClick={onMenu}><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="19" cy="12" r="1.6" /></svg></button>}</header>;
}
