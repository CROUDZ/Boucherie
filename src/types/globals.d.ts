// Types globaux pour améliorer la compatibilité
declare module "*.json" {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const value: any;
  export default value;
}

// Améliorer les types pour React 19
declare namespace React {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface HTMLAttributes<T> {
    crossOrigin?: "anonymous" | "use-credentials" | "" | undefined;
  }
}

// Types pour les ressources statiques
declare module "*.woff2" {
  const src: string;
  export default src;
}

declare module "*.woff" {
  const src: string;
  export default src;
}

declare module "*.ttf" {
  const src: string;
  export default src;
}

declare module "*.eot" {
  const src: string;
  export default src;
}
