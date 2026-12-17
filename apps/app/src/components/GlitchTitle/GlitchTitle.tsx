import { View } from 'react-native';

import { cn } from '../../lib/utils';
import { Text } from '../ui/text';

type GlitchTitleVariant =
  'display-xl' | 'display-l' | 'display-btn' | 'display-btn-sm';

type GlitchTitleProps = {
  variant?: GlitchTitleVariant;
  className?: string;
  children: string;
};

function GlitchTitle({
  variant = 'display-xl',
  className,
  children,
}: GlitchTitleProps) {
  return (
    <View>
      <View
        aria-hidden
        pointerEvents="none"
        className="absolute inset-0 translate-x-glitch select-none"
      >
        <Text variant={variant} className={cn('text-highlight', className)}>
          {children}
        </Text>
      </View>
      <View
        aria-hidden
        pointerEvents="none"
        className="absolute inset-0 -translate-x-glitch select-none"
      >
        <Text variant={variant} className={cn('text-ring', className)}>
          {children}
        </Text>
      </View>
      <Text variant={variant} accessibilityRole="header" className={className}>
        {children}
      </Text>
    </View>
  );
}

export { GlitchTitle };
export type { GlitchTitleProps, GlitchTitleVariant };
