import styles from './PrayerPosts.module.css';
interface Props {
  groups: { id: string; name: string }[]; categories: readonly string[]; terms: { value: string; label: string }[];
  group: string; selectedCategories: string[]; term: string | null; onlyPrayed: boolean;
  onGroupChange: (group: string) => void; onTogglePrayed: () => void;
  onCategoryToggle: (category: string) => void; onTermToggle: (term: string) => void;
}
export function PrayerPostsFilters({ groups, categories, terms, group, selectedCategories, term, onlyPrayed, onGroupChange, onTogglePrayed, onCategoryToggle, onTermToggle }: Props) {
  return <>
    <div className={styles.chips} role="group" aria-label="소속 그룹">{groups.map(item => <button key={item.id} className={`${styles.chip} ${group === item.id ? styles.groupActive : ''}`} aria-pressed={group === item.id} onClick={() => onGroupChange(item.id)}>{item.name}</button>)}</div>
    <div className={styles.chips} role="group" aria-label="기도제목 필터">
      <button className={`${styles.chip} ${onlyPrayed ? styles.filterActive : ''}`} aria-pressed={onlyPrayed} onClick={onTogglePrayed}>🙏 내가 기도한</button><span className={styles.separator} />
      {categories.map(category => <button key={category} className={`${styles.chip} ${selectedCategories.includes(category) ? styles.filterActive : ''}`} aria-pressed={selectedCategories.includes(category)} onClick={() => onCategoryToggle(category)}>{category}</button>)}<span className={styles.separator} />
      {terms.map(item => <button key={item.value} className={`${styles.chip} ${term === item.value ? styles.filterActive : ''}`} aria-pressed={term === item.value} onClick={() => onTermToggle(item.value)}>{item.label}</button>)}
    </div>
  </>;
}
