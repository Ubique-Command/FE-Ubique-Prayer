import { PrayerIcon } from './PrayerIcon';
import type { PrayerNavigationRole } from '@/types/prayerApi';
import styles from './PrayerPosts.module.css';

export type PrayerTab = 'home' | 'mine' | 'mycell' | 'cells' | 'me';
interface Props { active: PrayerTab; role?: PrayerNavigationRole; onChange: (tab: PrayerTab) => void }
export function PrayerBottomNavigation({ active, role, onChange }: Props) {
  const items: { id: PrayerTab; label: string; icon: 'home' | 'book' | 'user' | 'people' | 'chart' }[] = [
    { id: 'home', label: '홈', icon: 'home' },
    ...(role === 'CLERGY' ? [{ id: 'cells' as const, label: '셀 현황', icon: 'chart' as const }] : []),
    { id: 'mine', label: '내 기도', icon: 'book' },
    ...(role === 'CELL_LEADER' ? [{ id: 'mycell' as const, label: '내 셀', icon: 'people' as const }] : []),
    { id: 'me', label: '나', icon: 'user' },
  ];
  return <nav className={styles.navigation} aria-label="하단 메뉴">
    {items.map(item => <button key={item.id} aria-current={active === item.id ? 'page' : undefined}
      onClick={() => onChange(item.id)}><PrayerIcon name={item.icon} />{item.label}</button>)}
  </nav>;
}
