import { useState, type FC } from 'react';

import { useBotAutoReplyQuery, useBotsQuery } from '@/hooks/useBots';
import { useBotStore } from '@/store/bot';
import type { KeywordReplyRule } from '@/types/bot';
import { cn } from '@/utils';
import { resolveCurrentBot } from '@/utils/bot';
import KeywordReplyPanel from '@/views/content/automatic-reply/components/KeywordReplyPanel';
import ReceiveReplyPanel from '@/views/content/automatic-reply/components/ReceiveReplyPanel';
import { REPLY_TABS } from '@/views/content/automatic-reply/constants';
import type { ReplyTab } from '@/views/content/automatic-reply/types';

const EMPTY_REPLIES: KeywordReplyRule[] = [];

const AutomaticReply: FC = () => {
  const [tab, setTab] = useState<ReplyTab>('keyword');
  const selectedBotId = useBotStore((state) => state.selectedBotId);
  const { data: bots = [], isLoading: isBotsLoading } = useBotsQuery();
  const currentBot = resolveCurrentBot(bots, selectedBotId);
  const { data: autoReply, isLoading: isAutoReplyLoading } = useBotAutoReplyQuery(currentBot?.id);
  const isLoading = isBotsLoading || isAutoReplyLoading;
  // key 含 Bot 与数据是否到位：切换 Bot 重置草稿，数据到位后用真实数据初始化
  const panelKey = `${currentBot?.id ?? 'pending'}:${autoReply ? 'ready' : 'pending'}`;

  return (
    <div>
      <h1 className="text-2xl font-semibold">Automatic reply</h1>

      <div role="tablist" className="mt-6 flex gap-8 border-b border-[#e4e7ee]">
        {REPLY_TABS.map((item) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={tab === item.value}
            onClick={() => setTab(item.value)}
            className={cn(
              'cursor-pointer pb-3 text-sm font-medium transition-colors',
              tab === item.value ? 'text-[#2F6EFF]' : 'text-[#191b26]',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {/* 请求失败（既不在加载也没数据）时不渲染面板，避免用空数据覆盖服务端设置 */}
        {!isLoading && !(currentBot && autoReply) ? null : tab === 'keyword' ? (
          <KeywordReplyPanel
            key={panelKey}
            botId={currentBot?.id}
            keywordEnabled={autoReply?.keywordEnabled ?? false}
            replies={autoReply?.keywordReplies ?? EMPTY_REPLIES}
            loading={isLoading}
          />
        ) : (
          <ReceiveReplyPanel
            key={panelKey}
            botId={currentBot?.id}
            savedEnabled={autoReply?.receiveEnabled ?? false}
            savedContent={autoReply?.receiveContent ?? ''}
            loading={isLoading}
          />
        )}
      </div>
    </div>
  );
};

export default AutomaticReply;
