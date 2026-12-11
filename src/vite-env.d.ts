/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SMART_CLIENT_ID?: string;
  readonly VITE_SMART_REDIRECT_URI?: string;
  readonly VITE_SMART_POST_LOGOUT_REDIRECT_URI?: string;
  readonly VITE_FHIR_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
