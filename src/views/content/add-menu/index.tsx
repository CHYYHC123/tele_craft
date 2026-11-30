import type { FC } from 'react';

import { useBotMenusQuery, useBotsQuery } from '@/hooks/useBots';
import { useBotStore } from '@/store/bot';
import { resolveCurrentBot } from '@/utils/bot';
import AddMenuEditor from '@/views/content/add-menu/components/AddMenuEditor';

const AddMenu: FC = () => {
  const selectedBotId = useBotStore((state) => state.selectedBotId);
  const { data: bots = [], isLoading: isBotsLoading } = useBotsQuery();
  const currentBot = resolveCurrentBot(bots, selectedBotId);
  const { data: menus, isLoading: isMenusLoading } = useBotMenusQuery(currentBot?.id);

  const isLoading = isBotsLoading || isMenusLoading;

  return (
    <div>
      <h1 className="text-2xl font-semibold">Add menu</h1>

      {/* 页面框架立即渲染，仅数据位置显示骨架屏；key 含 Bot 与数据是否到位：切换 Bot 重置草稿，数据到位后用真实数据初始化 */}
      {/* 请求失败（既不在加载也没数据）时不渲染编辑器，避免用空列表覆盖服务端数据 */}
      {isLoading || (currentBot && menus) ? (
        <AddMenuEditor
          key={`${currentBot?.id ?? 'pending'}:${menus ? 'ready' : 'pending'}`}
          botId={currentBot?.id}
          botName={currentBot?.displayName}
          menus={menus}
          loading={isLoading}
        />
      ) : null}
    </div>
  );
};

export default AddMenu;
