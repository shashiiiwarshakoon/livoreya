/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Where the API lives in production, e.g. https://api.livoreya.lk. Empty in development (Vite proxy). */
  readonly VITE_API_URL?: string;
}
