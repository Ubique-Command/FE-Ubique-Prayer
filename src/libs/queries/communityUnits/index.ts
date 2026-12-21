import { useQuery } from "@tanstack/react-query";
import { getActiveCells, getActiveMinistries } from "@/libs/apis";

// React Query hook for the active-cell GET endpoint defined in libs/apis/communityUnits.ts.
export function useActiveCells() {
  return useQuery({
    queryKey: ["communityUnits", "cells"],
    queryFn: getActiveCells,
  });
}

export function useActiveMinistries() {
  return useQuery({
    queryKey: ["communityUnits", "ministries"],
    queryFn: getActiveMinistries,
  });
}

