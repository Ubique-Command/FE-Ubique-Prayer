import { z } from "zod";
import { apiClient } from "@/libs/apis";

const profileResponse = z.object({
  data: z.object({
    name: z.string(),
    baseRole: z.string(),
    memberships: z.array(z.object({
      unitId: z.string(),
      name: z.string(),
      unitType: z.string(),
      roleCodes: z.array(z.string()),
    })),
  }),
});

export type MyProfile = z.infer<typeof profileResponse>["data"];

export class MyProfileRequestError extends Error {
  constructor(readonly status: number) {
    super("내 정보를 불러오지 못했어요.");
  }
}

export async function getMyProfile(signal: AbortSignal) {
  // The regular profile uses the existing account token, independently of the prayer demo.
  if (!window.sessionStorage.getItem("ubique_access_token")) return null;

  const response = await apiClient.get<unknown>("/api/mypage/profile", {
    baseURL: "",
    signal,
    validateStatus: () => true,
  });
  if (response.status < 200 || response.status >= 300) throw new MyProfileRequestError(response.status);
  return profileResponse.parse(response.data).data;
}
