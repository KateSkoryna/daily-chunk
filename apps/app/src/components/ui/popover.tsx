import * as PopoverPrimitive from '@rn-primitives/popover';
import { rem } from 'nativewind';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HardShadow } from '../../theme/HardShadow/HardShadow';

const Popover = PopoverPrimitive.Root;
const PopoverTrigger = PopoverPrimitive.Trigger;
type PopoverTriggerRef = PopoverPrimitive.TriggerRef;

function usePanelOnWeb(accessibilityLabel: string) {
  const { onOpenChange } = PopoverPrimitive.useRootContext();
  const [panel, setPanel] = useState<unknown>(null);
  const isClosedByOutsidePress = useRef(false);
  const close = useRef(onOpenChange);

  useEffect(() => {
    close.current = onOpenChange;
  });

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const dialog = (panel as HTMLElement | null)?.closest('[role="dialog"]');
    if (!dialog) return;

    dialog.setAttribute('aria-label', accessibilityLabel);
    isClosedByOutsidePress.current = false;

    const closeOnOutsidePress = (event: PointerEvent) => {
      const target = event.target as Element;
      if (dialog.contains(target)) return;
      if (target.closest(`[aria-controls="${dialog.id}"]`)) return;
      isClosedByOutsidePress.current = true;
      close.current(false);
    };

    document.addEventListener('pointerdown', closeOnOutsidePress, true);
    return () =>
      document.removeEventListener('pointerdown', closeOnOutsidePress, true);
  }, [panel, accessibilityLabel]);

  const keepFocusWhereThePressWas = (event: Event) => {
    if (isClosedByOutsidePress.current) event.preventDefault();
  };

  return { setPanel, keepFocusWhereThePressWas };
}

function PopoverContent({
  children,
  accessibilityLabel,
}: {
  children: ReactNode;
  accessibilityLabel: string;
}) {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const shadowOffset = rem.get() / 4;
  const offsetTowardsStart =
    Platform.OS === 'web' ? shadowOffset : -shadowOffset;
  const { setPanel, keepFocusWhereThePressWas } =
    usePanelOnWeb(accessibilityLabel);

  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Overlay
        style={Platform.OS === 'web' ? undefined : StyleSheet.absoluteFill}
      >
        <PopoverPrimitive.Content
          align="end"
          alignOffset={offsetTowardsStart}
          sideOffset={shadowOffset}
          insets={insets}
          aria-label={accessibilityLabel}
          onCloseAutoFocus={keepFocusWhereThePressWas}
          className="z-10"
        >
          <HardShadow className="w-rail">
            <View
              ref={setPanel}
              className="border-2 border-ring bg-popover"
              style={{ maxHeight: windowHeight / 2 }}
            >
              <ScrollView
                className="max-h-flashcard"
                showsVerticalScrollIndicator={false}
                contentContainerClassName="gap-2 p-2"
              >
                {children}
              </ScrollView>
            </View>
          </HardShadow>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Overlay>
    </PopoverPrimitive.Portal>
  );
}

export { Popover, PopoverContent, PopoverTrigger };
export type { PopoverTriggerRef };
