import { useEffect, useRef, useState } from 'react';

import {
  useChatMessagesQuery,
  useChatSubscriberQuery,
  useLoadOlderChatMessages,
  useMarkChatRead,
  useSendChatMessage,
} from '@/hooks/useChats';
import type { ChatMessage } from '@/types/chat';

const EMPTY_MESSAGES: ChatMessage[] = [];

interface PendingMessage {
  clientMessageId: string;
  message: ChatMessage;
  text: string;
  file?: File;
  objectUrl?: string;
}

/** 右侧聊天区：消息（轮询）、历史翻页、聊天对象资料、乐观发送与失败重试，以及打开/收到新消息时标记已读 */
export const useChatPanel = (botId: string, chatId: string) => {
  const messagesQuery = useChatMessagesQuery(botId, chatId);
  const subscriberQuery = useChatSubscriberQuery(botId, chatId);
  const loadOlder = useLoadOlderChatMessages(botId, chatId);
  const markRead = useMarkChatRead(botId);
  const sender = useSendChatMessage(botId, chatId);
  const [pending, setPending] = useState<PendingMessage[]>([]);
  const objectUrlsRef = useRef<Set<string>>(new Set());

  // 卸载时释放本地图片预览 URL
  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  // 缓存里新的在前，展示时反转成旧的在前
  const items = messagesQuery.data?.items ?? EMPTY_MESSAGES;
  const serverMessages = items.length > 1 ? [...items].reverse() : items;
  const serverClientIds = new Set(
    serverMessages.map((item) => item.clientMessageId).filter(Boolean),
  );
  const visiblePending = pending
    .filter((item) => !serverClientIds.has(item.clientMessageId))
    .map((item) => item.message);
  const messages =
    visiblePending.length > 0 ? [...serverMessages, ...visiblePending] : serverMessages;

  const isLoaded = messagesQuery.isSuccess;
  const latestIncomingId = items.find((item) => item.direction === 'in')?.id;

  // 会话加载完成时标记一次已读；窗口开着时用户又发来新消息，再标记一次
  const { mutate: markChatRead } = markRead;
  useEffect(() => {
    if (isLoaded) markChatRead(chatId);
  }, [chatId, isLoaded, latestIncomingId, markChatRead]);

  const oldest = items.at(-1);

  const dispatch = (entry: PendingMessage) => {
    sender
      .mutateAsync({
        text: entry.text,
        file: entry.file,
        clientMessageId: entry.clientMessageId,
      })
      .then(() => {
        if (entry.objectUrl) {
          URL.revokeObjectURL(entry.objectUrl);
          objectUrlsRef.current.delete(entry.objectUrl);
        }
        setPending((prev) => prev.filter((item) => item.clientMessageId !== entry.clientMessageId));
      })
      .catch(() => {
        setPending((prev) =>
          prev.map((item) =>
            item.clientMessageId === entry.clientMessageId
              ? { ...item, message: { ...item.message, localStatus: 'failed' } }
              : item,
          ),
        );
      });
  };

  /** 立即乐观渲染到消息列表，后台异步请求；失败后在消息旁显示红色叹号 */
  const send = (text: string, file?: File) => {
    const clientMessageId = `c-${crypto.randomUUID()}`;
    const objectUrl = file ? URL.createObjectURL(file) : undefined;
    if (objectUrl) objectUrlsRef.current.add(objectUrl);

    const entry: PendingMessage = {
      clientMessageId,
      text,
      file,
      objectUrl,
      message: {
        id: clientMessageId,
        direction: 'out',
        source: 'operator',
        messageType: file ? 'image' : 'text',
        text: file ? text.trim() : text,
        imageUrl: objectUrl ?? null,
        telegramMessageId: 0,
        clientMessageId,
        createdAt: new Date().toISOString(),
        localStatus: 'sending',
      },
    };

    setPending((prev) => [...prev, entry]);
    dispatch(entry);
  };

  /** 点击失败消息旁的红色叹号重发，复用原 clientMessageId 避免重复发送 */
  const retry = (clientMessageId: string) => {
    const target = pending.find((item) => item.clientMessageId === clientMessageId);
    if (!target || target.message.localStatus === 'sending') return;

    setPending((prev) =>
      prev.map((item) =>
        item.clientMessageId === clientMessageId
          ? { ...item, message: { ...item.message, localStatus: 'sending' } }
          : item,
      ),
    );
    dispatch(target);
  };

  return {
    messages,
    isLoading: messagesQuery.isPending,
    hasMore: messagesQuery.data?.hasMore ?? false,
    isLoadingOlder: loadOlder.isPending,
    loadOlder: () => {
      if (oldest && !loadOlder.isPending) loadOlder.mutate(oldest.id);
    },
    subscriber: subscriberQuery.data,
    isSending: sender.isPending,
    send,
    retry,
  };
};
