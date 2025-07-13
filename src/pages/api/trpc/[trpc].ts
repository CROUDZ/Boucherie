// src/pages/api/trpc/[trpc].ts
import { createNextApiHandler } from '@trpc/server/adapters/next';
import { appRouter } from '@/server/appRouter'; // Changement d'import

export default createNextApiHandler({
  router: appRouter,
});
