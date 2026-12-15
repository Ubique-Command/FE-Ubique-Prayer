import styles from "./Signup.module.css";

const teams = ["예배팀", "미디어팀"];

type SignupTeamSelectorProps = {
  selectedTeams: string[];
  onToggle: (team: string) => void;
};

export function SignupTeamSelector({ selectedTeams, onToggle }: SignupTeamSelectorProps) {
  return (
    <section className={styles.group} aria-labelledby="team-label">
      <div className={styles.labelRow}>
        <h2 id="team-label" className={styles.label}>소속 팀 · 그룹</h2>
        <span className={styles.optional}>선택</span>
      </div>
      <div className={styles.pickGrid} role="group" aria-label="소속 팀 및 그룹 선택">
        {teams.map((team) => (
          <button
            key={team}
            type="button"
            className={`${styles.pick} ${selectedTeams.includes(team) ? styles.selected : ""}`}
            aria-pressed={selectedTeams.includes(team)}
            onClick={() => onToggle(team)}
          >
            {team}
          </button>
        ))}
      </div>
    </section>
  );
}
