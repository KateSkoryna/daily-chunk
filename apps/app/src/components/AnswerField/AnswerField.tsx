import { TextInput } from 'react-native';

import { placeholderProps } from '../../lib/text-input-interop';
import { cn } from '../../lib/utils';

type AnswerFieldStatus = 'open' | 'correct' | 'wrong';

const statusClasses = {
  open: 'border-field',
  correct: 'border-success',
  wrong: 'border-highlight',
} satisfies Record<AnswerFieldStatus, string>;

type AnswerFieldProps = {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit?: () => void;
  status?: AnswerFieldStatus;
  accessibilityLabel: string;
  placeholder?: string;
};

function AnswerField({
  value,
  onChangeText,
  onSubmit,
  status = 'open',
  accessibilityLabel,
  placeholder,
}: AnswerFieldProps) {
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      onSubmitEditing={onSubmit}
      readOnly={status !== 'open'}
      returnKeyType="done"
      autoCapitalize="none"
      autoCorrect={false}
      spellCheck={false}
      placeholder={placeholder}
      {...placeholderProps}
      accessibilityLabel={accessibilityLabel}
      className={cn(
        'h-touch w-full border-2 bg-card px-3 font-content text-body text-foreground outline-none placeholder:text-muted-foreground',
        statusClasses[status],
      )}
    />
  );
}

export { AnswerField };
export type { AnswerFieldProps, AnswerFieldStatus };
