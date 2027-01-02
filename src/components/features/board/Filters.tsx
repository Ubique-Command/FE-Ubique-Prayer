import { useState } from 'react';
import { Overlay } from './Controls';
import { terms, termKeys, type Filters } from '@/libs/utils/prayer-posts';
import s from './Board.module.css';

export function CategoryChips({
  choices,
  selected,
  onChange,
  allowAll,
}: {
  choices: string[];
  selected: string[];
  onChange: (value: string[]) => void;
  allowAll?: boolean;
}) {
  return (
    <div className={s.chips}>
      {allowAll && (
        <button type="button" aria-pressed={!selected.length} onClick={() => onChange([])}>
          전체
        </button>
      )}
      {choices.map((c) => (
        <button
          key={c}
          type="button"
          aria-pressed={selected.includes(c)}
          onClick={() => onChange(selected.includes(c) ? selected.filter((v) => v !== c) : [...selected, c])}
        >
          {c}
        </button>
      ))}
    </div>
  );
}
export function FilterSheet({
  categories,
  value,
  apply,
  close,
}: {
  categories: string[];
  value: Filters;
  apply: (v: Filters) => void;
  close: () => void;
}) {
  const [draft, set] = useState<Filters>(value);
  return (
    <Overlay title="필터" onClose={close} sheet>
      <button type="button" className={s.reset} onClick={() => set({ categories: [] })}>
        ↻ 초기화
      </button>
      <h3>기도 카테고리</h3>
      <CategoryChips
        choices={categories}
        selected={draft.categories}
        allowAll
        onChange={(next) => set({ ...draft, categories: next })}
      />
      <h3>기도 기간</h3>
      <div className={s.chips}>
        {[undefined, ...termKeys].map((t) => (
          <button
            key={t ?? 'all'}
            type="button"
            aria-pressed={draft.term === t}
            onClick={() => set({ ...draft, term: t })}
          >
            {t ? terms[t] : '전체'}
          </button>
        ))}
      </div>
      <button type="button" className={s.primary} onClick={() => apply(draft)}>
        적용하기
      </button>
    </Overlay>
  );
}
