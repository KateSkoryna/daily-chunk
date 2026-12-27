import {
  digestSchedules,
  wordChecksPerDayOptions,
  wordsPerLessonOptions,
  type DigestSchedule,
  type WordChecksPerDay,
  type WordsPerLesson,
} from '@daily-chunk/core';
import { useTranslation, type AppLanguage } from '@daily-chunk/i18n';
import { useRef } from 'react';
import { View } from 'react-native';

import { DropdownButton } from '../../components/DropdownButton/DropdownButton';
import { GlitchTitle } from '../../components/GlitchTitle/GlitchTitle';
import { ListGroup } from '../../components/ListGroup/ListGroup';
import { OptionList } from '../../components/OptionList/OptionList';
import { Screen } from '../../components/Screen/Screen';
import { SectionLabel } from '../../components/SectionLabel/SectionLabel';
import { SegmentedTabs } from '../../components/SegmentedTabs/SegmentedTabs';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  type PopoverTriggerRef,
} from '../../components/ui/popover';
import { Text } from '../../components/ui/text';
import { digestTimes } from './digest-times';

const wordChecksChoices: WordChecks[] = [0, ...wordChecksPerDayOptions];
const switcherLanguages = ['ru', 'en'] as const satisfies AppLanguage[];

type WordChecks = 0 | WordChecksPerDay;

type SettingsScreenProps = {
  wordsPerLesson: WordsPerLesson;
  onWordsPerLessonChange: (wordsPerLesson: WordsPerLesson) => void;
  digestSchedule: DigestSchedule;
  onDigestScheduleChange: (digestSchedule: DigestSchedule) => void;
  digestTime: string;
  onDigestTimeChange: (digestTime: string) => void;
  wordChecks: WordChecks;
  onWordChecksChange: (wordChecks: WordChecks) => void;
  appLanguage: AppLanguage;
  onAppLanguageChange: (appLanguage: AppLanguage) => void;
};

function SettingText({ title, hint }: { title: string; hint: string }) {
  return (
    <View>
      <Text variant="ui" className="text-foreground">
        {title}
      </Text>
      <Text variant="caption">{hint}</Text>
    </View>
  );
}

function SettingsScreen({
  wordsPerLesson,
  onWordsPerLessonChange,
  digestSchedule,
  onDigestScheduleChange,
  digestTime,
  onDigestTimeChange,
  wordChecks,
  onWordChecksChange,
  appLanguage,
  onAppLanguageChange,
}: SettingsScreenProps) {
  const { t } = useTranslation();
  const wordsTrigger = useRef<PopoverTriggerRef>(null);
  const scheduleTrigger = useRef<PopoverTriggerRef>(null);
  const timeTrigger = useRef<PopoverTriggerRef>(null);
  const checksTrigger = useRef<PopoverTriggerRef>(null);

  const wordsSummary = t('settings.wordsPerLessonValue', {
    count: wordsPerLesson,
  });
  const scheduleSummary = t(`settings.digestSchedule.${digestSchedule}`);
  const checksSummary = t(`settings.checksPerDay.${wordChecks}`);

  return (
    <Screen className="gap-4">
      <GlitchTitle variant="display-l">{t('settings.title')}</GlitchTitle>
      <SectionLabel>{t('settings.lessonsSection')}</SectionLabel>
      <ListGroup>
        <ListGroup.Row
          key="words-per-lesson"
          right={
            <Popover>
              <PopoverTrigger ref={wordsTrigger} asChild>
                <DropdownButton
                  className="w-40"
                  value={wordsSummary}
                  accessibilityLabel={t('settings.wordsPerLessonLabel', {
                    value: wordsSummary,
                  })}
                />
              </PopoverTrigger>
              <PopoverContent
                accessibilityLabel={t('settings.wordsPerLessonTitle')}
              >
                <OptionList
                  accessibilityLabel={t('settings.wordsPerLessonTitle')}
                  options={wordsPerLessonOptions.map((count) => ({
                    value: String(count),
                    label: t('settings.wordsPerLessonValue', { count }),
                  }))}
                  value={String(wordsPerLesson)}
                  onSelect={(count) => {
                    onWordsPerLessonChange(Number(count) as WordsPerLesson);
                    wordsTrigger.current?.close();
                  }}
                />
              </PopoverContent>
            </Popover>
          }
        >
          <SettingText
            title={t('settings.wordsPerLessonTitle')}
            hint={t('settings.wordsPerLessonHint')}
          />
        </ListGroup.Row>
      </ListGroup>
      <SectionLabel>{t('settings.notificationsSection')}</SectionLabel>
      <ListGroup>
        <ListGroup.Row
          key="digest-days"
          right={
            <Popover>
              <PopoverTrigger ref={scheduleTrigger} asChild>
                <DropdownButton
                  className="w-40"
                  value={scheduleSummary}
                  accessibilityLabel={t('settings.digestDays', {
                    value: scheduleSummary,
                  })}
                />
              </PopoverTrigger>
              <PopoverContent
                accessibilityLabel={t('settings.digestDaysTitle')}
              >
                <OptionList
                  accessibilityLabel={t('settings.digestDaysTitle')}
                  options={digestSchedules.map((schedule) => ({
                    value: schedule,
                    label: t(`settings.digestSchedule.${schedule}`),
                  }))}
                  value={digestSchedule}
                  onSelect={(schedule) => {
                    onDigestScheduleChange(schedule);
                    scheduleTrigger.current?.close();
                  }}
                />
              </PopoverContent>
            </Popover>
          }
        >
          <SettingText
            title={t('settings.digestDaysTitle')}
            hint={t('settings.digestDaysHint')}
          />
        </ListGroup.Row>
        <ListGroup.Row
          key="digest-time"
          right={
            <Popover>
              <PopoverTrigger ref={timeTrigger} asChild>
                <DropdownButton
                  className="w-40"
                  value={digestTime}
                  accessibilityLabel={t('settings.digestTime', {
                    time: digestTime,
                  })}
                />
              </PopoverTrigger>
              <PopoverContent
                accessibilityLabel={t('settings.digestTimeTitle')}
              >
                <OptionList
                  accessibilityLabel={t('settings.digestTimeTitle')}
                  options={digestTimes.map((time) => ({
                    value: time,
                    label: time,
                  }))}
                  value={digestTime}
                  onSelect={(time) => {
                    onDigestTimeChange(time);
                    timeTrigger.current?.close();
                  }}
                />
              </PopoverContent>
            </Popover>
          }
        >
          <SettingText
            title={t('settings.digestTimeTitle')}
            hint={t('settings.digestTimeHint')}
          />
        </ListGroup.Row>
        <ListGroup.Row
          key="word-check"
          right={
            <Popover>
              <PopoverTrigger ref={checksTrigger} asChild>
                <DropdownButton
                  className="w-40"
                  value={checksSummary}
                  accessibilityLabel={t('settings.checksLabel', {
                    value: checksSummary,
                  })}
                />
              </PopoverTrigger>
              <PopoverContent accessibilityLabel={t('settings.checksTitle')}>
                <OptionList
                  accessibilityLabel={t('settings.checksTitle')}
                  options={wordChecksChoices.map((count) => ({
                    value: String(count),
                    label: t(`settings.checksPerDay.${count}`),
                  }))}
                  value={String(wordChecks)}
                  onSelect={(count) => {
                    onWordChecksChange(Number(count) as WordChecks);
                    checksTrigger.current?.close();
                  }}
                />
              </PopoverContent>
            </Popover>
          }
        >
          <SettingText
            title={t('settings.wordCheck')}
            hint={t('settings.wordCheckHint')}
          />
        </ListGroup.Row>
      </ListGroup>
      <SectionLabel>{t('settings.languageSection')}</SectionLabel>
      <ListGroup>
        <ListGroup.Row
          right={
            <SegmentedTabs
              label={t('settings.appLanguage')}
              value={appLanguage}
              onValueChange={(value) =>
                onAppLanguageChange(value as AppLanguage)
              }
            >
              {switcherLanguages.map((language) => (
                <SegmentedTabs.Tab key={language} value={language}>
                  {t(`languageShort.${language}`)}
                </SegmentedTabs.Tab>
              ))}
            </SegmentedTabs>
          }
        >
          <Text variant="ui" className="text-foreground">
            {t('settings.appLanguage')}
          </Text>
        </ListGroup.Row>
      </ListGroup>
    </Screen>
  );
}

export { SettingsScreen };
export type { SettingsScreenProps, WordChecks };
