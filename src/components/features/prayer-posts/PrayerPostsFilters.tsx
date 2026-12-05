import styles from './PrayerPosts.module.css';

interface Props {
  groups: readonly string[];
  categories: readonly string[];
  terms: readonly string[];
  group: string;
  selectedCategories: string[];
  term: string | null;
  onlyPrayed: boolean;
  onGroupChange: (group: string) => void;
  onTogglePrayed: () => void;
  onCategoryToggle: (category: string) => void;
  onTermToggle: (term: string) => void;
}

export function PrayerPostsFilters({ groups, categories, terms, group, selectedCategories, term, onlyPrayed, onGroupChange, onTogglePrayed, onCategoryToggle, onTermToggle }: Props) {
  return (
    <>
      <div className={styles.chips} role="group" aria-label="소속 그룹">
        {groups.map(item => <button key={item} className={`${styles.chip} ${group === item ? styles.groupActive : ''}`} aria-pressed={group === item} onClick={() => onGroupChange(item)}>{item}</button>)}
      </div>
      <div className={styles.chips} role="group" aria-label="기도제목 필터">
        <button className={`${styles.chip} ${onlyPrayed ? styles.filterActive : ''}`} aria-pressed={onlyPrayed} onClick={onTogglePrayed}>🙏 내가 기도한</button>
        <span className={styles.separator} />
        {categories.map(category => <button key={category} className={`${styles.chip} ${selectedCategories.includes(category) ? styles.filterActive : ''}`} aria-pressed={selectedCategories.includes(category)} onClick={() => onCategoryToggle(category)}>{category}</button>)}
        <span className={styles.separator} />
        {terms.map(item => <button key={item} className={`${styles.chip} ${term === item ? styles.filterActive : ''}`} aria-pressed={term === item} onClick={() => onTermToggle(item)}>{item}</button>)}
      </div>
    </>
  );
}
