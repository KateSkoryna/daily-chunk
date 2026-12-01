import { useTranslation } from '@daily-chunk/i18n';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';

import { BlockWord } from '../../components/BlockWord/BlockWord';
import { BonusRow } from '../../components/BonusRow/BonusRow';
import { TopBar } from '../../components/TopBar/TopBar';
import { Screen } from '../../components/Screen/Screen';
import { SheriffStar } from '../../components/SheriffStar/SheriffStar';
import { Button } from '../../components/ui/button';
import { Text } from '../../components/ui/text';
import { rewardDurations, slamMilliseconds } from '../../lib/reward-durations';
import { useCountUp } from '../../lib/use-count-up';
import { useReducedMotion } from '../../lib/use-reduced-motion';

const useNativeDriver = Platform.OS !== 'web';
const autoDropDelay = 2500;
const lessonEndDelay = 3100;
const reducedLessonEndDelay = 2000;
const leaveDuration = 300;
const skipDelay = 800;
const doubleTapMilliseconds = 600;
const firstBonusDelay = 600;
const bonusGap = 400;
const fallDistance = 120;

type LessonEnd = {
  lessonBonus: number;
  streakBonus: number;
  streakDays: number;
};

type SectionDoneScreenProps = {
  lessonNumber: number;
  stepLabel: string;
  sectionXp: number;
  sectionsXp: number;
  finishedCount: number;
  sectionCount: number;
  lessonEnd?: LessonEnd;
  onBack: () => void;
  onQuit: () => void;
  onNext: () => void;
};

type Phase = 'building' | 'landed' | 'leaving' | 'lessonEnd';

function FallIn({
  delay,
  isMotionReduced,
  children,
}: {
  delay: number;
  isMotionReduced: boolean;
  children: ReactNode;
}) {
  const [offset] = useState(() => new Animated.Value(1));
  const [style] = useState(() => ({
    opacity: Animated.subtract(1, offset),
    transform: [
      {
        translateY: offset.interpolate({
          inputRange: [0, 1],
          outputRange: [0, -fallDistance],
        }),
      },
    ],
  }));

  useEffect(() => {
    if (isMotionReduced) {
      offset.setValue(0);
      return;
    }
    const fall = Animated.timing(offset, {
      toValue: 0,
      duration: rewardDurations.fall,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver,
    });
    fall.start();
    return () => fall.stop();
  }, [delay, isMotionReduced, offset]);

  return <Animated.View style={style}>{children}</Animated.View>;
}

function Fade({
  isShown,
  startsShown,
  children,
}: {
  isShown: boolean;
  startsShown: boolean;
  children: ReactNode;
}) {
  const isMotionReduced = useReducedMotion();
  const [opacity] = useState(() => new Animated.Value(startsShown ? 1 : 0));

  useEffect(() => {
    const fade = Animated.timing(opacity, {
      toValue: isShown ? 1 : 0,
      duration: isMotionReduced ? 0 : leaveDuration,
      useNativeDriver,
    });
    fade.start();
    return () => fade.stop();
  }, [isMotionReduced, isShown, opacity]);

  return <Animated.View style={{ opacity }}>{children}</Animated.View>;
}

function FadeIn({ children }: { children: ReactNode }) {
  return (
    <Fade isShown startsShown={false}>
      {children}
    </Fade>
  );
}

function Reward({
  title,
  xp,
  isMotionReduced,
  countDelay,
}: {
  title: string;
  xp: number;
  isMotionReduced: boolean;
  countDelay: number;
}) {
  const { t } = useTranslation();
  const shownXp = useCountUp(xp, isMotionReduced, countDelay);
  const [scale] = useState(() => new Animated.Value(1));
  const [popStyle] = useState(() => ({ transform: [{ scale }] }));
  const [startXp] = useState(xp);

  useEffect(() => {
    if (isMotionReduced || xp === startXp) return;
    const pop = Animated.sequence([
      Animated.timing(scale, {
        toValue: 1.14,
        duration: rewardDurations.reward / 2,
        delay: countDelay,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver,
      }),
      Animated.spring(scale, { toValue: 1, friction: 6, useNativeDriver }),
    ]);
    pop.start();
    return () => pop.stop();
  }, [countDelay, isMotionReduced, scale, startXp, xp]);

  return (
    <View className="items-center gap-1">
      <Text
        variant="display-btn"
        accessibilityRole="header"
        className="text-center text-foreground"
      >
        {title}
      </Text>
      <Animated.View style={popStyle}>
        <Text variant="display-xl" className="text-primary">
          {t('lesson.xpEarned', { count: shownXp })}
        </Text>
      </Animated.View>
    </View>
  );
}

function SectionDoneScreen({
  lessonNumber,
  stepLabel,
  sectionXp,
  sectionsXp,
  finishedCount,
  sectionCount,
  lessonEnd,
  onBack,
  onQuit,
  onNext,
}: SectionDoneScreenProps) {
  const { t } = useTranslation();
  const isMotionReduced = useReducedMotion();
  const shownSince = useRef(Infinity);
  const hasGoneOn = useRef(false);
  const [phase, setPhase] = useState<Phase>('building');
  const [shownBonuses, setShownBonuses] = useState(1);
  const [starTop, setStarTop] = useState(0);
  const [starHeight, setStarHeight] = useState(0);
  const [endHeight, setEndHeight] = useState(0);
  const [canSkip, setCanSkip] = useState(false);
  const [glide] = useState(() => new Animated.Value(0));
  const [shake] = useState(() => new Animated.Value(0));
  const shakeStyle = useMemo(
    () => ({
      transform: [
        {
          translateX: shake.interpolate({
            inputRange: [-1, 1],
            outputRange: [-4, 4],
          }),
        },
      ],
    }),
    [shake],
  );
  const glideStyle = useMemo(
    () => ({
      transform: [
        {
          translateY: glide.interpolate({
            inputRange: [0, 1],
            outputRange: [0, -starTop],
          }),
        },
      ],
    }),
    [glide, starTop],
  );
  const hasLanded = phase !== 'building' || isMotionReduced;
  const isLessonEnd = phase === 'lessonEnd';
  const hasLessonEnd = lessonEnd !== undefined;
  const bonuses = lessonEnd
    ? [
        {
          label: t('sectionDone.sections', { total: sectionCount }),
          xp: sectionsXp,
          tone: 'default' as const,
        },
        {
          label: t('sectionDone.lessonFinished'),
          xp: lessonEnd.lessonBonus,
          tone: 'default' as const,
        },
        ...(lessonEnd.streakBonus > 0
          ? [
              {
                label: t('sectionDone.streak', { days: lessonEnd.streakDays }),
                xp: lessonEnd.streakBonus,
                tone: 'streak' as const,
              },
            ]
          : []),
      ]
    : [];
  const bonusCount = bonuses.length;
  const lessonXp = bonuses
    .slice(0, isMotionReduced ? bonusCount : shownBonuses)
    .reduce((sum, bonus) => sum + bonus.xp, 0);
  const filled = hasLanded ? finishedCount : finishedCount - 1;

  useEffect(() => {
    shownSince.current = Date.now();
  }, []);

  useEffect(() => {
    if (phase !== 'building') return;
    const timer = setTimeout(
      () => setPhase('landed'),
      isMotionReduced ? 0 : autoDropDelay,
    );
    return () => clearTimeout(timer);
  }, [isMotionReduced, phase]);

  useEffect(() => {
    if (phase !== 'landed') return;
    const skipTimer = setTimeout(() => setCanSkip(true), skipDelay);
    const timer = hasLessonEnd
      ? setTimeout(
          () => setPhase(isMotionReduced ? 'lessonEnd' : 'leaving'),
          isMotionReduced ? reducedLessonEndDelay : lessonEndDelay,
        )
      : undefined;
    if (!isMotionReduced) {
      Animated.sequence(
        [1, -1, 0].map((toValue) =>
          Animated.timing(shake, {
            toValue,
            duration: 53,
            delay: toValue === 1 ? slamMilliseconds : 0,
            easing: Easing.step0,
            useNativeDriver,
          }),
        ),
      ).start();
    }
    return () => {
      clearTimeout(timer);
      clearTimeout(skipTimer);
    };
  }, [hasLessonEnd, isMotionReduced, phase, shake]);

  useEffect(() => {
    if (phase !== 'leaving') return;
    const timer = setTimeout(() => setPhase('lessonEnd'), leaveDuration);
    return () => clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (!isLessonEnd) return;
    if (isMotionReduced) {
      glide.setValue(1);
      return;
    }
    Animated.timing(glide, {
      toValue: 1,
      duration: rewardDurations.glide,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver,
    }).start();
    const timers = Array.from({ length: bonusCount }, (_, index) =>
      setTimeout(
        () => setShownBonuses(index + 1),
        firstBonusDelay + index * bonusGap + rewardDurations.fall,
      ),
    );
    return () => timers.forEach(clearTimeout);
  }, [bonusCount, glide, isLessonEnd, isMotionReduced]);

  function pressWord() {
    if (phase === 'building') setPhase('landed');
    if (phase === 'landed' && hasLessonEnd && canSkip) {
      setPhase(isMotionReduced ? 'lessonEnd' : 'leaving');
    }
  }

  const canSkipToEnd = phase === 'landed' && hasLessonEnd && canSkip;
  const wordLabelKey =
    phase === 'building'
      ? 'sectionDone.drop'
      : canSkipToEnd
        ? 'sectionDone.skip'
        : 'sectionDone.word';

  const badgeLabel =
    filled === sectionCount
      ? t('sectionDone.badgeEarned')
      : t('sectionDone.badge', { count: filled, total: sectionCount });

  return (
    <Screen className="gap-4">
      <FadeIn>
        <View className="gap-4">
          {hasLessonEnd ? null : (
            <View className="min-h-touch flex-row items-center justify-between gap-2">
              <TopBar.Action
                icon="back"
                label={t('common.back')}
                onPress={onBack}
              />
              <TopBar.Action
                icon="cross"
                iconPosition="end"
                label={t('lesson.quit')}
                onPress={onQuit}
              />
            </View>
          )}
          <Text variant="label" className="text-highlight">
            {isLessonEnd
              ? t('lesson.title', { number: lessonNumber })
              : stepLabel}
          </Text>
        </View>
      </FadeIn>
      <Animated.View
        style={[{ minHeight: starHeight + endHeight }, shakeStyle]}
      >
        <View
          aria-hidden={isLessonEnd}
          accessibilityElementsHidden={isLessonEnd}
          importantForAccessibility={
            isLessonEnd ? 'no-hide-descendants' : 'auto'
          }
          pointerEvents={isLessonEnd ? 'none' : 'auto'}
        >
          <BlockWord
            isLanded={hasLanded}
            isLeaving={phase === 'leaving' || isLessonEnd}
            isMotionReduced={isMotionReduced}
            isDisabled={
              phase !== 'building' &&
              !(phase === 'landed' && hasLessonEnd && canSkip)
            }
            label={t(wordLabelKey)}
            hint={t('sectionDone.hint')}
            onPress={pressWord}
          />
          <View className="py-4">
            <Fade isShown={!isLessonEnd && phase !== 'leaving'} startsShown>
              <Reward
                title={t('sectionDone.section')}
                countDelay={slamMilliseconds}
                xp={hasLanded ? sectionXp : 0}
                isMotionReduced={isMotionReduced}
              />
            </Fade>
          </View>
        </View>
        <Animated.View
          onLayout={({ nativeEvent }) => {
            setStarTop(nativeEvent.layout.y);
            setStarHeight(nativeEvent.layout.height);
          }}
          style={glideStyle}
        >
          <FadeIn>
            <SheriffStar
              filled={filled}
              total={sectionCount}
              label={badgeLabel}
              isGliding={isLessonEnd}
            />
          </FadeIn>
        </Animated.View>
        {isLessonEnd ? (
          <View
            className="absolute inset-x-0 gap-4 pt-4"
            style={{ top: starHeight }}
            onLayout={({ nativeEvent }) =>
              setEndHeight(nativeEvent.layout.height)
            }
          >
            <FadeIn>
              <Reward
                title={t('sectionDone.lesson')}
                countDelay={0}
                xp={lessonXp}
                isMotionReduced={isMotionReduced}
              />
            </FadeIn>
            <View className="w-full max-w-content gap-2.5 self-center">
              {bonuses.map((bonus, index) => (
                <FallIn
                  key={bonus.label}
                  delay={firstBonusDelay + index * bonusGap}
                  isMotionReduced={isMotionReduced}
                >
                  <BonusRow
                    label={bonus.label}
                    value={`+${bonus.xp}`}
                    tone={bonus.tone}
                  />
                </FallIn>
              ))}
            </View>
          </View>
        ) : null}
      </Animated.View>
      <View className="mt-auto">
        <Button
          onPress={() => {
            const isTooEarly =
              Date.now() - shownSince.current < doubleTapMilliseconds;
            if (isTooEarly || hasGoneOn.current) return;
            hasGoneOn.current = true;
            onNext();
          }}
        >
          <Text>
            {hasLessonEnd ? t('done.backToBase') : t('lesson.nextSection')}
          </Text>
        </Button>
      </View>
    </Screen>
  );
}

export { SectionDoneScreen };
export type { LessonEnd, SectionDoneScreenProps };
