import { useState, type FC, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

import DropdownMenu from '@/components/DropdownMenu';
import { cn } from '@/utils';

export interface SelectOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

interface SelectProps {
  options?: SelectOption[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  /** 触发按钮左侧前缀（如图标、头像） */
  prefix?: ReactNode;
  /** 自定义触发按钮；不传时使用默认带箭头按钮 */
  renderTrigger?: (props: { open: boolean; toggle: () => void }) => ReactNode;
  /** 下拉菜单顶部自定义区域（如用户信息） */
  header?: ReactNode;
  /** 下拉菜单底部自定义扩展区（如“新建”或“退出”按钮） */
  footer?: ReactNode | ((helpers: { close: () => void }) => ReactNode);
  /** 下拉面板水平对齐方向，同时决定缩放原点 */
  align?: 'left' | 'right';
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
  menuClassName?: string;
}

/** 通用下拉选择器：支持前缀、自定义触发器、顶部/底部扩展区、origin-aware 缩放淡入淡出动画 */
const Select: FC<SelectProps> = ({
  options = [],
  value,
  onChange,
  placeholder = 'Select...',
  prefix,
  renderTrigger,
  header,
  footer,
  align = 'left',
  disabled = false,
  className,
  triggerClassName,
  menuClassName,
}) => {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);
  const selected = options.find((item) => item.value === value);

  const handleToggle = () => {
    if (disabled) return;
    setOpen((prev) => !prev);
  };

  const handleSelect = (option: SelectOption) => {
    if (option.disabled) return;
    onChange?.(option.value);
    close();
  };

  return (
    <div className={cn('relative inline-block', className)}>
      {renderTrigger ? (
        renderTrigger({ open, toggle: handleToggle })
      ) : (
        <button
          type="button"
          disabled={disabled}
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={handleToggle}
          className={cn(
            'flex h-9 cursor-pointer items-center gap-2 rounded-xl px-2 text-sm font-medium text-[#191b26] opacity-80 transition-opacity duration-150 hover:opacity-100 aria-expanded:opacity-100 disabled:cursor-not-allowed disabled:opacity-40',
            triggerClassName,
          )}
        >
          {prefix}
          <span className="max-w-40 truncate">{selected ? selected.label : placeholder}</span>
          <ChevronDown
            className={cn(
              'ease-out-quint size-4 shrink-0 text-[#5c6170] transition-transform duration-180',
              open && 'rotate-180',
            )}
            aria-hidden="true"
          />
        </button>
      )}

      <DropdownMenu
        open={open}
        onClose={close}
        className={cn(
          'top-full mt-1 min-w-48 p-1',
          align === 'right' ? 'right-0 origin-top-right' : 'left-0 origin-top-left',
          menuClassName,
        )}
      >
        {header}
        {header && options.length > 0 && <div className="my-1 border-t border-[#e4e7ee]" />}
        {options.map((option) => {
          const isSelected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="menuitemradio"
              aria-checked={isSelected}
              disabled={option.disabled}
              onClick={() => handleSelect(option)}
              className={cn(
                'block w-full cursor-pointer truncate rounded-md px-4 py-2 text-left text-sm text-[#191b26] transition-colors duration-150 hover:bg-[#f5f6f8] disabled:cursor-not-allowed disabled:opacity-40',
                isSelected && 'bg-[#f5f6f8]',
              )}
            >
              {option.label}
            </button>
          );
        })}
        {footer && (
          <div>
            {(options.length > 0 || header) && (
              <div className={cn('border-t border-[#e4e7ee]', options.length > 0 && 'my-1')} />
            )}
            {typeof footer === 'function' ? footer({ close }) : footer}
          </div>
        )}
      </DropdownMenu>
    </div>
  );
};

export default Select;
