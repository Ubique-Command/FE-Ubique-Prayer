import { Text } from "@mantine/core";
import type { CommunityUnitOption } from "@/libs/apis";
import styles from "./Signup.module.css";

type SignupCellSelectorProps = {
  cells: CommunityUnitOption[];
  isLoading: boolean;
  isError: boolean;
  selectedUnitId: number;
  onSelect: (unitId: number) => void;
};

export function SignupCellSelector({
  cells,
  isLoading,
  isError,
  selectedUnitId,
  onSelect,
}: SignupCellSelectorProps) {
  return (
    <section className={styles.group} aria-labelledby="cell-label">
      <div className={styles.labelRow}>
        <h2 id="cell-label" className={styles.label}>소속 셀</h2>
        <span className={styles.required}>필수</span>
      </div>
      <div className={styles.pickGrid} role="group" aria-label="소속 셀 선택">
        {isLoading ? (
          <Text className={styles.help}>셀 목록을 불러오는 중이에요.</Text>
        ) : isError ? (
          <Text role="alert" className={styles.help}>
            셀 목록을 불러오지 못했어요. 잠시 후 다시 시도해주세요.
          </Text>
        ) : cells.length === 0 ? (
          <Text className={styles.help}>가입할 수 있는 활성 셀이 없어요.</Text>
        ) : (
          cells.map((cell) => (
            <button
              key={cell.unitId}
              type="button"
              className={`${styles.pick} ${selectedUnitId === cell.unitId ? styles.selected : ""}`}
              aria-pressed={selectedUnitId === cell.unitId}
              onClick={() => onSelect(cell.unitId)}
            >
              {cell.name}
            </button>
          ))
        )}
      </div>
    </section>
  );
}
