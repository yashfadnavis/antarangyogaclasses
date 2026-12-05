/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly ANTARANG_DEMO_CONTENT?: string;
  readonly ANTARANG_WHATSAPP_NUMBER?: string;
  readonly ANTARANG_PHONE?: string;
  readonly ANTARANG_EMAIL?: string;
  readonly ANTARANG_SERVER_URL?: string;
  readonly ANTARANG_SITE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
