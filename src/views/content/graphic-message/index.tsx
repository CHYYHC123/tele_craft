import type { FC } from 'react';

import { useBotsQuery, useBotStartMessageQuery } from '@/hooks/useBots';
import { useBotStore } from '@/store/bot';
import { resolveCurrentBot } from '@/utils/bot';
import GraphicEditor from '@/views/content/graphic-message/components/GraphicEditor';

const GraphicMessage: FC = () => {
  const selectedBotId = useBotStore((state) => state.selectedBotId);
  const { data: bots = [], isLoading: isBotsLoading } = useBotsQuery();
  const currentBot = resolveCurrentBot(bots, selectedBotId);
  const { data: startMessage, isLoading: isStartMessageLoading } = useBotStartMessageQuery(
    currentBot?.id,
  );

  const isLoading = isBotsLoading || isStartMessageLoading;

  return (
    <div>
      <h1 className="text-2xl font-semibold">Graphic message</h1>

      {/* 页面框架立即渲染，仅数据位置显示骨架屏；key 含 Bot 与数据是否到位：切换 Bot 重置草稿，数据到位后用真实数据初始化表单 */}
      {currentBot || isLoading ? (
        <GraphicEditor
          key={`${currentBot?.id ?? 'pending'}:${startMessage ? 'ready' : 'pending'}`}
          botId={currentBot?.id}
          botName={currentBot?.displayName}
          startMessage={startMessage}
          loading={isLoading}
        />
      ) : null}
    </div>
  );
};

export default GraphicMessage;
