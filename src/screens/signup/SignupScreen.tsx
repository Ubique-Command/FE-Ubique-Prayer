'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { isAxiosError } from 'axios';
import { useQueryClient } from '@tanstack/react-query';
import { Icon } from '@/components/commons/Icon';
import { SignupCellSearch, SignupTeamSearch } from '@/components/features/signup';
import { completeSignup, getSignupProfile, type SignupProfile } from '@/libs/apis';
import { useActiveCells, useActiveTeams } from '@/libs/queries/communityUnits';
import { formatPhoneNumber, signupFormSchema } from '@/libs/utils/signup';
import { useBoard } from '@/stores/prayer-posts';
import { ConsentScreen } from '@/screens/consent';
import s from './SignupScreen.module.css';

const expired = '가입 인증이 만료됐어요. 로그인 화면에서 카카오로 다시 시작해주세요.';

export function SignupScreen() {
  const router = useRouter();
  const cache = useQueryClient();
  const [step, setStep] = useState<'basic' | 'terms' | 'complete'>('basic');
  const [profile, setProfile] = useState<SignupProfile>();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [clergy, setClergy] = useState(false);
  const [cellId, setCell] = useState(0);
  const [teamIds, setTeams] = useState<number[]>([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [validated, setValidated] = useState(false);
  const [consents, setConsents] = useState({
    terms: false,
    privacy: false,
    sensitiveInfo: false,
    age: false,
  });
  const ticket = useRef('');
  const request = useRef<Promise<SignupProfile> | null>(null);
  const pending = useRef(false);
  const cells = useActiveCells();
  const teams = useActiveTeams();
  const availableTeams = (teams.data ?? []).filter((team) => team.name.trim() !== '중보기도팀');
  const selectedCell = cells.data?.some((cell) => cell.unitId === cellId);
  const input = signupFormSchema.safeParse({
    clergy,
    cellId: selectedCell ? cellId : 0,
    teamIds,
    name,
    phone,
  });
  const errors = !input.success && validated ? input.error.flatten().fieldErrors : {};

  useEffect(() => {
    const fragment = new URLSearchParams(window.location.hash.slice(1));
    if (!ticket.current) ticket.current = fragment.get('signupTicket') ?? '';
    if (fragment.has('signupTicket'))
      window.history.replaceState(
        window.history.state,
        '',
        window.location.pathname + window.location.search,
      );
    let active = true;
    const load = async () => {
      if (!ticket.current) {
        setError(expired);
        return;
      }
      try {
        const data = await (request.current ??= getSignupProfile(ticket.current));
        if (!active) return;
        setProfile(data);
        setName(data.name ?? '');
        setPhone(formatPhoneNumber((data.phoneNumber ?? '').replace(/^\+82\s*/, '0')));
        if (!data.hasEmail) setError('카카오 이메일 제공에 동의한 뒤 다시 로그인해주세요.');
      } catch {
        if (active) setError(expired);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  async function join(accepted: string[]) {
    if (pending.current || !profile?.hasEmail || !ticket.current) return;
    if (
      !input.success ||
      (!clergy && teamIds.some((id) => !availableTeams.some((team) => team.unitId === id)))
    ) {
      setStep('basic');
      setError('소속 정보를 다시 확인해주세요.');
      return;
    }
    pending.current = true;
    setSubmitting(true);
    setError('');
    try {
      const tokens = await completeSignup({
        signupTicket: ticket.current,
        name: input.data.name,
        phoneNumber: phone.replace(/\D/g, ''),
        birth: profile.birth,
        unitId: clergy ? null : cellId,
        teamIds: clergy ? [] : teamIds,
        clergy,
        consents: accepted,
        revision: 'SB-1.23',
      });
      ticket.current = '';
      request.current = null;
      window.sessionStorage.setItem('ubique_access_token', tokens.accessToken);
      window.sessionStorage.removeItem('ubique_dev');
      cache.clear();
      useBoard.getState().reset();
      setName(tokens.name);
      setStep('complete');
    } catch (e) {
      const status = isAxiosError(e) ? e.response?.status : undefined;
      const messages: Record<number, string> = {
        400: '입력한 정보와 동의 항목을 확인해주세요.',
        401: expired,
        403: clergy
          ? '목회자 등록 승인을 확인할 수 없어요. 관리자에게 문의해주세요.'
          : '교회 명단과 소속 정보를 확인해주세요. 문제가 계속되면 관리자에게 문의해주세요.',
        409: '이미 가입했거나 연결된 계정이에요. 다시 로그인해주세요.',
        412: '카카오 이메일 제공에 동의한 뒤 다시 로그인해주세요.',
      };
      setError(messages[status ?? 0] ?? '가입에 실패했어요. 잠시 후 다시 시도해주세요.');
    } finally {
      pending.current = false;
      setSubmitting(false);
    }
  }

  if (step === 'terms')
    return (
      <ConsentScreen
        values={consents}
        onChange={setConsents}
        onBack={() => {
          setStep('basic');
          setError('');
        }}
        onSubmit={join}
        busy={submitting}
        error={error}
      />
    );
  if (step === 'complete')
    return (
      <main className={s.page}>
        <section className={s.frame}>
          <div className={s.done}>
            <Image src="/PRAYFUL_compact_symbol.svg" width={100} height={97} alt="PRAYFUL" />
            <h1 className={s.title}>가입 완료!</h1>
            <p>
              {name}님, 이제 모든 준비가 끝났어요.
              <br />
              함께 기도하러 가볼까요?
            </p>
          </div>
          <footer className={s.footer}>
            <button type="button" className={s.submitButton} onClick={() => router.replace('/prayer-posts')}>
              기도하러 가기
            </button>
          </footer>
        </section>
      </main>
    );
  return (
    <main className={s.page}>
      <form
        className={s.frame}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setValidated(true);
          if (!input.success || !profile?.hasEmail) return;
          setStep('terms');
          setError('');
        }}
      >
        <header className={s.nav}>
          <Link className={s.backButton} href="/" aria-label="로그인으로 돌아가기">
            <Icon name="back" />
          </Link>
          회원가입
        </header>
        <div className={s.content}>
          <h1 className={s.title}>{clergy ? '목회자이신가요?' : 'UBIQUE 셀원이신가요?'}</h1>
          <p className={s.description}>
            {clergy
              ? '목회자는 나만 보기를 제외한 모든 기도제목을 확인할 수 있어요'
              : '소속 셀과 사역팀을 고르면 함께 기도제목을 나눌 수 있어요'}
          </p>
          {clergy ? (
            <label className={s.field}>
              소속
              <input value="목회자" readOnly />
            </label>
          ) : (
            <>
              <SignupCellSearch
                cells={cells.data ?? []}
                isLoading={cells.isLoading}
                isError={cells.isError}
                selectedCellId={cellId}
                onSelect={setCell}
              />
              {errors.cellId && (
                <p role="alert" className={s.error}>
                  {errors.cellId[0]}
                </p>
              )}
              <p className={s.hint}>목록에 셀이 없다면 IT사역팀에 문의해주세요</p>
              <SignupTeamSearch
                teams={availableTeams}
                isLoading={teams.isLoading}
                isError={teams.isError}
                selectedTeamIds={teamIds}
                onToggle={(id) =>
                  setTeams((prev) => (prev.includes(id) ? prev.filter((team) => team !== id) : [...prev, id]))
                }
              />
              <p className={s.hint}>중보기도팀은 관리자가 지정해요</p>
            </>
          )}
          <label className={s.field}>
            이름
            <input
              autoComplete="name"
              disabled={!profile}
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="이름을 입력해주세요"
            />
          </label>
          {errors.name && (
            <p role="alert" className={s.error}>
              {errors.name[0]}
            </p>
          )}
          <label className={s.field}>
            휴대폰 번호
            <input
              type="tel"
              autoComplete="tel"
              inputMode="numeric"
              disabled={!profile}
              maxLength={13}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              onBlur={() => setPhone(formatPhoneNumber(phone))}
              placeholder="휴대폰 번호를 입력해주세요"
            />
          </label>
          {errors.phone && (
            <p role="alert" className={s.error}>
              {errors.phone[0]}
            </p>
          )}
          {!profile && !error && <p role="status">카카오 정보를 불러오고 있어요.</p>}
          {error && (
            <p role="alert" className={s.error}>
              {error}
            </p>
          )}
        </div>
        <footer className={s.footer}>
          <button className={s.outline} type="button" onClick={() => setClergy(!clergy)}>
            {clergy ? '셀원입니다' : '목회자입니다'}
          </button>
          <button className={s.submitButton} type="submit" disabled={!profile?.hasEmail}>
            다음
          </button>
        </footer>
      </form>
    </main>
  );
}
