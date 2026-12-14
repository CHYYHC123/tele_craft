import type { FC, ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';

import Skeleton from '@/components/Skeleton';
import { cn } from '@/utils';
import { renderMarkdown } from '@/utils/markdown-render';

interface MessageBubbleProps {
  text: string;
  /** 气泡顶部的固定标题，仅用于展示，不属于 text */
  title?: string;
  /** 选中态：外层显示蓝色描边 */
  selected?: boolean;
  /** 气泡顶部的媒体内容（图片等） */
  media?: ReactNode;
  /** 气泡右下角的时间 */
  time?: string;
  /** 气泡下方的操作按钮文案 */
  actions?: string[];
  /** 正文加载中：用骨架屏占位 text 的位置 */
  loading?: boolean;
}

const MessageBubble: FC<MessageBubbleProps> = ({
  text,
  title,
  selected = false,
  media,
  time,
  actions = [],
  loading = false,
}) => {
  return (
    <div
      className={cn(
        'rounded-xl border-2 p-1',
        selected ? 'border-[#1d8cf8]' : 'border-transparent',
      )}
    >
      <div className="overflow-hidden rounded-xl bg-[#dff0fb] text-[#191b26]">
        {media}
        {title || text || time || loading ? (
          <div className="px-3 py-2.5">
            {title ? (
              <p className="mb-2 text-[11px] leading-snug font-medium wrap-break-word">{title}</p>
            ) : null}
            {loading ? (
              <div className="space-y-1.5 py-0.5">
                <Skeleton className="h-2.5 w-full bg-white/60" />
                <Skeleton className="h-2.5 w-4/5 bg-white/60" />
              </div>
            ) : text ? (
              <div className="text-[11px] leading-snug">{renderMarkdown(text)}</div>
            ) : null}
            {time ? (
              <span className="mt-0.5 block text-right text-[9px] text-[#7a93a8]">{time}</span>
            ) : null}
          </div>
        ) : null}
      </div>

      {actions.length > 0 ? (
        <ul className="mt-1 flex flex-col gap-1">
          {actions.map((label, index) => (
            <li
              key={index}
              className="relative truncate rounded-lg bg-[#6fae8e] px-5 py-1.5 text-center text-[11px] text-white"
            >
              {label}
              <ArrowUpRight
                className="absolute top-1 right-1.5 size-3 opacity-90"
                strokeWidth={2.2}
                aria-hidden="true"
              />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
};

export default MessageBubble;
