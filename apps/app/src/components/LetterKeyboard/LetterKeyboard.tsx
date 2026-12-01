import { useEffect, useRef, type ComponentRef } from 'react';
import { Keyboard, Platform, TextInput } from 'react-native';

import { cn } from '../../lib/utils';

type LetterKeyboardProps = {
  label: string;
  focusKey: string;
  onKeyPress: (letter: string) => void;
  onDismiss: () => void;
  className?: string;
};

function upperCaseLetter(letter: string) {
  const upperCase = letter.toUpperCase();
  return upperCase.length === 1 ? upperCase : letter;
}

function isLetter(text: string) {
  return /^\p{L}$/u.test(text);
}

function LetterKeyboard({
  label,
  focusKey,
  onKeyPress,
  onDismiss,
  className,
}: LetterKeyboardProps) {
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const handlers = useRef({ onKeyPress, onDismiss });

  useEffect(() => {
    handlers.current = { onKeyPress, onDismiss };
  }, [onKeyPress, onDismiss]);

  useEffect(() => {
    input.current?.focus();
  }, [focusKey]);

  useEffect(() => {
    if (Platform.OS === 'web') {
      const handleKey = (event: KeyboardEvent) => {
        if (event.key === 'Escape') handlers.current.onDismiss();
        const isShortcut = event.ctrlKey || event.metaKey;
        const isTypedInField = event.target === (input.current as unknown);
        if (!isShortcut && !isTypedInField && isLetter(event.key)) {
          handlers.current.onKeyPress(upperCaseLetter(event.key));
        }
      };
      window.addEventListener('keydown', handleKey);
      return () => window.removeEventListener('keydown', handleKey);
    }
    const subscription = Keyboard.addListener('keyboardDidHide', () =>
      handlers.current.onDismiss(),
    );
    return () => subscription.remove();
  }, []);

  return (
    <TextInput
      ref={input}
      autoFocus
      value=""
      accessibilityLabel={label}
      autoCapitalize="characters"
      autoComplete="off"
      autoCorrect={false}
      spellCheck={false}
      caretHidden
      keyboardType={Platform.OS === 'android' ? 'visible-password' : 'default'}
      onChangeText={(text) => {
        for (const letter of text) {
          if (isLetter(letter)) onKeyPress(upperCaseLetter(letter));
        }
      }}
      className={cn('absolute size-1 opacity-0', className)}
    />
  );
}

export { LetterKeyboard };
export type { LetterKeyboardProps };
