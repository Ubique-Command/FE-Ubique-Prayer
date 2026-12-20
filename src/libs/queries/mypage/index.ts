import { useQuery } from "@tanstack/react-query";
import { getMyProfile } from "@/libs/apis/mypage";

export function useMyProfile() {
  return useQuery({
    queryKey: ["mypage", "profile"],
    queryFn: ({ signal }) => getMyProfile(signal),
    gcTime: 0,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}
