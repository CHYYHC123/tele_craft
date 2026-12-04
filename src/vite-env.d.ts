/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** API 基础地址（axios baseURL） */
  readonly VITE_API_BASE_URL: string;
  /** 应用标题 */
  readonly VITE_APP_TITLE: string;
  /** 是否启用 MSW 接口 mock（仅开发环境生效）：'true' 开启 */
  readonly VITE_ENABLE_MOCK: string;
  /** Google Tag Manager 容器 ID；留空则不注入 gtm.js */
  readonly VITE_GTM_ID: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
