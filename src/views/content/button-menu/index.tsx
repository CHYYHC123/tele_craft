import type { FC } from 'react';

import { useBotKeyboardQuery, useBotMenuStrategyQuery, useBotsQuery } from '@/hooks/useBots';
import { useBotStore } from '@/store/bot';
import { resolveCurrentBot } from '@/utils/bot';
import ButtonMenuEditor from '@/views/content/button-menu/components/ButtonMenuEditor';

const ButtonMenu: FC = () => {
  const selectedBotId = useBotStore((state) => state.selectedBotId);
  const { data: bots = [], isLoading: isBotsLoading } = useBotsQuery();
  const currentBot = resolveCurrentBot(bots, selectedBotId);
  const { data: keyboard, isLoading: isKeyboardLoading } = useBotKeyboardQuery(currentBot?.id);
  const { data: strategy, isLoading: isStrategyLoading } = useBotMenuStrategyQuery(currentBot?.id);

  const isLoading = isBotsLoading || isKeyboardLoading || isStrategyLoading;
  const isReady = !!keyboard && !!strategy;

  return (
    <div>
      <h1 className="text-2xl font-semibold">Button menu</h1>

      {/* 页面框架立即渲染，仅数据位置显示骨架屏；key 含 Bot 与数据是否到位：切换 Bot 重置草稿，数据到位后用真实数据初始化 */}
      {/* 请求失败（既不在加载也没数据）时不渲染编辑器，避免用空模板覆盖服务端数据 */}
      {isLoading || (currentBot && isReady) ? (
        <ButtonMenuEditor
          key={`${currentBot?.id ?? 'pending'}:${isReady ? 'ready' : 'pending'}`}
          botId={currentBot?.id}
          botName={currentBot?.displayName}
          rows={keyboard?.rows}
          strategy={strategy}
          loading={isLoading}
        />
      ) : null}
    </div>
  );
};

export default ButtonMenu;
