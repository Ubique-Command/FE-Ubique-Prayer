"use client";

import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import axios from "axios";
import { useState } from "react";
import { ServiceWorkerRegistration } from "./ServiceWorkerRegistration";
import { ApiSessionProvider } from "./ApiSessionProvider";
import { theme } from "@/styles/theme";

export function AppProviders({ children }: Readonly<{ children: React.ReactNode }>) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 30_000, retry: (count, error) => {
            if (axios.isAxiosError(error) && error.response && error.response.status >= 400 && error.response.status < 500) return false;
            return count < 1;
          }, refetchOnWindowFocus: false },
          mutations: { retry: 0 },
        },
      }),
  );

  return (
    <MantineProvider theme={theme} defaultColorScheme="light">
      <QueryClientProvider client={queryClient}><ServiceWorkerRegistration /><ApiSessionProvider>{children}</ApiSessionProvider></QueryClientProvider>
    </MantineProvider>
  );
}

