import type { BotMenu, BotMenuParams } from '@/types/bot';
import type { ActionButtonItem, MessageConfig } from '@/types/message';
import { DEFAULT_MESSAGE } from '@/utils/message-config';
import type { MenuDraft } from '@/views/content/add-menu/types';

const MENU_COMMAND_PATTERN = /^[a-z0-9_]{1,32}$/;
const HTTP_URL = /^https?:\/\//;

const emptyActions = (): ActionButtonItem[] => [{ id: 1, name: '', link: '' }];

/** 取图片地址最后一段作为文件名 */
const imageName = (url: string) => url.split('?')[0].split('/').pop() || url;

/** 去掉开头的 / 并转成小写，与服务端入库规则一致 */
export const normalizeCommand = (name: string): string =>
  name.trim().replace(/^\/+/, '').toLowerCase();

/** 服务端菜单 -> 本地草稿 */
export const menuToDraft = (menu: BotMenu): MenuDraft => ({
  id: menu.id,
  isNew: false,
  baseline: menu,
  name: menu.command,
  menuDescription: menu.commandDescription,
  messageType: menu.messageType,
  image: menu.imageUrl ? { url: menu.imageUrl, name: imageName(menu.imageUrl) } : null,
  description: menu.description,
  link: menu.linkUrl ?? '',
  actionEnabled: menu.buttonsEnabled,
  actions:
    menu.buttons.length > 0
      ? menu.buttons.map((button, index) => ({
          id: index + 1,
          name: button.name,
          link: button.url,
        }))
      : emptyActions(),
});

/** 一条还没发布的空草稿 */
export const createMenuDraft = (id: string): MenuDraft => ({
  id,
  isNew: true,
  baseline: null,
  name: '',
  menuDescription: '',
  messageType: 'graphic',
  image: null,
  description: DEFAULT_MESSAGE,
  link: '',
  actionEnabled: false,
  actions: emptyActions(),
});

/** 草稿 -> 表单值。表单不使用 id，固定为 0，避免改动按钮菜单共用的数字 id */
export const toMessageConfig = (draft: MenuDraft): MessageConfig => ({
  id: 0,
  name: draft.name,
  menuDescription: draft.menuDescription,
  messageType: draft.messageType,
  image: draft.image,
  description: draft.description,
  link: draft.link,
  actionEnabled: draft.actionEnabled,
  actions: draft.actions,
});

/** 草稿 -> 新建/修改请求体。imageUrl 由调用方传入（已上传或当前已发布的地址） */
export const toMenuParams = (draft: MenuDraft, imageUrl: string | null): BotMenuParams => {
  const command = normalizeCommand(draft.name);
  const commandDescription = draft.menuDescription.trim();

  if (draft.messageType === 'link') {
    return {
      command,
      commandDescription,
      messageType: 'link',
      imageUrl: null,
      description: '',
      linkUrl: draft.link.trim(),
      buttonsEnabled: false,
      buttons: [],
    };
  }

  return {
    command,
    commandDescription,
    messageType: draft.messageType,
    imageUrl: draft.messageType === 'graphic' ? imageUrl : null,
    description: draft.description,
    linkUrl: null,
    buttonsEnabled: draft.actionEnabled,
    buttons: draft.actions
      .filter((item) => item.name.trim() || item.link.trim())
      .map((item) => ({ name: item.name.trim(), url: item.link.trim() })),
  };
};

/** 相对上次发布有没有改动；新草稿和新选的图片都算改动 */
export const isMenuDraftDirty = (draft: MenuDraft, pendingImage: boolean): boolean => {
  if (draft.isNew || pendingImage || !draft.baseline) return true;
  const imageUrl = draft.messageType === 'graphic' ? (draft.image?.url ?? null) : null;
  const next = toMenuParams(draft, imageUrl);
  const saved = toMenuParams(menuToDraft(draft.baseline), draft.baseline.imageUrl);
  return JSON.stringify(next) !== JSON.stringify(saved);
};

/**
 * 前端完整表单校验：与服务端契约保持一致。
 * 校验通过返回 null，否则返回具体的中文错误提示。
 */
export const validateMenuDraft = (
  draft: MenuDraft,
  pendingImage: boolean,
  others: MenuDraft[] = [],
): string | null => {
  const command = normalizeCommand(draft.name);
  if (!command) return '请填写命令名称（Menu name）';
  if (command === 'start') return '命令名称不能为 /start';
  if (!MENU_COMMAND_PATTERN.test(command)) {
    return '命令名称仅支持小写字母、数字和下划线，长度 1-32 位';
  }
  if (others.some((item) => item.id !== draft.id && normalizeCommand(item.name) === command)) {
    return `命令 /${command} 已存在，请更换其他名称`;
  }

  const menuDescription = draft.menuDescription.trim();
  if (!menuDescription) return '请填写菜单说明（Menu description）';
  if (menuDescription.length > 256) return '菜单说明不能超过 256 个字符';

  if (draft.messageType === 'graphic') {
    if (!pendingImage && !draft.image?.url) return '图文消息请先上传一张图片';
  }

  if (draft.messageType === 'text') {
    if (!draft.description.trim()) return '文本消息请填写消息正文（Description）';
  }

  if (draft.messageType === 'link') {
    const link = draft.link.trim();
    if (!link) return '链接消息请填写跳转链接';
    if (!HTTP_URL.test(link)) return '跳转链接必须以 http:// 或 https:// 开头';
  } else {
    if (draft.description.length > 1024) return '消息正文不能超过 1024 个字符';

    const filledButtons = draft.actions.filter((item) => item.name.trim() || item.link.trim());
    for (let i = 0; i < filledButtons.length; i += 1) {
      const button = filledButtons[i];
      const name = button.name.trim();
      const link = button.link.trim();
      if (!name) return `第 ${i + 1} 个操作按钮请填写按钮名称`;
      if (name.length > 64) return `第 ${i + 1} 个操作按钮名称不能超过 64 个字符`;
      if (!HTTP_URL.test(link)) {
        return `第 ${i + 1} 个操作按钮链接必须以 http:// 或 https:// 开头`;
      }
    }
  }

  return null;
};

/** 可以提交：有改动且所有必填项通过前端校验 */
export const canPublishMenu = (draft: MenuDraft, pendingImage: boolean): boolean => {
  if (!isMenuDraftDirty(draft, pendingImage)) return false;
  return validateMenuDraft(draft, pendingImage) === null;
};
