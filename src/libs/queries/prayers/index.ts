'use client';

import { useCallback, useEffect } from 'react';

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { useApiSession } from '@/components/providers/ApiSessionProvider';
import { prayerApi } from '@/libs/apis';
import { getKstDate } from '@/libs/utils/prayer-posts';

import type { PrayerListParams } from '@/types/prayerApi';

type PrayerUserId = ReturnType<typeof useApiSession>['userId'];

/**
 * Prayer Query Key Factory
 */
export const prayerKeys = {
  all: (userId: PrayerUserId) =>
    ['prayers', userId] as const,

  options: (userId: PrayerUserId) =>
    [...prayerKeys.all(userId), 'options'] as const,

  lists: (userId: PrayerUserId) =>
    [...prayerKeys.all(userId), 'list'] as const,

  list: (
    userId: PrayerUserId,
    params: PrayerListParams,
  ) =>
    [...prayerKeys.lists(userId), params] as const,

  details: (userId: PrayerUserId) =>
    [...prayerKeys.all(userId), 'detail'] as const,

  detail: (
    userId: PrayerUserId,
    id?: string,
  ) =>
    [...prayerKeys.details(userId), id] as const,
};

/**
 * 기도제목 작성 및 조회 옵션
 */
export function usePrayerOptions() {
  const { userId } = useApiSession();

  return useQuery({
    queryKey: prayerKeys.options(userId),

    enabled: userId != null,

    queryFn: ({ signal }) =>
      prayerApi.options(signal),

    refetchOnWindowFocus: true,
  });
}

/**
 * 기도제목 목록 조회
 */
export function usePrayerList(
  params: PrayerListParams,
  enabled = true,
) {
  const { userId } = useApiSession();

  return useInfiniteQuery({
    enabled: enabled && userId != null,

    queryKey: prayerKeys.list(userId, params),

    initialPageParam: 0,

    queryFn: ({ pageParam, signal }) =>
      prayerApi.list(params, pageParam, signal),

    getNextPageParam: (last) => {
      const nextPage = last.page + 1;

      return nextPage * last.size < last.total
        ? nextPage
        : undefined;
    },

    refetchOnWindowFocus: true,
  });
}

/**
 * 기도제목 상세 조회
 */
export function usePrayerDetail(id?: string) {
  const { userId } = useApiSession();

  return useQuery({
    queryKey: prayerKeys.detail(userId, id),

    enabled: userId != null && Boolean(id),

    queryFn: ({ signal }) => {
      if (!id) {
        throw new Error('기도제목 ID가 필요합니다.');
      }

      return prayerApi.detail(id, signal);
    },

    refetchOnWindowFocus: true,
  });
}

/**
 * 기도하기
 */
export function usePray() {
  const invalidate = useInvalidatePrayers();

  return useMutation({
    mutationFn: (id: string) =>
      prayerApi.pray(id),

    onSuccess: async () => {
      await invalidate();
    },
  });
}

/**
 * 기도제목 관련 캐시 무효화
 *
 * 작성 옵션은 기도제목 데이터 변경과 직접적인
 * 관련이 없으므로 무효화 대상에서 제외합니다.
 */
export function useInvalidatePrayers() {
  const client = useQueryClient();
  const { userId } = useApiSession();

  return useCallback(() => {
    return client.invalidateQueries({
      queryKey: prayerKeys.all(userId),

      predicate: (query) =>
        query.queryKey[2] !== 'options',
    });
  }, [client, userId]);
}

/**
 * 한국 시간 기준 날짜 변경 감지
 *
 * 날짜가 변경되면 기도 여부 및 기도 기간 등의
 * 서버 데이터를 다시 조회합니다.
 */
export function usePrayerDayRefresh() {
  const client = useQueryClient();
  const { userId } = useApiSession();

  useEffect(() => {
    if (userId == null) {
      return;
    }

    let day = getKstDate();

    let timer: ReturnType<typeof setTimeout> | undefined;

    const update = () => {
      const now = new Date();
      const currentDay = getKstDate(now);

      // 한국 시간 기준 날짜 변경 여부 확인
      if (day !== currentDay) {
        day = currentDay;

        void client.invalidateQueries({
          queryKey: prayerKeys.all(userId),

          predicate: (query) =>
            query.queryKey[2] !== 'options',
        });
      }

      // 한국 시간 기준 다음 날 자정
      const midnight =
        Date.parse(`${currentDay}T00:00:00+09:00`) +
        86_400_000;

      if (timer !== undefined) {
        clearTimeout(timer);
      }

      timer = setTimeout(
        update,
        Math.max(
          1000,
          midnight - now.getTime() + 100,
        ),
      );
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        update();
      }
    };

    update();

    window.addEventListener('focus', update);

    document.addEventListener(
      'visibilitychange',
      handleVisibilityChange,
    );

    return () => {
      if (timer !== undefined) {
        clearTimeout(timer);
      }

      window.removeEventListener('focus', update);

      document.removeEventListener(
        'visibilitychange',
        handleVisibilityChange,
      );
    };
  }, [client, userId]);
}