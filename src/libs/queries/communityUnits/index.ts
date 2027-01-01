import { useQuery } from "@tanstack/react-query";
import { getActiveCells, getActiveTeams, getActiveMinistries } from "@/libs/apis";

export function useActiveCells() {
  return useQuery({
    queryKey: ["communityUnits", "cells"],
    queryFn: getActiveCells,
  });
}

export function useActiveTeams() {
  return useQuery({
    queryKey: ["communityUnits", "teams"],
    queryFn: getActiveTeams,
  });
}

export function useActiveMinistries() {
  return useQuery({
    queryKey: ["communityUnits", "ministries"],
    queryFn: getActiveMinistries,
  });
}

