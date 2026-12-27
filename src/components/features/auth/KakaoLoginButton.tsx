"use client";

import { Button } from "@mantine/core";
import { redirectToKakaoLogin } from "@/libs/apis";
import { Icon } from "@/components/commons/Icon";
import styles from "./KakaoLoginButton.module.css";

export function KakaoLoginButton() {
  return (
    <Button
      type="button"
      className={styles.kakaoButton}
      fullWidth
      onClick={redirectToKakaoLogin}
    >
      <Icon name="circle-dot" className={styles.kakaoIcon} />
      카카오로 시작하기
    </Button>
  );
}
