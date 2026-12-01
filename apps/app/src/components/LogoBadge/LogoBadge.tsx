import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Path, Svg } from '../Icon/svg-interop';
import {
  discPath,
  lettersPath,
  shadowStarPath,
  starPath,
  starViewBox,
} from './star-shape';

type LogoBadgeProps = {
  accessibilityLabel: string;
};

function Layer({
  colourClass,
  children,
}: {
  colourClass: string;
  children: ReactNode;
}) {
  return (
    <Svg
      viewBox={starViewBox}
      className={`absolute inset-0 size-full ${colourClass}`}
    >
      {children}
    </Svg>
  );
}

function LogoBadge({ accessibilityLabel }: LogoBadgeProps) {
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      className="size-10"
    >
      <Layer colourClass="text-highlight">
        <Path d={shadowStarPath} fill="currentColor" />
      </Layer>
      <Layer colourClass="text-primary">
        <Path d={starPath} fill="currentColor" />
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
  );
}

export { LogoBadge };
export type { LogoBadgeProps };
