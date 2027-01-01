import { apiClient } from "./client";

export type CommunityUnitOption = {
  unitId: number;
  name: string;
  cellCategory: "S" | "A" | "B" | "C" | null;
  unitType?: "NEWCOMER" | "CELL" | "MINISTRY" | "INTERCESSION" | "TEAM";
  status?: "ACTIVE" | "INACTIVE";
  description?: string | null;
};

export type CreateActiveCellPayload = {
  name: string;
  cellCategory: "S" | "A" | "B" | "C";
  description?: string | null;
};

export type ModifyCellPayload = CreateActiveCellPayload & {
  unitId: number;
};

// 활성화된 셀 목록 조회
export async function getActiveCells(): Promise<CommunityUnitOption[]> {
  const response = await apiClient.get<CommunityUnitOption[]>(
    "/api/community-units/cells",
  );

  return response.data;
}

// 활성화된 팀 목록 조회
export async function getActiveTeams(): Promise<CommunityUnitOption[]> {
  const response = await apiClient.get<CommunityUnitOption[]>(
    "/api/community-units/teams",
  );

  return response.data;
}

// 활성화된 목회자 목록 조회
export async function getActiveMinistries(): Promise<CommunityUnitOption[]> {
  const response = await apiClient.get<CommunityUnitOption[]>(
    "/api/community-units/ministries",
  );

  return response.data;
}

export async function createActiveCell(
  payload: CreateActiveCellPayload,
): Promise<CommunityUnitOption> {
  const response = await apiClient.post<CommunityUnitOption>(
    "/api/community-units/cells",
    payload,
  );

  return response.data;
}

export async function modifyCell(
  payload: ModifyCellPayload,
): Promise<CommunityUnitOption> {
  const response = await apiClient.post<CommunityUnitOption>(
    "/api/community-units/cells/modify",
    payload,
  );

  return response.data;
}
