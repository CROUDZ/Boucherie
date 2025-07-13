import {adminRouter} from "./routers/admin";
import { saveContentRouter } from "./routers/savecontent";
import { router } from './trpc';


export const appRouter = router({
  admin: adminRouter,
  saveContent: saveContentRouter,
});
export type AppRouter = typeof appRouter;