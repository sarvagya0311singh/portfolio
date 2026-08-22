/// <reference types="vite/client" />

declare const __BUILD_TIME__: string;
declare const __GIT_SHA__: string;

interface ImportMetaEnv {
  readonly VITE_SITE_URL?: string;
  readonly VITE_GITHUB_USERNAME?: string;
  readonly VITE_ENABLE_ANALYTICS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
