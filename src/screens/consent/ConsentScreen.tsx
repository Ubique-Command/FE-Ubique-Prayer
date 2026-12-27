"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Modal, Text, Title } from "@mantine/core";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import {
  consentFormSchema,
  type ConsentFormValues,
} from "@/libs/utils/consent";
import { Icon } from "@/components/commons/Icon";
import styles from "./ConsentScreen.module.css";

const consentItems = [
  { name: "terms", label: "[필수] 서비스 이용약관" },
  { name: "privacy", label: "[필수] 개인정보 수집·이용" },
  { name: "sensitiveInfo", label: "[필수] 민감정보(종교·건강 등) 처리" },
  { name: "age", label: "[필수] 만 14세 이상이에요" },
] as const;

export function ConsentScreen() {
  const router = useRouter();
  const [signupTicket, setSignupTicket] = useState<string | null>(null);
  const [viewingConsent, setViewingConsent] = useState<
    (typeof consentItems)[number] | null
  >(null);
  const {
    register,
    setValue,
    watch,
    handleSubmit,
    formState: { isValid },
  } = useForm<ConsentFormValues>({
    resolver: zodResolver(consentFormSchema),
    mode: "onChange",
    defaultValues: {
      terms: false,
      privacy: false,
      sensitiveInfo: false,
      age: false,
    },
  });
  const consentValues = watch();
  const hasAllConsents = Object.values(consentValues).every(Boolean);

  useEffect(() => {
    const ticket = new URLSearchParams(window.location.hash.slice(1)).get(
      "signupTicket",
    );
    if (!ticket) return;
    setSignupTicket(ticket);
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}`,
    );
  }, []);

  function toggleAll() {
    const nextValue = !hasAllConsents;
    consentItems.forEach(({ name }) => {
      setValue(name, nextValue, { shouldDirty: true, shouldValidate: true });
    });
  }

  function continueToSignup() {
    const destination = signupTicket
      ? `/signup#signupTicket=${encodeURIComponent(signupTicket)}`
      : "/signup";
    router.push(destination);
  }

  return (
    <main className={styles.page}>
      <section className={styles.frame} aria-labelledby="consent-title">
        <header className={styles.nav}>
          <Link
            className={styles.backButton}
            href="/"
            aria-label="로그인 화면으로 돌아가기"
          >
            <Icon name="back" />
          </Link>
        </header>
        <form
          className={styles.content}
          onSubmit={handleSubmit(continueToSignup)}
          noValidate
        >
          <Title id="consent-title" order={1} className={styles.title}>
            시작하기 전에
            <br />
            확인해 주세요
          </Title>
          <Text className={styles.description}>
            PRAYER 서비스 내에는 건강·가족 같은
          </Text>
          <Text className={styles.description}>
            민감한 이야기가 담길 수 있어요.
          </Text>
          <div
            className={styles.checklist}
            role="group"
            aria-label="필수 약관 동의"
          >
            <label className={`${styles.row} ${styles.allRow}`}>
              <input
                type="checkbox"
                checked={hasAllConsents}
                onChange={toggleAll}
              />
              <span className={styles.checkmark}>
                {/* <Icon name="check" size={14} strokeWidth={2.7} /> */}
              </span>
              <span className={styles.allLabel}>모두 동의해요</span>
            </label>
            {consentItems.map(({ name, label }) => (
              <div key={name} className={styles.row}>
                <label className={styles.itemControl}>
                  <input type="checkbox" {...register(name)} />
                  <span className={styles.checkmark}>
                    {/* <Icon name="check" size={14} strokeWidth={2.7} /> */}
                  </span>
                  <span className={styles.itemLabel}>{label}</span>
                </label>
                <button
                  type="button"
                  className={styles.viewButton}
                  onClick={() => setViewingConsent({ name, label })}
                >
                  보기
                </button>
              </div>
            ))}
          </div>
          <div className={styles.footer}>
            <Button
              type="submit"
              className={styles.submitButton}
              fullWidth
              disabled={!isValid}
            >
              다음
            </Button>
          </div>
        </form>
      </section>
      <Modal
        opened={viewingConsent !== null}
        onClose={() => setViewingConsent(null)}
        withCloseButton={false}
        centered
        padding={2}
        size={500}
        overlayProps={{ backgroundOpacity: 0.55 }}
        classNames={{ body: styles.modalBody }}
      >
        <h2 className={styles.modalTitle}>{viewingConsent?.label}</h2>
        <p className={styles.modalDescription}>
          실제 서비스 약관은 확정 후 적용될 예정이에요.
        </p>
        <button
          type="button"
          className={styles.modalClose}
          onClick={() => {
            if (viewingConsent) {
              setValue(viewingConsent.name, true, {
                shouldDirty: true,
                shouldValidate: true,
              });
            }
            setViewingConsent(null);
          }}
        >
          닫기
        </button>
      </Modal>
    </main>
  );
}
