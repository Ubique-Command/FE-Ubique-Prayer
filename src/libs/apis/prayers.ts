import { apiClient } from './client';
import type { ApiResponse } from '@/types/api';
import type {
  ApiPage,
  ApiPost,
  PrayerComment,
  PrayerDetail,
  PrayerDetailResponse,
  PrayerListParams,
  PrayerOptions,
  PrayerWrite,
  PrayerReaction,
  Member,
  Notices,
} from '@/types/prayerApi';

const root = '/api/prayers';

const path = (id: string | number) =>
  root + '/' + encodeURIComponent(id);

function normalizePrayerDetail(
  data: PrayerDetailResponse,
): PrayerDetail {
  return {
    ...data,
    updates: data.updates ?? [],
    comments: data.comments ?? [],
  };
}

export const prayerApi = {
  async options(signal?: AbortSignal) {
    return (
      await apiClient.get<ApiResponse<PrayerOptions>>(
        root + '/options',
        { signal },
      )
    ).data.data;
  },

  async list(
    params: PrayerListParams,
    page: number,
    signal?: AbortSignal,
    size = 20,
  ) {
    return (
      await apiClient.get<ApiResponse<ApiPage<ApiPost>>>(root, {
        signal,
        params: {
          ...params,
          categories: params.categories?.join(',') || undefined,
          page,
          size,
        },
      })
    ).data.data;
  },

  async members(
    { unitId, term, categories }: PrayerListParams,
    signal: AbortSignal,
  ) {
    return (
      await apiClient.get<ApiResponse<Member[]>>(
        root + '/groups/' + unitId + '/members',
        {
          signal,
          params: {
            term,
            categories: categories?.join(',') || undefined,
          },
        },
      )
    ).data.data;
  },

  async notices(signal: AbortSignal) {
    return (
      await apiClient.get<ApiResponse<Notices>>(
        root + '/notices',
        { signal },
      )
    ).data.data;
  },

  async detail(id: string, signal?: AbortSignal) {
    const { data } = await apiClient.get<
      ApiResponse<PrayerDetailResponse>
    >(path(id), { signal });

    return normalizePrayerDetail(data.data);
  },

  async create(body: PrayerWrite) {
    const { data } = await apiClient.post<
      ApiResponse<PrayerDetailResponse>
    >(root, body);

    return normalizePrayerDetail(data.data);
  },

  async edit(id: string, body: PrayerWrite) {
    const { data } = await apiClient.put<
      ApiResponse<PrayerDetailResponse>
    >(path(id), body);

    return normalizePrayerDetail(data.data);
  },

  async pray(id: string) {
    return (
      await apiClient.post<ApiResponse<PrayerReaction>>(
        path(id) + '/prayers',
      )
    ).data.data;
  },

  async comment(
    id: string,
    content: string,
    requestId: string,
  ) {
    return (
      await apiClient.post<ApiResponse<PrayerComment>>(
        path(id) + '/comments',
        { content, requestId },
      )
    ).data.data;
  },

  async read(id: string, throughId: number) {
    await apiClient.put(
      path(id) + '/comments/read',
      { throughId },
    );
  },

  async answer(post: ApiPost, answered: boolean) {
    const { data } = await apiClient.put<
      ApiResponse<PrayerDetailResponse>
    >(path(post.id) + '/answer', {
      answered,
      version: post.version,
    });

    return normalizePrayerDetail(data.data);
  },

  async remove(post: ApiPost) {
    await apiClient.delete(path(post.id), {
      params: { version: post.version },
    });
  },
};