import type { FC } from 'react';

import { useBotsQuery, useBotWelcomeQuery } from '@/hooks/useBots';
import { useBotStore } from '@/store/bot';
import { resolveCurrentBot } from '@/utils/bot';
import WelcomeEditor from '@/views/content/welcome-message/components/WelcomeEditor';

const WelcomeMessage: FC = () => {
  const selectedBotId = useBotStore((state) => state.selectedBotId);
  const { data: bots = [], isLoading: isBotsLoading } = useBotsQuery();
  const currentBot = resolveCurrentBot(bots, selectedBotId);
  const { data: welcome, isLoading: isWelcomeLoading } = useBotWelcomeQuery(currentBot?.id);

  const isLoading = isBotsLoading || isWelcomeLoading;

  return (
    <div>
      <h1 className="text-2xl font-semibold">Welcome message</h1>

      {/* 页面框架立即渲染，仅数据位置显示骨架屏；以 botId 为 key，切换 Bot 时重置草稿 */}
      {currentBot || isLoading ? (
        <WelcomeEditor
          key={currentBot?.id}
          botId={currentBot?.id}
          botName={currentBot?.displayName}
          savedDescription={welcome?.description}
          loading={isLoading}
        />
      ) : null}
    </div>
  );
};

export default WelcomeMessage;
