import { apiClient } from './client';
import type { ApiResponse } from '@/types/api';
import type { AnswerNews, ApiPage, ApiPost, PrayerDetail, PrayerHeart, PrayerListParams, PrayerOptions, PrayerReaction, PrayerWrite, PrayerCellSummary, PrayerCellMember } from '@/types/prayerApi';

export const prayerApi = {
  async cells(signal?: AbortSignal) {
    return (await apiClient.get<ApiResponse<PrayerCellSummary[]>>('/api/prayers/cells', { signal })).data.data;
  },
  async cellMembers(id: number, signal?: AbortSignal) {
    return (await apiClient.get<ApiResponse<PrayerCellMember[]>>(`/api/prayers/cells/${id}/members`, { signal })).data.data;
  },
  async options(signal?: AbortSignal) {
    return (await apiClient.get<ApiResponse<PrayerOptions>>('/api/prayers/options', { signal })).data.data;
  },
  async list(params: PrayerListParams, page: number, signal?: AbortSignal) {
    return (await apiClient.get<ApiResponse<ApiPage<ApiPost>>>('/api/prayers', {
      signal, params: { ...params, categories: params.categories?.length ? params.categories.join(',') : undefined, page, size: 20 },
    })).data.data;
  },
  async detail(id: string, signal?: AbortSignal) {
    return (await apiClient.get<ApiResponse<PrayerDetail>>(`/api/prayers/${encodeURIComponent(id)}`, { signal })).data.data;
  },
  async create(body: PrayerWrite) {
    return (await apiClient.post<ApiResponse<PrayerDetail>>('/api/prayers', body)).data.data;
  },
  async edit(id: string, body: PrayerWrite) {
    return (await apiClient.put<ApiResponse<PrayerDetail>>(`/api/prayers/${encodeURIComponent(id)}`, body)).data.data;
  },
  async pray(id: string) {
    return (await apiClient.post<ApiResponse<PrayerReaction>>(`/api/prayers/${encodeURIComponent(id)}/prayers`)).data.data;
  },
  async sendHeart(id: string, message: string) {
    return (await apiClient.post<ApiResponse<PrayerHeart>>(`/api/prayers/${encodeURIComponent(id)}/hearts`, { message })).data.data;
  },
  async hearts(id: string, page: number, signal?: AbortSignal) {
    return (await apiClient.get<ApiResponse<ApiPage<PrayerHeart>>>(`/api/prayers/${encodeURIComponent(id)}/hearts`, { signal, params: { page, size: 20 } })).data.data;
  },
  async answerNews(signal?: AbortSignal) {
    return (await apiClient.get<ApiResponse<AnswerNews>>('/api/prayers/answer-news', { signal })).data.data;
  },
};
