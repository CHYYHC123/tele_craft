import type { FC } from 'react';
import { Lottie } from 'lottie-react';

import duckBg from '@/assets/image/home/duck_bg1.png';
import duckAnimation from '@/assets/image/home/sunglasses-duck.json';
import Button from '@/components/Button';
import { cn } from '@/utils';

export type TutorialBannerSize = 'sm' | 'md';

interface TutorialBannerProps {
  size?: TutorialBannerSize;
  className?: string;
  onStart?: () => void;
}

const SIZE_CLASS: Record<
  TutorialBannerSize,
  { root: string; badge: string; title: string; button: string }
> = {
  sm: {
    root: 'min-h-28 rounded-xl p-3',
    badge: 'px-2 py-px text-[10px]',
    title: 'mt-1 text-[10px] max-w-[90%]',
    button: 'mt-2 h-7 px-3 text-[10px]',
  },
  md: {
    root: 'min-h-40 rounded-2xl p-6',
    badge: 'px-2.5 py-0.5 text-xs',
    title: 'mt-2 text-xl',
    button: 'mt-4 px-5',
  },
};

const TutorialBanner: FC<TutorialBannerProps> = ({ size = 'md', className, onStart }) => {
  const sizeClass = SIZE_CLASS[size];

  return (
    <section
      className={cn(
        'relative flex items-center overflow-hidden bg-[#4e96ff] text-white',
        sizeClass.root,
        className,
      )}
    >
      <img src={duckBg} alt="" className="absolute inset-0 size-full object-cover object-right" />
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-[80%] aspect-square h-[75%] -translate-x-1/2 -translate-y-1/2"
      >
        <Lottie src={duckAnimation} renderer="canvas" autoplay segment={[0, 90]} />
      </div>

      <div className="relative z-10 max-w-[60%]">
        <span className={cn('inline-block rounded-full bg-white/25', sizeClass.badge)}>/start</span>
        <h2 className={cn('leading-snug font-semibold', sizeClass.title)}>
          How to start your robot configuration
        </h2>
        <Button
          size="sm"
          className={cn(
            'rounded-full bg-[#5fd3ff] text-white hover:bg-[#4cc6f5]',
            sizeClass.button,
          )}
          onClick={onStart}
        >
          Start tutorial
        </Button>
      </div>
    </section>
  );
};

export default TutorialBanner;
