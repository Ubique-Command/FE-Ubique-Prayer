"use client";

import { useRef, useState } from "react";
import styles from "./AccountMenu.module.css";

const actions = {
  consent: { label: "약관·동의 내역", description: "약관·동의 내역 조회는 준비 중이에요." },
  contact: { label: "문의하기", description: "소속이나 계정 정보 변경은 IT사역팀에 문의해 주세요." },
  logout: { label: "로그아웃", description: "로그아웃 기능은 준비 중이에요." },
  withdraw: { label: "탈퇴하기", description: "계정 탈퇴 기능은 준비 중이에요." },
} as const;

type AccountAction = keyof typeof actions;

export function AccountMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [action, setAction] = useState<AccountAction>("consent");
  const selected = actions[action];

  return (
    <>
      <ul className={styles.menu}>
        {(Object.keys(actions) as AccountAction[]).map((key) => (
          <li key={key}>
            <button className={key === "withdraw" ? styles.withdraw : undefined} type="button" onClick={() => { setAction(key); dialog.current?.showModal(); }}>
              {actions[key].label}{(key === "consent" || key === "contact") && <span aria-hidden="true">›</span>}
            </button>
          </li>
        ))}
      </ul>
      <dialog ref={dialog} className={styles.dialog} aria-labelledby="mypage-dialog-title" aria-describedby="mypage-dialog-description">
        <h2 id="mypage-dialog-title">{selected.label}</h2>
        <p id="mypage-dialog-description">{selected.description}</p>
        <form method="dialog" className={styles.controls}>
          <button type="submit" autoFocus>닫기</button>
        </form>
      </dialog>
    </>
  );
}
