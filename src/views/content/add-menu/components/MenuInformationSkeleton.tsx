import type { FC } from 'react';

import Button from '@/components/Button';
import MessageConfigFormSkeleton from '@/components/MessageConfigFormSkeleton';

/** 菜单数据加载中的右侧卡片：标题与按钮保持静态（按钮不可用），表单显示骨架 */
const MenuInformationSkeleton: FC = () => {
  return (
    <section className="w-full min-w-0 flex-1 rounded-2xl bg-white p-6">
      <header className="flex items-center justify-between gap-4 border-b border-[#e4e7ee] pb-5">
        <h2 className="text-base font-semibold">Menu information</h2>
        <div className="flex items-center gap-3">
          <Button variant="secondary" className="rounded-lg" disabled>
            Cancel
          </Button>
          <Button className="rounded-lg" disabled>
            Save and publish
          </Button>
        </div>
      </header>

      <MessageConfigFormSkeleton />
    </section>
  );
};

export default MenuInformationSkeleton;
