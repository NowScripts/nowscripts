/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Absolute backend URL, injected at build time. Required. */
  readonly VITE_API_URL: string;
  /**
   * Google OAuth *Web* client ID, injected at build time.
   * Public by design - a Google client secret must never be exposed to the frontend.
   */
  readonly VITE_GOOGLE_CLIENT_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
