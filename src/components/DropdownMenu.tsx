import { useEffect, type FC, type ReactNode } from 'react';

import { cn } from '@/utils';

interface DropdownMenuProps {
  open: boolean;
  onClose: () => void;
  /** 相对父级（需 relative）的定位与原点 className */
  className?: string;
  children: ReactNode;
}

/** 点击外部或按 Esc 关闭的下拉面板（带 origin-aware 缩放淡入淡出动画） */
const DropdownMenu: FC<DropdownMenuProps> = ({ open, onClose, className, children }) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <>
      {open && <div aria-hidden className="fixed inset-0 z-10" onClick={onClose} />}
      <div
        role="menu"
        aria-hidden={!open}
        inert={!open}
        className={cn(
          'ease-out-quint absolute z-20 min-w-40 origin-top-left rounded-xl bg-white py-1 shadow-[0_6px_24px_rgba(25,27,38,0.14)] transition-[opacity,transform] duration-180',
          open
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none -translate-y-1 scale-[0.93] opacity-0',
          className,
        )}
      >
        {children}
      </div>
    </>
  );
};

export default DropdownMenu;
