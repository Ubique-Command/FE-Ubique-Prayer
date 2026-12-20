"use client";

import Link from "next/link";
import { AccountMenu } from "@/components/features/mypage";
import { MyProfileRequestError } from "@/libs/apis/mypage";
import { useMyProfile } from "@/libs/queries/mypage";
import { usePrayerFiltersStore } from "@/stores/prayer-posts";
import styles from "./MyPage.module.css";

const unitLabels: Record<string, string> = {
  NEWCOMER: "새신자 그룹",
  CELL: "셀",
  MINISTRY: "사역팀",
  INTERCESSION: "중보기도팀",
};

const roleLabels: Record<string, string> = {
  LAY: "셀원",
  CLERGY: "사역자",
  CELL_LEADER: "리더",
  CELL_ASSISTANT: "부리더",
  MINISTRY_LEADER: "팀장",
  MINISTRY_ASSISTANT: "부팀장",
};

function openPrayerTab(mine: boolean) {
  const { setMine, setSelectedCategories, setTerm, setOnlyPrayed } = usePrayerFiltersStore.getState();
  setMine(mine);
  setSelectedCategories([]);
  setTerm(null);
  setOnlyPrayed(false);
}

export function MyPage() {
  const profileQuery = useMyProfile();
  const apiProfile = profileQuery.data;
  const profile = apiProfile ? {
    name: apiProfile.name,
    role: roleLabels[apiProfile.baseRole] ?? "회원",
    memberships: apiProfile.memberships.map(({ unitId, name, unitType, roleCodes }) => ({
      id: unitId,
      name,
      label: [unitLabels[unitType] ?? "조직", ...roleCodes.flatMap((code) =>
        roleLabels[code] ? [roleLabels[code]] : [])].join(" · "),
    })),
  } : null;

  const errorStatus = profileQuery.error instanceof MyProfileRequestError
    ? profileQuery.error.status
    : undefined;
  const needsLogin = (profileQuery.isSuccess && apiProfile === null) || errorStatus === 401;

  return (
    <main className={styles.page} aria-label="마이페이지">
      <div className={styles.appbar} aria-hidden="true" />

      {profile ? (
        <>
          <section className={styles.profile} aria-label="내 정보">
            <h1>{profile.name}</h1>
            <p>{profile.role}</p>
          </section>

          <section className={styles.section} aria-labelledby="mypage-memberships">
            <h2 id="mypage-memberships">소속</h2>
            {profile.memberships.length > 0 ? (
              <ul className={styles.memberships}>
                {profile.memberships.map(({ id, name, label }) => (
                  <li key={id}><span>{name}</span><small>{label}</small></li>
                ))}
              </ul>
            ) : <p className={styles.empty}>등록된 소속이 없어요.</p>}
            <p className={styles.help}>소속을 바꾸려면 관리자에게 알려주세요.</p>
          </section>

          <section className={styles.account} aria-label="계정">
            <AccountMenu />
          </section>
        </>
      ) : (
        <section className={styles.profile} aria-label="내 정보 조회 상태">
          <h1>마이페이지</h1>
          {profileQuery.isPending ? <p role="status">내 정보를 불러오고 있어요.</p> : needsLogin ? (
            <><p>내 정보를 보려면 로그인해 주세요.</p><Link href="/">로그인</Link></>
          ) : errorStatus === 403 ? <p role="alert">이 계정의 내 정보를 조회할 수 없어요.</p> : (
            <>
              <p role="alert">{errorStatus === 404 ? "백엔드에 내 정보 조회 API가 연결되지 않았어요." : "내 정보를 불러오지 못했어요."}</p>
              <button type="button" onClick={() => void profileQuery.refetch()}>다시 시도</button>
            </>
          )}
        </section>
      )}

      <nav className={styles.tabbar} aria-label="주요 메뉴">
        <Link href="/prayer-posts" onNavigate={() => openPrayerTab(false)}>
          <span className={styles.homeIcon} aria-hidden="true" />
          홈
        </Link>
        <Link href="/prayer-posts" onNavigate={() => openPrayerTab(true)}>
          <span className={styles.docIcon} aria-hidden="true" />
          내 기도
        </Link>
        <Link href="/mypage" aria-current="page">
          <span className={styles.userIcon} aria-hidden="true" />
          나
        </Link>
      </nav>
    </main>
  );
}
