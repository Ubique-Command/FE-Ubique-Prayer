"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { redirectToKakaoLogin } from "@/libs/apis";
import styles from "./KakaoLoginButton.module.css";

function LoginError() {
  const reason = useSearchParams().get("error");
  if (reason !== "kakao" && reason !== "inactive") return null;
  return <p role="alert" className={styles.loginError}>
    {reason === "inactive"
      ? "이 계정은 이용이 중지됐어요. 관리자에게 문의해주세요."
      : "카카오 로그인을 완료하지 못했어요. 다시 시도해주세요."}
  </p>;
}

export function KakaoLoginButton() {
  return (
    <>
      <Suspense fallback={null}><LoginError /></Suspense>
      <button type="button" className={styles.kakaoButton} onClick={redirectToKakaoLogin}>
        카카오로 시작하기
      </button>
    </>
  );
}
