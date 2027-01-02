import Link from "next/link";
import Image from "next/image";
import { Stack, Text, Title } from "@mantine/core";
import { KakaoLoginButton } from "@/components/features/auth";
import styles from "./EntryScreen.module.css";

export function EntryScreen() {
  return (
    <main className={styles.page}>
      <section className={styles.frame} aria-labelledby="entry-title">
        <Stack gap={0} className={styles.brand}>
          <Image className={styles.logo} src="/PRAYFUL_compact_symbol.svg" alt="PRAYER" width={54} height={50} priority />
          <Title id="entry-title" order={1} className={styles.title}>
            <span className={styles.quoteLine}>너희 가운데 두 사람이</span>
            <span className={styles.quoteLine}>합심하여 무슨 일이든지 구하면,</span>
            <span className={styles.quoteLine}>하늘에 계신 내 아버지께서</span>
            <span className={styles.quoteLine}>그들에게 이루어 주실 것이다.</span>
            <span className={styles.verse}>(마태복음 18:19)</span>
          </Title>
        </Stack>
        <Stack gap={5} className={styles.actions}>
          <Text className={styles.invitation}>함께 기도하러 가볼까요?</Text>
          <KakaoLoginButton />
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
