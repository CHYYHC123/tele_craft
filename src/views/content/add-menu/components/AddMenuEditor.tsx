import type { FC } from 'react';

import PhonePreview from '@/components/PhonePreview';
import Skeleton from '@/components/Skeleton';
import type { BotMenu } from '@/types/bot';
import { TELEGRAM_WALLPAPER_COLORS } from '@/utils/gradient';
import EmptyMenuCard from '@/views/content/add-menu/components/EmptyMenuCard';
import MenuComposer from '@/views/content/add-menu/components/MenuComposer';
import MenuInformation from '@/views/content/add-menu/components/MenuInformation';
import MenuInformationSkeleton from '@/views/content/add-menu/components/MenuInformationSkeleton';
import MenuPopup from '@/views/content/add-menu/components/MenuPopup';
import { useAddMenu } from '@/views/content/add-menu/hooks/useAddMenu';
import { toMessageConfig } from '@/views/content/add-menu/utils';

interface AddMenuEditorProps {
  botId: string | undefined;
  botName: string | undefined;
  /** 服务端已保存的菜单列表；尚未加载到时为 undefined */
  menus: BotMenu[] | undefined;
  /** Bot 或菜单加载中：只让渲染数据的位置显示骨架屏 */
  loading: boolean;
}

const EMPTY_MENUS: BotMenu[] = [];

/** 菜单编辑器。以 botId 与数据是否到位为 key：切换 Bot 丢掉草稿，数据到位后用真实数据初始化 */
const AddMenuEditor: FC<AddMenuEditorProps> = ({ botId, botName, menus, loading }) => {
  const menu = useAddMenu(botId, menus ?? EMPTY_MENUS);
  const { selected } = menu;

  return (
    <div className="mt-5 flex flex-col items-start gap-6 lg:flex-row">
      <PhonePreview
        wallpaperColors={TELEGRAM_WALLPAPER_COLORS}
        botName={botName ?? <Skeleton className="mx-auto h-3 w-16" />}
        footer={<MenuComposer />}
      >
        <MenuPopup
          botName={botName}
          items={menu.items}
          selectedId={selected?.id ?? null}
          canAdd={menu.canAdd}
          onSelect={menu.selectItem}
          onAdd={menu.addItem}
          onSelectPrevious={menu.selectPrevious}
          onRemove={menu.removeItem}
          loading={loading}
        />
      </PhonePreview>

      {loading ? (
        <MenuInformationSkeleton />
      ) : selected ? (
        <MenuInformation
          item={toMessageConfig(selected)}
          publishing={menu.isSaving}
          canPublish={menu.canPublish}
          canCancel={menu.canCancel}
          onPublish={menu.publish}
          onCancel={menu.cancel}
          onChange={(patch) => menu.updateItem(selected.id, patch)}
          onSelectImage={(file) => menu.selectImage(selected.id, file)}
          onAddAction={() => menu.addAction(selected.id)}
          onUpdateAction={(actionId, patch) => menu.updateAction(selected.id, actionId, patch)}
          onRemoveAction={(actionId) => menu.removeAction(selected.id, actionId)}
        />
      ) : (
        <EmptyMenuCard canAdd={menu.canAdd} onAdd={menu.addItem} />
      )}
    </div>
  );
};

export default AddMenuEditor;
