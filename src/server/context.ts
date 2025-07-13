import { type CreateNextContextOptions } from "@trpc/server/adapters/next";

// Fonction pour créer le contexte tRPC
export const createContext = async ({ req, res }: CreateNextContextOptions) => {
  return {
    req,
    res,
  };
};

// Type du contexte pour tRPC
export type Context = Awaited<ReturnType<typeof createContext>>;
