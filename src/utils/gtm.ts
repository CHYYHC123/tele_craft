const GTM_SCRIPT_BASE = 'https://www.googletagmanager.com/gtm.js';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** 已调度过则不再注册 load / idle，避免重复插入脚本 */
let scheduled = false;

function injectGtm(id: string) {
  window.dataLayer = window.dataLayer ?? [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());

  const script = document.createElement('script');
  script.async = true;
  script.src = `${GTM_SCRIPT_BASE}?id=${id}`;
  document.head.appendChild(script);
}

/**
 * 首页 load 完成且主线程空闲后再注入 GTM。
 * 容器 ID 为空时不请求 Google。
 */
export function scheduleGtm(id: string | undefined) {
  const containerId = id?.trim() ?? '';
  if (!containerId || scheduled) return;
  scheduled = true;

  const run = () => {
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(() => injectGtm(containerId), { timeout: 3000 });
      return;
    }
    setTimeout(() => injectGtm(containerId), 0);
  };

  if (document.readyState === 'complete') {
    run();
    return;
  }
  window.addEventListener('load', run, { once: true });
}
