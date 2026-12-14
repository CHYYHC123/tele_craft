import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './style/index.css';

console.log(
  `%c TeleCraft %c v${__APP_VERSION__} `,
  'background:#2aabee;color:#fff;font-weight:bold;padding:2px 6px;border-radius:4px 0 0 4px;',
  'background:#e8f6fd;color:#2aabee;font-weight:bold;padding:2px 6px;border-radius:0 4px 4px 0;',
);

/** 开发环境且开启开关时，启动 MSW 再渲染应用 */
async function enableMocking() {
  if (!import.meta.env.DEV || import.meta.env.VITE_ENABLE_MOCK !== 'true') return;
  const { worker } = await import('@/mocks/browser');
  await worker.start({ onUnhandledFrame: 'bypass' });
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
