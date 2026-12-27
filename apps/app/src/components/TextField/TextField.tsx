import { TextInput, type TextInputProps } from 'react-native';

import { placeholderProps } from '../../lib/text-input-interop';
import { cn } from '../../lib/utils';

type TextFieldProps = Pick<
  TextInputProps,
  'value' | 'onChangeText' | 'placeholder' | 'maxLength' | 'autoComplete'
> & {
  accessibilityLabel: string;
  className?: string;
};

function TextField({
  accessibilityLabel,
  className,
  ...props
}: TextFieldProps) {
  return (
    <TextInput
      accessibilityLabel={accessibilityLabel}
      {...placeholderProps}
      autoCorrect={false}
      spellCheck={false}
      className={cn(
        'h-touch min-w-0 border-2 border-input bg-card px-3 font-content text-body text-foreground outline-none placeholder:text-muted-foreground focus:border-ring',
        className,
      )}
      {...props}
    />
  );
}

export { TextField };
export type { TextFieldProps };
