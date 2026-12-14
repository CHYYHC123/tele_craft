import type { FC } from 'react';

import { cn } from '@/utils';

interface BotAvatarProps {
  /** 机器人名称，用于提取展示首字母（默认兜底 'B'） */
  name?: string;
  /** 右上角的蓝色在线点 */
  badge?: boolean;
  className?: string;
}

/** 机器人头像：暖橙渐变圆底 + 白色首字母 */
const BotAvatar: FC<BotAvatarProps> = ({ name, badge = false, className }) => {
  const initial = name?.trim().charAt(0).toUpperCase() || 'B';

  return (
    <span
      aria-hidden
      className={cn(
        '@container relative grid size-9 shrink-0 place-items-center rounded-full bg-linear-to-b from-[#ffcd58] to-[#ff9846] font-bold text-white select-none',
        className,
      )}
    >
      <span className="text-[48cqw] leading-none">{initial}</span>
      {badge ? (
        <span className="absolute top-0 right-0 size-2.5 rounded-full border-2 border-white bg-[#1d8cf8]" />
      ) : null}
    </span>
  );
};

export default BotAvatar;
