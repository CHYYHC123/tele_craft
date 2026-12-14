import type { FC } from 'react';

import tgBg2 from '@/assets/image/content/tg_bg2.svg';
import GradientBackground from '@/components/GradientBackground';
import { TELEGRAM_WALLPAPER_COLORS } from '@/utils/gradient';
import ChatPanel from '@/views/user-chat/components/ChatPanel';
import ChatSidebar from '@/views/user-chat/components/ChatSidebar';
import { useUserChat } from '@/views/user-chat/hooks/useUserChat';

const UserChat: FC = () => {
  const chat = useUserChat();
  const { bot, selected } = chat;

  return (
    <div className="flex h-[calc(100vh-7rem)] min-h-130 overflow-hidden rounded-2xl bg-white">
      <ChatSidebar
        botName={bot?.displayName}
        folder={chat.folder}
        counts={chat.counts}
        chats={chat.chats}
        loading={chat.isLoading}
        selectedId={selected?.id ?? null}
        search={chat.search}
        onSearch={chat.setSearch}
        onFolderChange={chat.setFolder}
        onSelect={chat.selectChat}
      />

      <section className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <GradientBackground
            colors={TELEGRAM_WALLPAPER_COLORS}
            pattern={tgBg2}
            patternOpacity={0.22}
            patternTileWidth={420}
          />
        </div>

        <div className="relative z-10 flex min-h-0 flex-1 flex-col">
          {bot && selected ? (
            <ChatPanel
              key={selected.id}
              botId={bot.id}
              botName={bot.displayName}
              botUsername={`@${bot.username}`}
              chat={selected}
              onStatusChange={(status) => chat.changeStatus(selected.id, status)}
            />
          ) : (
            <div className="grid flex-1 place-items-center">
              <span className="rounded-full bg-white/75 px-4 py-1.5 text-sm text-[#5c6170] backdrop-blur-xs">
                Please select chat
              </span>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default UserChat;
