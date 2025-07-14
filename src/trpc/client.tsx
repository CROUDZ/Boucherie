// src/trpc/client.tsx
"use client";

import { withTRPC } from "@trpc/next";
import { httpBatchLink } from "@trpc/client";
import type { AppRouter } from "@/server/appRouter";

function getBaseUrl() {
  if (typeof window !== "undefined") return "";
  return `http://localhost:${process.env.PORT ?? 3000}`;
}

export function withTRPCWrapper<TProps>(
  Component: React.ComponentType<TProps>,
) {
  return withTRPC<AppRouter>({
    config() {
      return {
        links: [
          httpBatchLink({
            url: `${getBaseUrl()}/api/trpc`,
          }),
        ],
      };
    },
    ssr: false,
  })(Component);
}
