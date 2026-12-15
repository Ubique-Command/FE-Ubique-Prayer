"use client";

import { Button } from "@mantine/core";
import { redirectToKakaoLogin } from "@/libs/apis";
import styles from "./KakaoLoginButton.module.css";

export function KakaoLoginButton() {
  return (
    <Button
      type="button"
      className={styles.kakaoButton}
      fullWidth
      onClick={redirectToKakaoLogin}
    >
      <span className={styles.kakaoIcon} aria-hidden="true">
        ◉
      </span>
      카카오로 시작하기
    </Button>
  );
}
