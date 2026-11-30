import type { FC } from 'react';

import MessageConfigFormSkeleton from '@/components/MessageConfigFormSkeleton';
import MenuPanelActions from '@/views/content/button-menu/components/MenuPanelActions';

const noop = () => {};

/** 按钮数据加载中的卡片：标题与按钮保持静态（按钮不可用），表单显示骨架 */
const MenuInformationSkeleton: FC = () => {
  return (
    <section className="w-full min-w-0 rounded-2xl bg-white p-6">
      <header className="flex items-center justify-between gap-4 border-b border-[#e4e7ee] pb-5">
        <h2 className="text-base font-semibold">Menu information</h2>
        <MenuPanelActions
          publishing={false}
          canPublish={false}
          canCancel={false}
          onPublish={noop}
          onCancel={noop}
        />
      </header>

      <MessageConfigFormSkeleton />
    </section>
  );
};

export default MenuInformationSkeleton;
