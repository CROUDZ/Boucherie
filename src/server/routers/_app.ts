import { router } from '../trpc';
import { adminRouter } from './admin';
import { saveContentRouter } from './savecontent';

export const appRouter = router({
  admin: adminRouter,
  savecontent: saveContentRouter,
});

export type AppRouter = typeof appRouter;
