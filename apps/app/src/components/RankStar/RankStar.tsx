import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Path, Svg } from '../Icon/svg-interop';
import { discPath, starPath, starViewBox } from '../LogoBadge/star-shape';
import { Text } from '../ui/text';

type RankStarProps = {
  numeral: string;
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

function RankStar({ numeral, accessibilityLabel }: RankStarProps) {
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      className="size-16 items-center justify-center"
    >
      <Layer colourClass="text-primary">
        <Path d={starPath} fill="currentColor" />
      </Layer>
      <Layer colourClass="text-background">
        <Path d={discPath} fill="currentColor" />
      </Layer>
      <Text
        variant="label-sm"
        className="text-primary"
        importantForAccessibility="no"
      >
        {numeral}
      </Text>
    </View>
  );
}

export { RankStar };
export type { RankStarProps };
