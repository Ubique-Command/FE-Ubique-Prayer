import axios from "axios";
import type { CommunityUnitOption, ModifyCellPayload } from "./communityUnits";

const adminClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  timeout: 10_000,
  withCredentials: true,
});

export type AdminCommunityUnit = CommunityUnitOption & {
  unitType: "NEWCOMER" | "CELL" | "MINISTRY" | "INTERCESSION" | "TEAM";
  status: "ACTIVE" | "INACTIVE";
  description: string | null;
};

export type CreateCommunityUnitPayload = {
  unitType: AdminCommunityUnit["unitType"];
  name: string;
  cellCategory: "S" | "A" | "B" | "C" | null;
  description: string | null;
};

adminClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = window.sessionStorage.getItem("ubique_admin_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function getCommunityUnits() {
  const { data } = await adminClient.get<AdminCommunityUnit[]>("/api/admin/community-units");
  return data;
}

export async function createCommunityUnit(payload: CreateCommunityUnitPayload) {
  const { data } = await adminClient.post<AdminCommunityUnit>("/api/admin/community-units", payload);
  return data;
}

export async function importCommunityUnits(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await adminClient.post<AdminCommunityUnit[]>("/api/admin/community-units/import", formData);
  return data;
}

export async function updateAdminCell(payload: ModifyCellPayload) {
  const { data } = await adminClient.post<CommunityUnitOption>("/api/community-units/cells/modify", payload);
  return data;
}

export async function deleteAdminCell(unitId: number) {
  await adminClient.delete(`/api/community-units/cells/${unitId}`);
}

export function getAdminErrorMessage(error: unknown) {
  if (axios.isAxiosError(error) && error.response?.status === 401) return "관리자 로그인이 만료됐어요. 다시 로그인해주세요.";
  if (axios.isAxiosError(error) && error.response?.status === 409) return "같은 유형에 같은 이름의 활성 조직이 이미 있어요.";
  if (axios.isAxiosError(error) && error.response?.status === 400) {
    const message = error.response.data?.message ?? error.response.data?.error?.message;
    return typeof message === "string" ? message : "입력한 조직 정보를 확인해주세요.";
  }
  if (axios.isAxiosError(error) && error.response?.status === 404) return "셀 정보를 찾을 수 없어요. 목록을 새로고침해주세요.";
  if (axios.isAxiosError(error) && error.response?.status === 413) return "CSV 파일은 2MB 이하로 선택해주세요.";
  if (axios.isAxiosError(error) && !error.response) return "서버에 연결하지 못했어요. 연결 상태를 확인해주세요.";
  return "요청을 처리하지 못했어요. 잠시 후 다시 시도해주세요.";
}
