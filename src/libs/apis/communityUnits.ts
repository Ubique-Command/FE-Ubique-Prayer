import { apiClient } from "./client";

export type CommunityUnitOption = {
  unitId: number;
  name: string;
  cellCategory: "S" | "A" | "B" | "C" | null;
  unitType?: "NEWCOMER" | "CELL" | "MINISTRY" | "INTERCESSION";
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

export async function getActiveCells(): Promise<CommunityUnitOption[]> {
  const response = await apiClient.get<CommunityUnitOption[]>(
    "/api/community-units/cells",
  );

  return response.data;
}

export async function getActiveMinistries(): Promise<CommunityUnitOption[]> {
  const response = await apiClient.get<CommunityUnitOption[]>(
    "/api/community-units/ministries",
  );

  return response.data;
}

/** Creates exactly one active cell and returns the created cell. */
export async function createActiveCell(
  payload: CreateActiveCellPayload,
): Promise<CommunityUnitOption> {
  const response = await apiClient.post<CommunityUnitOption>(
    "/api/community-units/cells",
    payload,
  );

  return response.data;
}

/** Updates exactly one active cell selected by unitId. */
export async function modifyCell(
  payload: ModifyCellPayload,
): Promise<CommunityUnitOption> {
  const response = await apiClient.post<CommunityUnitOption>(
    "/api/community-units/cells/modify",
    payload,
  );

  return response.data;
}
