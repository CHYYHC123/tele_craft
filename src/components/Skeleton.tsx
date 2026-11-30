import type { FC } from 'react';

import { cn } from '@/utils';

interface SkeletonProps {
  /** 通过 className 控制宽高与圆角，如 `h-4 w-24` */
  className?: string;
}

const Skeleton: FC<SkeletonProps> = ({ className }) => {
  return (
    <div aria-hidden="true" className={cn('animate-pulse rounded-md bg-slate-200', className)} />
  );
};

export default Skeleton;
