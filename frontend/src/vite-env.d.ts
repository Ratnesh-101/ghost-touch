/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_FEATURE_GUIDE?: string;
  readonly VITE_FEATURE_SHARE?: string;
  readonly VITE_FEATURE_HUNT?: string;
  readonly VITE_FEATURE_SPOOKY?: string;
  readonly VITE_FEATURE_CAMERA?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
