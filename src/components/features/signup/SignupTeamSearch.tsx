'use client';

import { useMemo, useRef, useState } from 'react';
import { Icon } from '@/components/commons/Icon';
import type { CommunityUnitOption } from '@/libs/apis/communityUnits';
import styles from './Signup.module.css';

type SignupTeamSearchProps = {
  teams: CommunityUnitOption[];
  selectedTeamIds: number[];
  isLoading: boolean;
  isError: boolean;
  onToggle: (teamId: number) => void;
};

export function SignupTeamSearch({
  teams,
  selectedTeamIds,
  isLoading,
  isError,
  onToggle,
}: SignupTeamSearchProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  // 선택된 ID 순서대로 팀 이름을 찾아 검색창 아래 칩으로 표시한다.
  const selectedTeams = teams.filter((team) => selectedTeamIds.includes(team.unitId));

  const matches = useMemo(() => {
    const keyword = query.trim().toLocaleLowerCase();
    if (!keyword) return [];
    return teams.filter(
      (team) => team.name.toLocaleLowerCase().includes(keyword) && !selectedTeamIds.includes(team.unitId),
    );
  }, [teams, query, selectedTeamIds]);

  function selectTeam(team: CommunityUnitOption) {
    if (selectedTeamIds.includes(team.unitId)) return;
    onToggle(team.unitId);
    setQuery('');
    setIsOpen(false);
  }

  function clearSearch() {
    setQuery('');
    setIsOpen(false);
    inputRef.current?.focus();
  }

  return (
    <section className={styles.group} aria-labelledby="team-label">
      <div className={styles.labelRow}>
        <h2 id="team-label" className={styles.label}>
          소속 사역팀
        </h2>
      </div>
      {isLoading ? (
        <p role="status" className={styles.help}>
          팀 목록을 불러오는 중입니다.
        </p>
      ) : isError ? (
        <p role="alert" className={styles.help}>
          팀 목록을 불러오지 못했습니다.
        </p>
      ) : teams.length === 0 ? (
        <p className={styles.help}>선택할 수 있는 활성 사역팀이 없어요.</p>
      ) : (
        <div className={styles.teamSearchWrap}>
          <div className={styles.teamSearchControl}>
            <input
              ref={inputRef}
              id="signup-team-search"
              className={styles.teamSearchInput}
              type="search"
              role="combobox"
              value={query}
              placeholder="사역팀을 검색해주세요"
              autoComplete="off"
              aria-label="소속 사역팀 검색"
              aria-controls="signup-team-search-results"
              aria-expanded={isOpen && Boolean(query.trim())}
              onFocus={() => {
                if (query.trim()) setIsOpen(true);
              }}
              onBlur={() => window.setTimeout(() => setIsOpen(false), 150)}
              onChange={(event) => {
                const value = event.currentTarget.value;
                setQuery(value);
                setIsOpen(Boolean(value.trim()));
              }}
              onKeyDown={(event) => {
                if (event.key !== 'Enter') return;
                event.preventDefault();
                if (matches[0]) selectTeam(matches[0]);
                else setIsOpen(Boolean(query.trim()));
              }}
            />
            {query && (
              <button
                type="button"
                className={styles.teamSearchClear}
                aria-label="검색어 전체 삭제"
                onClick={clearSearch}
              >
                <Icon name="close" size={15} />
              </button>
            )}
            <button
              type="button"
              className={styles.teamSearchSubmit}
              aria-label="사역팀 검색"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                inputRef.current?.focus();
                setIsOpen(Boolean(query.trim()));
              }}
            >
              <Icon name="search" size={19} />
            </button>
          </div>
          {isOpen && query.trim() && (
            <div
              id="signup-team-search-results"
              className={styles.teamSearchResults}
              role="listbox"
              aria-label="사역팀 검색 결과"
              aria-multiselectable="true"
            >
              {matches.length > 0 ? (
                matches.map((team) => (
                  <button
                    key={team.unitId}
                    type="button"
                    role="option"
                    aria-selected={false}
                    className={styles.teamSearchOption}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => selectTeam(team)}
                  >
                    {team.name}
                  </button>
                ))
              ) : (
                <p className={styles.teamSearchEmpty}>추가할 수 있는 검색 결과가 없어요.</p>
              )}
            </div>
          )}
          {selectedTeams.length > 0 && (
            <div className={styles.teamSelectedList} role="group" aria-label="선택한 사역팀">
              {selectedTeams.map((team) => (
                <span key={team.unitId} className={styles.teamSelectedChip}>
                  <span>{team.name}</span>
                  <button
                    type="button"
                    className={styles.teamRemove}
                    aria-label={team.name + ' 선택 해제'}
                    onClick={() => onToggle(team.unitId)}
                  >
                    <Icon name="close" size={13} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
