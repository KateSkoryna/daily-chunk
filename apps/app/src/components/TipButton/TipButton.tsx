import { cn } from '../../lib/utils';
import { Icon } from '../Icon/Icon';
import { PressableFocus } from '../PressableFocus/PressableFocus';
import { TextClassContext } from '../ui/text';

type TipButtonProps = {
  label: string;
  isOpen: boolean;
  onToggle: () => void;
  className?: string;
};

function TipButton({ label, isOpen, onToggle, className }: TipButtonProps) {
  return (
    <TextClassContext.Provider value={isOpen ? 'text-background' : 'text-ring'}>
      <PressableFocus
        accessibilityRole="button"
        accessibilityLabel={label}
        aria-expanded={isOpen}
        onPress={onToggle}
        className={cn(
          'items-center justify-center',
          isOpen && 'bg-ring',
          className,
        )}
      >
        <Icon name="lamp" decorative />
      </PressableFocus>
    </TextClassContext.Provider>
  );
}

export { TipButton };
export type { TipButtonProps };
