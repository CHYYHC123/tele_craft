import type { FC } from 'react';
import { CircleHelp } from 'lucide-react';

import FormRow from '@/components/FormRow';
import Skeleton from '@/components/Skeleton';

/** MessageConfigForm 加载中的占位：标签与说明保持静态，只有表单控件显示骨架 */
const MessageConfigFormSkeleton: FC = () => {
  return (
    <div>
      <FormRow label="Name">
        <div className="grid grid-cols-2 gap-3">
          <Skeleton className="h-10 w-full rounded-lg" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
      </FormRow>

      <FormRow label="Message type">
        <Skeleton className="h-5 w-72 max-w-full" />
      </FormRow>

      <FormRow
        label={
          <span className="flex items-center gap-1.5">
            Image
            <CircleHelp className="size-3.5 text-[#8a90a0]" strokeWidth={1.8} />
          </span>
        }
        hint="This will appear above the content"
      >
        <Skeleton className="h-32 w-full rounded-xl" />
      </FormRow>

      <FormRow label="Description" hint="Write a brief description">
        <Skeleton className="h-40 w-full rounded-lg" />
      </FormRow>

      <FormRow
        label={
          <span className="flex items-center gap-2">
            Action button
            <Skeleton className="h-5 w-9 rounded-full" />
          </span>
        }
        hint="Used to jump to websites or other Bots"
      >
        {null}
      </FormRow>
    </div>
  );
};

export default MessageConfigFormSkeleton;
