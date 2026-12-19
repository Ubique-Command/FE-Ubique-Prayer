'use client';
import { useEffect } from 'react';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApiSession } from '@/components/providers/ApiSessionProvider';
import { prayerApi } from '@/libs/apis';
import { getKstDate } from '@/libs/utils/prayer-posts';
import type { PrayerListParams } from '@/types/prayerApi';

export function usePrayerOptions() {
  const { userId } = useApiSession();
  return useQuery({ queryKey: ['prayers', userId, 'options'], queryFn: ({ signal }) => prayerApi.options(signal), refetchOnWindowFocus: true });
}
export function usePrayerList(params: PrayerListParams, enabled = true) {
  const { userId } = useApiSession();
  return useInfiniteQuery({
    enabled, queryKey: ['prayers', userId, 'list', params], initialPageParam: 0,
    queryFn: ({ pageParam, signal }) => prayerApi.list(params, pageParam, signal),
    getNextPageParam: last => (last.page + 1) * last.size < last.total ? last.page + 1 : undefined,
    refetchOnWindowFocus: true,
  });
}
export function usePrayerDetail(id?: string) {
  const { userId } = useApiSession();
  return useQuery({ queryKey: ['prayers', userId, 'detail', id], enabled: Boolean(id),
    queryFn: ({ signal }) => prayerApi.detail(id!, signal), refetchOnWindowFocus: true });
}
export function useAnswerNews() {
  const { userId } = useApiSession();
  return useQuery({ queryKey: ['prayers', userId, 'answers'], queryFn: ({ signal }) => prayerApi.answerNews(signal), refetchOnWindowFocus: true });
}
export function usePrayerHearts(id: string, enabled: boolean) {
  const { userId } = useApiSession();
  return useInfiniteQuery({ queryKey: ['prayers', userId, 'hearts', id], enabled, initialPageParam: 0,
    queryFn: ({ pageParam, signal }) => prayerApi.hearts(id, pageParam, signal),
    getNextPageParam: last => (last.page + 1) * last.size < last.total ? last.page + 1 : undefined });
}
export function usePray() {
  const invalidate = useInvalidatePrayers();
  return useMutation({ mutationFn: prayerApi.pray, onSuccess: invalidate });
}
export function useInvalidatePrayers() {
  const client = useQueryClient();
  const { userId } = useApiSession();
  return () => client.invalidateQueries({ queryKey: ['prayers', userId], predicate: query => query.queryKey[2] !== 'options' });
}
export function usePrayerDayRefresh() {
  const client = useQueryClient();
  const { userId } = useApiSession();
  useEffect(() => {
    let day = getKstDate();
    let timer: ReturnType<typeof setTimeout>;
    const update = () => {
      const now = new Date();
      if (day !== getKstDate(now)) { day = getKstDate(now); void client.invalidateQueries({ queryKey: ['prayers', userId] }); }
      const midnight = Date.parse(`${getKstDate(now)}T00:00:00+09:00`) + 86400000;
      clearTimeout(timer); timer = setTimeout(update, Math.max(1000, midnight - now.getTime() + 100));
    };
    update(); window.addEventListener('focus', update); document.addEventListener('visibilitychange', update);
    return () => { clearTimeout(timer); window.removeEventListener('focus', update); document.removeEventListener('visibilitychange', update); };
  }, [client, userId]);
}
