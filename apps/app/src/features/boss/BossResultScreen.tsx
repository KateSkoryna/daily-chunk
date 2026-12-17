import { useTranslation } from '@daily-chunk/i18n';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { BlockWord } from '../../components/BlockWord/BlockWord';
import { BonusRow } from '../../components/BonusRow/BonusRow';
import { GlitchTitle } from '../../components/GlitchTitle/GlitchTitle';
import {
  FadeIn,
  FallIn,
  Reward,
} from '../../components/RewardMotion/RewardMotion';
import { Screen } from '../../components/Screen/Screen';
import { Button } from '../../components/ui/button';
import { Text } from '../../components/ui/text';
import { slamMilliseconds } from '../../lib/reward-durations';
import { useReducedMotion } from '../../lib/use-reduced-motion';

const autoDropDelay = 1600;
const firstRowDelay = 500;

type BossResultScreenProps = {
  passed: boolean;
  correct: number;
  total: number;
  xp: number;
  onRetry: () => void;
  onHome: () => void;
};

function BossResultScreen({
  passed,
  correct,
  total,
  xp,
  onRetry,
  onHome,
}: BossResultScreenProps) {
  const { t } = useTranslation();
  const isMotionReduced = useReducedMotion();
  const [isDropped, setIsDropped] = useState(!passed);
  const hasLanded = isDropped || isMotionReduced;

  useEffect(() => {
    if (isDropped) return undefined;
    const timer = setTimeout(() => setIsDropped(true), autoDropDelay);
    return () => clearTimeout(timer);
  }, [isDropped]);

  return (
    <Screen className="gap-4">
      <FadeIn>
        <GlitchTitle variant="display-l">{t('boss.title')}</GlitchTitle>
      </FadeIn>
      {passed ? (
        <BlockWord
          word="bravo"
          isLanded={hasLanded}
          isLeaving={false}
          isMotionReduced={isMotionReduced}
          isDisabled={hasLanded}
          label={t(hasLanded ? 'boss.passed' : 'boss.dropBravo')}
          hint={t('sectionDone.hint')}
          onPress={() => setIsDropped(true)}
        />
      ) : null}
      <View accessibilityRole="alert" role="status">
        <Reward
          title={t(passed ? 'boss.passed' : 'boss.failed')}
          xp={hasLanded ? xp : 0}
          isMotionReduced={isMotionReduced}
          countDelay={passed ? slamMilliseconds : 0}
        />
      </View>
      {hasLanded ? (
        <View className="w-full max-w-content gap-2.5 self-center">
          <FallIn delay={firstRowDelay} isMotionReduced={isMotionReduced}>
            <BonusRow
              label={t('boss.score', { correct, total })}
              value={`+${xp}`}
            />
          </FallIn>
        </View>
      ) : null}
      <View className="mt-auto gap-3">
        {passed ? null : (
          <Button onPress={onRetry}>
            <Text>{t('boss.retry')}</Text>
          </Button>
        )}
        <Button variant={passed ? 'default' : 'secondary'} onPress={onHome}>
          <Text>{t('review.backHome')}</Text>
        </Button>
      </View>
    </Screen>
  );
}

export { BossResultScreen };
export type { BossResultScreenProps };
