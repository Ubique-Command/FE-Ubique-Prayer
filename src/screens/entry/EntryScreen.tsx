import Link from "next/link";
import { Stack, Text, Title } from "@mantine/core";
import { KakaoLoginButton } from "@/components/features/auth";
import styles from "./EntryScreen.module.css";

export function EntryScreen() {
  return (
    <main className={styles.page}>
      <section className={styles.frame} aria-labelledby="entry-title">
        <Stack gap={0} className={styles.brand}>
          <Text className={styles.eyebrow}>유비크 기도 플랫폼</Text>
          <Title id="entry-title" order={1} className={styles.title}>
            한 편의 글처럼,
            <br />
            서로의 기도를 품어요
          </Title>
          <Text className={styles.description}>
            셀과 사역팀이 기도제목을 나누고
            <br />
            함께 기도하는 곳이에요.
          </Text>
        </Stack>
        <Stack gap={0} className={styles.actions}>
          <KakaoLoginButton />
          {/* TODO(Kakao test access): local-only entry for signed development accounts.
              Remove this shortcut after the test account invitation is accepted.
              The existing Kakao flow stays intact; production never renders this link. */}
          {process.env.NODE_ENV === "development" && (
            <Link href="/prayer-posts?dev=1" className={styles.note}>
              개발 계정으로 시작하기 (로그인 생략)
            </Link>
          )}
        </Stack>
      </section>
    </main>
  );
}
