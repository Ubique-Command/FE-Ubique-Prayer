"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Text, Title } from "@mantine/core";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { isAxiosError } from "axios";
import { Icon } from "@/components/commons/Icon";
import {
  SignupCellSelector,
  SignupMemberFields,
  SignupTeamSelector,
} from "@/components/features/signup";
import { completeSignup, getSignupProfile } from "@/libs/apis";
import { useActiveCells, useActiveMinistries } from "@/libs/queries/communityUnits";
import { formatPhoneNumber, signupFormSchema, type SignupFormValues } from "@/libs/utils/signup";
import styles from "@/components/features/signup/Signup.module.css";

export function SignupScreen() {
  const router = useRouter();
  const [notice, setNotice] = useState("");
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasKakaoEmail, setHasKakaoEmail] = useState(false);
  const signupTicketRef = useRef<string | null>(null);
  const profileRequestRef = useRef<ReturnType<typeof getSignupProfile> | null>(null);
  // 소속 셀 목록 조회
  const { data: cells = [], isLoading: isCellsLoading, isError: isCellsError } = useActiveCells();
  const { data: teams = [], isLoading: isTeamsLoading, isError: isTeamsError } = useActiveMinistries();
  const {
    control,
    getValues,
    handleSubmit,
    register,
    setValue,
    formState: { errors, isValid },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupFormSchema),
    mode: "onChange",
    defaultValues: { cellId: 0, teamIds: [], name: "", phone: "", birth: "" },
  });
  const selectedCellId = useWatch({ control, name: "cellId" });
  const selectedTeamIds = useWatch({ control, name: "teamIds" });
  const canStart = isValid && cells.some((cell) => cell.unitId === selectedCellId)
    && !isCellsLoading && !isCellsError && !isProfileLoading && !isSubmitting && hasKakaoEmail;

  useEffect(() => {
    const signupTicket = signupTicketRef.current
      ?? new URLSearchParams(window.location.hash.slice(1)).get("signupTicket");
    if (!signupTicket) {
      setNotice("카카오 인증 정보가 없거나 만료되었습니다. 카카오 로그인을 다시 진행해주세요.");
      return;
    }

    signupTicketRef.current = signupTicket;
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);

    let isMounted = true;
    setIsProfileLoading(true);
    const profileRequest = profileRequestRef.current ?? getSignupProfile(signupTicket);
    profileRequestRef.current = profileRequest;
    profileRequest
      .then((profile) => {
        if (!isMounted) return;
        if (profile.name) setValue("name", profile.name, { shouldValidate: true });
        if (profile.phoneNumber) setValue("phone", formatPhoneNumber(profile.phoneNumber), { shouldValidate: true });
        if (profile.birth) setValue("birth", profile.birth, { shouldValidate: true });
        setHasKakaoEmail(profile.hasEmail);
        setNotice(!profile.hasEmail
          ? "카카오에서 이메일을 받지 못했습니다. 카카오 동의항목을 확인하고 다시 로그인해주세요."
          : profile.name || profile.phoneNumber
            ? "카카오에서 제공된 정보를 불러왔습니다."
            : "카카오에서 이름과 휴대폰 정보를 불러오지 못했습니다. 직접 입력해주세요.");
      })
      .catch(() => {
        if (isMounted) setNotice("카카오 로그인이 만료되었거나 유효하지 않습니다. 카카오 로그인을 다시 진행해주세요.");
      })
      .finally(() => {
        if (isMounted) setIsProfileLoading(false);
      });
    return () => { isMounted = false; };
  }, [setValue]);

  function toggleTeam(teamId: number) {
    const currentTeamIds = getValues("teamIds");
    const nextTeamIds = currentTeamIds.includes(teamId)
      ? currentTeamIds.filter((currentTeamId) => currentTeamId !== teamId)
      : [...currentTeamIds, teamId];
    setValue("teamIds", nextTeamIds, { shouldDirty: true, shouldValidate: true });
  }

  async function onSubmit(values: SignupFormValues) {
    const signupTicket = signupTicketRef.current;
    if (!signupTicket) {
      setNotice("가입 인증 정보가 없습니다. 카카오 로그인을 다시 진행해주세요.");
      return;
    }
    setIsSubmitting(true);
    setNotice("");
    try {
      const tokens = await completeSignup({
        signupTicket,
        name: values.name.trim(),
        phoneNumber: values.phone.replace(/\D/g, ""),
        birth: values.birth || null,
        cellId: values.cellId,
        teamIds: values.teamIds,
      });
      window.sessionStorage.setItem("ubique_access_token", tokens.accessToken);
      router.replace("/prayer-posts");
    } catch (error: unknown) {
      if (isAxiosError(error) && error.response?.status === 403) {
        setNotice("교회 명단에서 정보를 확인하지 못했습니다. 관리자에게 문의해주세요.");
      } else if (isAxiosError(error) && error.response?.status === 409) {
        setNotice("이미 가입되었거나 연결된 계정입니다. 로그인을 다시 시도해주세요.");
      } else if (isAxiosError(error) && error.response?.status === 412) {
        setNotice("카카오에서 이메일을 제공하지 않아 가입할 수 없습니다. 카카오 동의항목을 확인해주세요.");
      } else {
        setNotice("회원가입을 완료하지 못했습니다. 입력한 정보를 확인하고 다시 시도해주세요.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className={styles.page}>
      <section className={styles.frame} aria-labelledby="signup-title">
        <header className={styles.nav}>
          <Link className={styles.backButton} href="/consent" aria-label="약관 동의로 돌아가기"><Icon name="back" /></Link>
          <Title id="signup-title" order={1} className={styles.navTitle}>소속 · 정보 입력</Title>
          <span className={styles.navSpacer} aria-hidden="true" />
        </header>
        <form className={styles.content} onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className={styles.intro}>
            <Title order={2} className={styles.title}>어느 셀에서<br />함께하고 있나요?</Title>
          </div>
          <SignupCellSelector
            cells={cells}
            isLoading={isCellsLoading}
            isError={isCellsError}
            selectedUnitId={selectedCellId}
            onSelect={(cellId) => {
              setValue("cellId", cellId, { shouldDirty: true, shouldValidate: true });
              setNotice("");
            }}
          />
          <SignupTeamSelector teams={teams} selectedTeamIds={selectedTeamIds} isLoading={isTeamsLoading} isError={isTeamsError} onToggle={toggleTeam} />
          <SignupMemberFields register={register} errors={errors} onChange={() => setNotice("")} />
          {isProfileLoading && <Text role="status" className={styles.notice}>카카오 정보를 불러오는 중입니다.</Text>}
          {notice && <Text role="status" className={styles.notice}>{notice}</Text>}
          <div className={styles.footer}>
            <Button type="submit" className={styles.submitButton} fullWidth disabled={!canStart} loading={isSubmitting}>
              시작하기
            </Button>
          </div>
        </form>
      </section>
    </main>
  );
}




