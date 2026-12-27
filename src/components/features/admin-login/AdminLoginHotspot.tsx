"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { Button, Modal, Text, TextInput } from "@mantine/core";
import { Icon } from "@/components/commons/Icon";
import styles from "./AdminLoginHotspot.module.css";

export function AdminLoginHotspot() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState("");
  const clickCount = useRef(0);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
  }, []);

  function handleClick() {
    clickCount.current += 1;
    if (resetTimer.current) clearTimeout(resetTimer.current);
    if (clickCount.current >= 3) {
      clickCount.current = 0;
      resetTimer.current = null;
      setNotice("");
      setIsOpen(true);
      return;
    }
    resetTimer.current = setTimeout(() => {
      clickCount.current = 0;
      resetTimer.current = null;
    }, 1000);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setIsSubmitting(true);
    setNotice("로그인 중이에요.");
    try {
      const response = await axios.post<{ accessToken: string }>(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/admin/login`, {
        username: form.get("username"), password: form.get("password"),
      }, { withCredentials: true, timeout: 10_000 });
      window.sessionStorage.setItem("ubique_admin_token", response.data.accessToken);
      close();
      router.push("/admin");
    } catch (error) {
      setNotice(axios.isAxiosError(error) && [401, 403].includes(error.response?.status ?? 0)
        ? "아이디 또는 비밀번호를 확인해주세요."
        : "관리자 로그인에 실패했어요. 서버 연결과 관리자 설정을 확인해주세요.");
    } finally { setIsSubmitting(false); }
  }

  function close() {
    setIsOpen(false);
    setNotice("");
  }

  return <>
    <button type="button" className={styles.hotspot} aria-label="관리자 페이지 열기" onClick={handleClick} />
    <Modal
      opened={isOpen}
      onClose={close}
      centered
      withCloseButton={false}
      padding={0}
      size={440}
      overlayProps={{ backgroundOpacity: 0.55, blur: 3 }}
      styles={{ content: { border: "1px solid var(--app-color-border-strong)", borderRadius: 16, overflow: "hidden", boxShadow: "0 18px 60px rgba(34, 34, 34, 0.18)" }, body: { padding: 0 } }}
    >
      <section className={styles.dialog} aria-labelledby="admin-login-title">
        <button type="button" className={styles.closeButton} aria-label="닫기" onClick={close}><Icon name="close" /></button>
        <h2 id="admin-login-title" className={styles.title}>관리자 페이지</h2>
        <form className={styles.form} onSubmit={handleSubmit}>
          <TextInput
            label="아이디"
            name="username"
            autoComplete="username"
            placeholder="아이디를 입력해주세요"
            required
            classNames={{ label: styles.label, input: styles.input }}
          />
          <TextInput
            type="password"
            label="비밀번호"
            name="password"
            autoComplete="current-password"
            placeholder="비밀번호를 입력해주세요"
            required
            classNames={{ label: styles.label, input: styles.input }}
          />
          {notice && <Text className={styles.notice} role="status">{notice}</Text>}
          <Button type="submit" fullWidth loading={isSubmitting} className={styles.loginButton}>로그인</Button>
        </form>
      </section>
    </Modal>
  </>;
}
