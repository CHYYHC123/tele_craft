import { afterEach, describe, expect, it, vi } from 'vitest';

const GTM_ID = 'GTM-PCQMKM8Z';
const GTM_SRC = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;

function gtmScripts() {
  return document.head.querySelectorAll('script[src^="https://www.googletagmanager.com/gtm.js"]');
}

function stubIdle() {
  const callbacks: IdleRequestCallback[] = [];
  vi.stubGlobal('requestIdleCallback', (callback: IdleRequestCallback) => {
    callbacks.push(callback);
    return 1;
  });
  return callbacks;
}

function flushIdle(callbacks: IdleRequestCallback[]) {
  for (const callback of callbacks) {
    callback({ didTimeout: false, timeRemaining: () => 50 });
  }
}

async function loadScheduleGtm() {
  const { scheduleGtm } = await import('@/utils/gtm');
  return scheduleGtm;
}

afterEach(() => {
  gtmScripts().forEach((node) => node.remove());
  delete window.dataLayer;
  delete window.gtag;
  Reflect.deleteProperty(document, 'readyState');
  vi.unstubAllGlobals();
  vi.useRealTimers();
  vi.resetModules();
});

describe('scheduleGtm', () => {
  it('空 ID 不插入脚本，之后仍可注入有效 ID', async () => {
    const callbacks = stubIdle();
    const scheduleGtm = await loadScheduleGtm();

    scheduleGtm('');
    scheduleGtm('   ');
    scheduleGtm(undefined);
    flushIdle(callbacks);

    expect(callbacks).toHaveLength(0);
    expect(gtmScripts()).toHaveLength(0);

    scheduleGtm(GTM_ID);
    flushIdle(callbacks);

    expect(gtmScripts()).toHaveLength(1);
  });

  it('load 完成且空闲后注入 async 脚本，并初始化 dataLayer 与 gtag', async () => {
    const callbacks = stubIdle();
    const scheduleGtm = await loadScheduleGtm();

    scheduleGtm(GTM_ID);
    expect(gtmScripts()).toHaveLength(0);

    flushIdle(callbacks);

    const script = gtmScripts()[0] as HTMLScriptElement;
    expect(script.src).toBe(GTM_SRC);
    expect(script.async).toBe(true);
    expect(window.gtag).toEqual(expect.any(Function));
    expect(window.dataLayer?.[0]).toEqual(['js', expect.any(Date)]);

    window.gtag?.('event', 'page_view');
    expect(window.dataLayer?.[1]).toEqual(['event', 'page_view']);
  });

  it('重复调用只插入一次脚本', async () => {
    const callbacks = stubIdle();
    const scheduleGtm = await loadScheduleGtm();

    scheduleGtm(GTM_ID);
    scheduleGtm(GTM_ID);
    flushIdle(callbacks);

    expect(callbacks).toHaveLength(1);
    expect(gtmScripts()).toHaveLength(1);
  });

  it('文档尚未 load 时，等到 load 且空闲后再注入', async () => {
    const callbacks = stubIdle();
    Object.defineProperty(document, 'readyState', {
      configurable: true,
      get: () => 'loading',
    });
    const scheduleGtm = await loadScheduleGtm();

    scheduleGtm(GTM_ID);
    expect(callbacks).toHaveLength(0);
    expect(gtmScripts()).toHaveLength(0);

    window.dispatchEvent(new Event('load'));
    expect(callbacks).toHaveLength(1);
    expect(gtmScripts()).toHaveLength(0);

    flushIdle(callbacks);
    expect(gtmScripts()).toHaveLength(1);
    expect((gtmScripts()[0] as HTMLScriptElement).src).toBe(GTM_SRC);
  });

  it('没有 requestIdleCallback 时，在 load 后用 setTimeout 注入', async () => {
    vi.stubGlobal('requestIdleCallback', undefined);
    vi.useFakeTimers();
    const scheduleGtm = await loadScheduleGtm();

    scheduleGtm(GTM_ID);
    expect(gtmScripts()).toHaveLength(0);

    await vi.runAllTimersAsync();

    expect(gtmScripts()).toHaveLength(1);
    expect((gtmScripts()[0] as HTMLScriptElement).async).toBe(true);
  });
});
