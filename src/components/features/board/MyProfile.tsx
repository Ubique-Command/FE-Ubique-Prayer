import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { apiClient, getApiErrorMessage } from '@/libs/apis';
import { setAccessToken } from '@/libs/auth/session';
import { useApiSession } from '@/components/providers/ApiSessionProvider';
import { isCell } from '@/libs/utils/prayer-posts';
import { useBoard } from '@/stores/prayer-posts';
import type { PrayerOptions } from '@/types/prayerApi';
import { Confirm } from './Controls';
import s from './Board.module.css';

export function MyProfile({ options }: { options: PrayerOptions }) {
  const { viewer, groups } = options;
  const clergy = viewer.navigationRole === 'CLERGY';
  const { source } = useApiSession();
  const [intent, set] = useState<'logout' | 'withdraw'>();
  const query = useQueryClient();
  const action = useMutation({
    mutationFn: async (kind: 'logout' | 'withdraw') => {
      if (source === 'development') return;
      if (kind === 'logout') await apiClient.post('/api/auth/logout');
      else await apiClient.delete('/api/auth/me');
    },
    onSuccess: async () => {
      setAccessToken(null);
      window.sessionStorage.removeItem('ubique_access_token');
      window.sessionStorage.removeItem('ubique_dev');
      await query.cancelQueries();
      query.clear();
      useBoard.getState().reset();
      window.location.replace('/');
    },
  });
  return (
    <section className={s.profile}>
      <h1>{viewer.name}</h1>
      <h2>소속</h2>
      {clergy ? (
        <div className={s.row}>목회자</div>
      ) : (
        groups.map((g) => (
          <div key={g.id} className={s.row}>
            {g.name}
            <small>{isCell(g) ? '셀' : '사역팀'}</small>
          </div>
        ))
      )}
      {!clergy && viewer.canViewIntercession && (
        <div className={s.row}>
          중보기도팀<small>중보기도</small>
        </div>
      )}
      <p>소속을 바꾸려면 관리자에게 알려주세요.</p>
      <div className={s.account}>
        <button onClick={() => set('logout')}>로그아웃</button>
        {source !== 'development' && <button onClick={() => set('withdraw')}>탈퇴하기</button>}
      </div>
      {intent && (
        <Confirm
          title={intent === 'withdraw' ? '정말 탈퇴하시겠어요?' : '로그아웃 하시겠어요?'}
          onClose={() => {
            set(undefined);
            action.reset();
          }}
          confirm={intent === 'withdraw' ? '탈퇴하기' : '로그아웃'}
          busy={action.isPending}
          onConfirm={() => action.mutate(intent)}
        >
          {intent === 'withdraw' && (
            <p>계정 이용이 중지되고 모든 기기에서 로그아웃돼요. 작성한 글과 댓글은 자동 삭제되지 않아요.</p>
          )}
          {action.isError && <p role="alert">{getApiErrorMessage(action.error)}</p>}
        </Confirm>
      )}
    </section>
  );
}
