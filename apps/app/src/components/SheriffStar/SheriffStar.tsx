import { useId, type ReactNode } from 'react';
import { View } from 'react-native';

import { cn } from '../../lib/utils';
import { ClipPath, Defs, G, Path, Svg } from '../Icon/svg-interop';
import {
  discPath,
  lettersPath,
  starPath,
  starViewBox,
} from '../LogoBadge/star-shape';
import { Text } from '../ui/text';
import { dropPath, liquidPath } from './star-motion';
import { useStarMotion } from './use-star-motion';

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

  return (
    <View className="items-center gap-1">
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={label}
        className="h-star w-star"
      >
        <Layer colourClass="text-highlight">
          <G transform={`translate(${frame.shadowX}, ${frame.shadowY})`}>
            <StarClip name={`shadow${id}`}>
              <Path
                d={liquidPath(frame.shadowLevel, frame.wave, 9)}
                fill="currentColor"
              />
            </StarClip>
          </G>
        </Layer>
        <Layer colourClass="text-card">
          <Path d={starPath} fill="currentColor" />
        </Layer>
        <Layer colourClass="text-highlight">
          <StarClip name={`back${id}`}>
            <Path
              d={liquidPath(frame.level - 3, frame.backWave, 10)}
              fill="currentColor"
            />
          </StarClip>
        </Layer>
        <Layer colourClass="text-primary">
          <StarClip name={`front${id}`}>
            <Path
              d={liquidPath(frame.level, frame.wave, 8)}
              fill="currentColor"
            />
          </StarClip>
          <Path
            d={starPath}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {frame.drop === null ? null : (
            <Path d={dropPath(frame.drop)} fill="currentColor" />
          )}
        </Layer>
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
