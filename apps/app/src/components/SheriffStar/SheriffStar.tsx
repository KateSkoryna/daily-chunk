import { useId, type ReactNode } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedProps,
  useAnimatedStyle,
} from 'react-native-reanimated';

import { cn } from '../../lib/utils';
import { ClipPath, Defs, G, Path, Svg } from '../Icon/svg-interop';
import {
  discPath,
  lettersPath,
  starPath,
  starViewBox,
} from '../LogoBadge/star-shape';
import { Text } from '../ui/text';
import { dropPath, emptyLevel, liquidPath } from './star-motion';
import { useStarMotion } from './use-star-motion';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const fillParent = {
  position: 'absolute',
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
} as const;

const noPath = 'M0 0';

type SheriffStarProps = {
  filled: number;
  total: number;
  label: string;
  isGliding?: boolean;
};

type LayerProps = { colourClass: string; children: ReactNode };

function Layer({ colourClass, children }: LayerProps) {
  return (
    <Svg
      viewBox={starViewBox}
      className={cn('absolute inset-0 size-full', colourClass)}
    >
      {children}
    </Svg>
  );
}

function StarClip({ children, name }: { children: ReactNode; name: string }) {
  return (
    <>
      <Defs>
        <ClipPath id={name}>
          <Path d={starPath} />
        </ClipPath>
      </Defs>
      <G clipPath={`url(#${name})`}>{children}</G>
    </>
  );
}

function SheriffStar({
  filled,
  total,
  label,
  isGliding = false,
}: SheriffStarProps) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const frame = useStarMotion({ filled, total, isGliding });
  const shadowProps = useAnimatedProps(() => {
    const { shadowLevel, wave } = frame.get();
    return {
      d: shadowLevel < emptyLevel ? liquidPath(shadowLevel, wave, 9) : noPath,
    };
  });
  const backProps = useAnimatedProps(() => {
    const { level, backWave } = frame.get();
    return { d: liquidPath(level - 3, backWave, 10) };
  });
  const frontProps = useAnimatedProps(() => {
    const { level, wave } = frame.get();
    return { d: liquidPath(level, wave, 8) };
  });
  const shadowStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: frame.get().shadowX },
      { translateY: frame.get().shadowY },
    ],
  }));
  const dropStyle = useAnimatedStyle(() => ({
    opacity: frame.get().dropOpacity,
    transform: [{ translateY: frame.get().drop }],
  }));

  return (
    <View className="items-center gap-1">
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={label}
        className="h-star w-star"
      >
        <Animated.View style={[fillParent, shadowStyle]}>
          <Layer colourClass="text-highlight">
            <StarClip name={`shadow${id}`}>
              <AnimatedPath animatedProps={shadowProps} fill="currentColor" />
            </StarClip>
          </Layer>
        </Animated.View>
        <Layer colourClass="text-card">
          <Path d={starPath} fill="currentColor" />
        </Layer>
        <Layer colourClass="text-highlight">
          <StarClip name={`back${id}`}>
            <AnimatedPath animatedProps={backProps} fill="currentColor" />
          </StarClip>
        </Layer>
        <Layer colourClass="text-primary">
          <StarClip name={`front${id}`}>
            <AnimatedPath animatedProps={frontProps} fill="currentColor" />
          </StarClip>
          <Path
            d={starPath}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </Layer>
        <Animated.View style={[fillParent, dropStyle]}>
          <Layer colourClass="text-primary">
            <Path d={dropPath(0)} fill="currentColor" />
          </Layer>
        </Animated.View>
        <Layer colourClass="text-background">
          <Path d={discPath} fill="currentColor" />
        </Layer>
        <Layer colourClass="text-primary">
          <Path
            d={lettersPath}
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinejoin="miter"
          />
        </Layer>
      </View>
      <Text
        variant="label"
        className="text-muted-foreground"
        aria-hidden
        importantForAccessibility="no"
      >
        {label}
      </Text>
    </View>
  );
}

export { SheriffStar };
export type { SheriffStarProps };
