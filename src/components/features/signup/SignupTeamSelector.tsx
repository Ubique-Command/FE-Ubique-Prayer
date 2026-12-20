import styles from "./Signup.module.css";
import type { CommunityUnitOption } from "@/libs/apis/communityUnits";

const teamNames = ["예배팀", "콰이어팀", "IT사역팀"];

type SignupTeamSelectorProps = {
  teams: CommunityUnitOption[];
  selectedTeamIds: number[];
  isLoading: boolean;
  isError: boolean;
  onToggle: (teamId: number) => void;
};

export function SignupTeamSelector({ teams, selectedTeamIds, isLoading, isError, onToggle }: SignupTeamSelectorProps) {
  return (
    <section className={styles.group} aria-labelledby="team-label">
      <div className={styles.labelRow}>
        <h2 id="team-label" className={styles.label}>소속 팀 · 그룹</h2>
        <span className={styles.optional}>선택</span>
      </div>
      <div className={styles.pickGrid} role="group" aria-label="소속 팀 및 그룹 선택">
        {isLoading && <p role="status">팀 목록을 불러오는 중입니다.</p>}
        {isError && <p role="status">팀 목록을 불러오지 못했습니다.</p>}
        {teamNames.map((teamName) => {
          const team = teams.find((unit) => unit.name === teamName);
          const isSelected = team ? selectedTeamIds.includes(team.unitId) : false;

          return (
            <button
              key={teamName}
              type="button"
              className={`${styles.pick} ${isSelected ? styles.selected : ""}`}
              aria-pressed={isSelected}
              disabled={!team}
              title={!team ? "활성 사역팀에서 해당 팀을 찾을 수 없습니다." : undefined}
              onClick={() => team && onToggle(team.unitId)}
            >
              {teamName}
            </button>
          );
        })}
      </div>
    </section>
  );
}
