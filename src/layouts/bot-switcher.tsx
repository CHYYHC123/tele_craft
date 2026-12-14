import type { FC } from 'react';
import { CirclePlus } from 'lucide-react';

import BotAvatar from '@/components/BotAvatar';
import Select from '@/components/Select';
import { useBotStore } from '@/store/bot';
import { useUiStore } from '@/store/ui';
import type { Bot } from '@/types/bot';

interface BotSwitcherProps {
  bots: Bot[];
  current: Bot;
}

const AVATAR_CLASS = 'size-5 text-xs';

/** 头部 Bot 选择器：展示当前 Bot，下拉切换，底部可继续添加 */
const BotSwitcher: FC<BotSwitcherProps> = ({ bots, current }) => {
  const setSelectedBotId = useBotStore((state) => state.setSelectedBotId);
  const openAddBot = useUiStore((state) => state.openAddBot);

  return (
    <Select
      value={current.id}
      onChange={setSelectedBotId}
      options={bots.map((bot) => ({ value: bot.id, label: bot.displayName }))}
      prefix={<BotAvatar name={current.displayName} className={AVATAR_CLASS} />}
      footer={({ close }) => (
        <button
          type="button"
          role="menuitem"
          onClick={() => {
            close();
            openAddBot();
          }}
          className="flex w-full cursor-pointer rounded-md items-center justify-center gap-1.5 px-4 py-2 text-sm text-[#191b26] transition-colors duration-150 hover:bg-[#f5f6f8]"
        >
          <CirclePlus className="size-4" aria-hidden="true" />
          Add a bot
        </button>
      )}
    />
  );
};

export default BotSwitcher;
