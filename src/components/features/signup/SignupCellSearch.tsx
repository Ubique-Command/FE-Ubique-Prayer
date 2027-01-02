'use client';

import { useMemo, useRef, useState } from 'react';
import { Text } from '@mantine/core';
import { Icon } from '@/components/commons/Icon';
import type { CommunityUnitOption } from '@/libs/apis';
import styles from './Signup.module.css';

type SignupCellSearchProps = {
  cells: CommunityUnitOption[];
  isLoading: boolean;
  isError: boolean;
  selectedCellId: number;
  onSelect: (unitId: number) => void;
};

export function SignupCellSearch({
  cells,
  selectedCellId,
  isLoading,
  isError,
  onSelect,
}: SignupCellSearchProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const selectedCell = cells.find((cell) => cell.unitId === selectedCellId);
  // 선택된 셀 이름을 우선 표시하고, 선택 전에는 사용자가 입력한 검색어를 표시한다.
  const displayedQuery = selectedCell?.name ?? query;
  const matches = useMemo(() => {
    const keyword = query.trim().toLocaleLowerCase();
    if (!keyword || selectedCell) return [];
    return cells.filter((cell) => cell.name.toLocaleLowerCase().includes(keyword));
  }, [cells, query, selectedCell]);

  function updateQuery(value: string) {
    setQuery(value);
    setIsOpen(Boolean(value.trim()));
    if (selectedCellId !== 0) onSelect(0);
  }

  function selectCell(cell: CommunityUnitOption) {
    onSelect(cell.unitId);
    setQuery(cell.name);
    setIsOpen(false);
  }

  function clearSearch() {
    setQuery('');
    setIsOpen(false);
    if (selectedCellId !== 0) onSelect(0);
    inputRef.current?.focus();
  }

  return (
    <section className={styles.group} aria-labelledby="cell-label">
      <div className={styles.labelRow}>
        <h2 id="cell-label" className={styles.label}>
          소속 셀
        </h2>
        <span className={styles.required}>필수</span>
      </div>
      {isLoading ? (
        <Text role="status" className={styles.help}>
          셀 목록을 불러오는 중이에요.
        </Text>
      ) : isError ? (
        <Text role="alert" className={styles.help}>
          셀 목록을 불러오지 못했어요. 잠시 후 다시 시도해주세요.
        </Text>
      ) : cells.length === 0 ? (
        <Text className={styles.help}>가입할 수 있는 활성 셀이 없어요.</Text>
      ) : (
        <div className={styles.cellSearchWrap}>
          <div className={styles.cellSearchControl}>
            <input
              ref={inputRef}
              id="signup-cell-search"
              className={styles.cellSearchInput}
              type="search"
              role="combobox"
              value={displayedQuery}
              placeholder="소속 셀을 검색해주세요"
              autoComplete="off"
              aria-label="소속 셀 검색"
              aria-controls="signup-cell-search-results"
              aria-expanded={isOpen && Boolean(query.trim())}
              onFocus={() => {
                if (query.trim() && !selectedCell) setIsOpen(true);
              }}
              onBlur={() => window.setTimeout(() => setIsOpen(false), 150)}
              onChange={(event) => updateQuery(event.currentTarget.value)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter') return;
                event.preventDefault();
                if (matches[0]) selectCell(matches[0]);
                else setIsOpen(Boolean(query.trim()));
              }}
            />
            {displayedQuery && (
              <button
                type="button"
                className={styles.cellSearchClear}
                aria-label="검색어 전체 삭제"
                onClick={clearSearch}
              >
                <Icon name="close" size={15} />
              </button>
            )}
            <button
              type="button"
              className={styles.cellSearchSubmit}
              aria-label="셀 검색"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                inputRef.current?.focus();
                setIsOpen(Boolean(query.trim()) && !selectedCell);
              }}
            >
              <Icon name="search" size={19} />
            </button>
          </div>
          {isOpen && query.trim() && !selectedCell && (
            <div
              id="signup-cell-search-results"
              className={styles.cellSearchResults}
              role="listbox"
              aria-label="셀 검색 결과"
            >
              {matches.length > 0 ? (
                matches.map((cell) => (
                  <button
                    key={cell.unitId}
                    type="button"
                    role="option"
                    aria-selected={false}
                    className={styles.cellSearchOption}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => selectCell(cell)}
                  >
                    <span>{cell.name}</span>
                    {cell.cellCategory && (
                      <span className={styles.cellSearchMeta}>{cell.cellCategory}셀</span>
                    )}
                  </button>
                ))
              ) : (
                <p className={styles.cellSearchEmpty}>검색 결과가 없어요.</p>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
