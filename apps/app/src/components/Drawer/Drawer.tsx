import { rem } from 'nativewind';
import { useEffect, useState, type ReactNode } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/icon-shapes';
import { drawerDurationMs } from '../../lib/drawer-motion';
import { useReducedMotion } from '../../lib/use-reduced-motion';
import { HardShadow } from '../../theme/HardShadow/HardShadow';
import { Avatar } from '../Avatar/Avatar';
import { LogoBadge } from '../LogoBadge/LogoBadge';
import { PressableFocus } from '../PressableFocus/PressableFocus';
import { TopBar } from '../TopBar/TopBar';
import { Text } from '../ui/text';

type DrawerProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  closeLabel: string;
  accessibilityLabel: string;
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
};

type DrawerPanelProps = Omit<DrawerProps, 'isOpen'> & {
  progress: Animated.Value;
};

const widestPanelInRem = 20;
const shadowInRem = 0.25;

function DrawerPanel({
  onClose,
  title,
  closeLabel,
  accessibilityLabel,
  header,
  footer,
  children,
  progress,
}: DrawerPanelProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const panelWidth = Math.min(width * 0.8, widestPanelInRem * rem.get());
  const slide = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [-(panelWidth + shadowInRem * rem.get()), 0],
  });

  return (
    <View className="flex-1">
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: progress }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={closeLabel}
          onPress={onClose}
          className="absolute inset-0 bg-background/80"
        />
      </Animated.View>
      <Animated.View
        pointerEvents="box-none"
        style={[
          StyleSheet.absoluteFill,
          { transform: [{ translateX: slide }] },
        ]}
      >
        <HardShadow className="absolute inset-y-0 left-0 w-4/5 max-w-xs">
          <View
            role="navigation"
            aria-label={accessibilityLabel}
            style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
            className="flex-1 border-r-2 border-primary bg-popover"
          >
            <View className="flex-1 gap-5 px-5 pb-6 pt-screen-top">
              <TopBar
                left={
                  <View className="flex-row items-center gap-2.5">
                    <LogoBadge accessibilityLabel={title} />
                    <Text variant="display-btn-sm">{title}</Text>
                  </View>
                }
                right={
                  <TopBar.Button
                    icon="cross"
                    onPress={onClose}
                    accessibilityLabel={closeLabel}
                  />
                }
              />
              {header}
              <View accessibilityRole="list">{children}</View>
              {footer ? <View className="mt-auto">{footer}</View> : null}
            </View>
          </View>
        </HardShadow>
      </Animated.View>
    </View>
  );
}

function Drawer({ isOpen, ...panelProps }: DrawerProps) {
  const isMotionReduced = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(0));
  const [isShown, setIsShown] = useState(isOpen);

  if (isOpen && !isShown) setIsShown(true);

  useEffect(() => {
    const slide = Animated.timing(progress, {
      toValue: isOpen ? 1 : 0,
      duration: isMotionReduced ? 0 : drawerDurationMs,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    });
    slide.start(({ finished }) => {
      if (finished && !isOpen) setIsShown(false);
    });
    return () => slide.stop();
  }, [isOpen, isMotionReduced, progress]);

  return (
    <Modal
      visible={isShown}
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="none"
      onRequestClose={panelProps.onClose}
    >
      <SafeAreaProvider>
        <DrawerPanel {...panelProps} progress={progress} />
      </SafeAreaProvider>
    </Modal>
  );
}

type DrawerItemProps = {
  label: string;
  icon: IconName;
  badge?: string;
  onPress: () => void;
};

function DrawerItem({ label, icon, badge, onPress }: DrawerItemProps) {
  return (
    <View role="listitem" className="border-b-2 border-border">
      <PressableFocus
        accessibilityRole="link"
        accessibilityLabel={badge ? `${label}, ${badge}` : undefined}
        onPress={onPress}
        className="min-h-touch flex-row items-center gap-3.5 px-2"
      >
        <Icon name={icon} decorative className="text-ring" />
        <Text variant="label" className="flex-1">
          {label}
        </Text>
        {badge ? (
          <View className="bg-highlight px-1.5">
            <Text variant="caption" className="text-primary-foreground">
              {badge}
            </Text>
          </View>
        ) : null}
      </PressableFocus>
    </View>
  );
}

type DrawerProfileProps = {
  initial: string;
  name: string;
  status: string;
  onPress: () => void;
};

function DrawerProfile({ initial, name, status, onPress }: DrawerProfileProps) {
  return (
    <PressableFocus
      accessibilityRole="link"
      accessibilityLabel={`${name}, ${status}`}
      onPress={onPress}
      className="min-h-touch flex-row items-center gap-4 border-2 border-input p-2"
    >
      <Avatar initial={initial} size="small" />
      <View className="min-w-0 flex-1">
        <Text variant="label" className="text-foreground">
          {name}
        </Text>
        <Text variant="label-sm" className="text-primary">
          {status}
        </Text>
      </View>
    </PressableFocus>
  );
}

Drawer.Item = DrawerItem;
Drawer.Profile = DrawerProfile;

export { Drawer };
export type { DrawerItemProps, DrawerProfileProps, DrawerProps };
