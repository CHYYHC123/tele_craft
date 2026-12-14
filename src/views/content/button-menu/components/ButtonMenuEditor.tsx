import type { FC } from 'react';

import PhonePreview from '@/components/PhonePreview';
import Skeleton from '@/components/Skeleton';
import type { KeyboardButton, MenuStrategy } from '@/types/bot';
import { TELEGRAM_WALLPAPER_COLORS } from '@/utils/gradient';
import DispatchStrategyCard from '@/views/content/button-menu/components/DispatchStrategyCard';
import EmptyMenuCard from '@/views/content/button-menu/components/EmptyMenuCard';
import MenuComposer from '@/views/content/button-menu/components/MenuComposer';
import MenuInformation from '@/views/content/button-menu/components/MenuInformation';
import MenuInformationSkeleton from '@/views/content/button-menu/components/MenuInformationSkeleton';
import MenuPreview from '@/views/content/button-menu/components/MenuPreview';
import { useButtonMenu } from '@/views/content/button-menu/hooks/useButtonMenu';
import { useDispatchStrategy } from '@/views/content/button-menu/hooks/useDispatchStrategy';
import { toMessageConfig } from '@/views/content/button-menu/utils';

interface ButtonMenuEditorProps {
  botId: string | undefined;
  botName: string | undefined;
  /** 服务端已保存的键盘布局；尚未加载到时为 undefined */
  rows: KeyboardButton[][] | undefined;
  /** 服务端已保存的下发策略，作为草稿起点；尚未加载到时为 undefined */
  strategy: MenuStrategy | undefined;
  /** Bot 或键盘、策略加载中：只让渲染数据的位置显示骨架屏 */
  loading: boolean;
}

const EMPTY_ROWS: KeyboardButton[][] = [];
const DEFAULT_STRATEGY: MenuStrategy = { enabled: true, strategy: 'command', defaultMenuId: null };

/** 键盘按钮编辑器。以 botId 与数据是否到位为 key：切换 Bot 丢掉草稿，数据到位后用真实数据初始化 */
const ButtonMenuEditor: FC<ButtonMenuEditorProps> = ({
  botId,
  botName,
  rows,
  strategy,
  loading,
}) => {
  const menu = useButtonMenu(botId, rows ?? EMPTY_ROWS);
  const dispatch = useDispatchStrategy(botId, strategy ?? DEFAULT_STRATEGY);
  const { selected } = menu;

  return (
    <div className="mt-5 flex flex-col items-start gap-6 lg:flex-row">
      <PhonePreview
        wallpaperColors={TELEGRAM_WALLPAPER_COLORS}
        botName={botName ?? <Skeleton className="mx-auto h-3 w-16" />}
        footer={
          <MenuComposer>
            <MenuPreview
              rows={menu.rows}
              selectedId={selected?.id ?? null}
              canAdd={menu.canAdd}
              onSelect={menu.selectButton}
              onAdd={menu.addButton}
              onRemove={menu.removeButton}
              onMove={menu.moveTo}
              onMoveToNewRow={menu.moveToNewRow}
              loading={loading}
            />
          </MenuComposer>
        }
      />

      <div className="flex w-full min-w-0 flex-1 flex-col gap-6">
        {loading ? (
          <MenuInformationSkeleton />
        ) : selected ? (
          <>
            <MenuInformation
              button={toMessageConfig(selected)}
              publishing={menu.isSaving}
              canPublish={menu.canPublish}
              canCancel={menu.canCancel}
              onPublish={menu.publish}
              onCancel={menu.cancel}
              onChange={(patch) => menu.updateButton(selected.id, patch)}
              onSelectImage={(file) => menu.selectImage(selected.id, file)}
              onAddAction={() => menu.addAction(selected.id)}
              onUpdateAction={(actionId, patch) => menu.updateAction(selected.id, actionId, patch)}
              onRemoveAction={(actionId) => menu.removeAction(selected.id, actionId)}
            />

            <DispatchStrategyCard
              value={dispatch.value}
              menus={dispatch.menus}
              canSave={dispatch.isDirty}
              saving={dispatch.isSaving}
              onToggle={dispatch.setEnabled}
              onSelectStrategy={dispatch.setStrategy}
              onSelectDefaultMenu={dispatch.setDefaultMenu}
              onSave={dispatch.save}
              loading={loading}
            />
          </>
        ) : (
          <EmptyMenuCard canAdd={menu.canAdd} onAdd={menu.addButton} />
        )}
      </div>
    </div>
  );
};

export default ButtonMenuEditor;
