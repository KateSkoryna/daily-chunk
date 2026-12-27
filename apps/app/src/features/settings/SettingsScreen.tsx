import {
  dailyGoals,
  digestSchedules,
  wordChecksPerDayOptions,
  wordsPerLessonOptions,
  type DailyGoal,
  type DigestSchedule,
  type WordChecksPerDay,
  type WordsPerLesson,
} from '@daily-chunk/core';
import { useTranslation, type AppLanguage } from '@daily-chunk/i18n';
import {
  supportedNativeLanguages,
  supportedTargetLanguages,
  type NativeLanguage,
  type TargetLanguage,
} from '@daily-chunk/languages';
import { GlitchTitle } from '../../components/GlitchTitle/GlitchTitle';
import { ListGroup } from '../../components/ListGroup/ListGroup';
import { OptionList } from '../../components/OptionList/OptionList';
import { Screen } from '../../components/Screen/Screen';
import { SectionLabel } from '../../components/SectionLabel/SectionLabel';
import { SegmentedTabs } from '../../components/SegmentedTabs/SegmentedTabs';
import { SettingDropdown } from '../../components/SettingDropdown/SettingDropdown';
import { SettingText } from '../../components/SettingText/SettingText';
import { Switch } from '../../components/ui/switch';
import { digestTimes } from './digest-times';

const wordChecksChoices: WordChecks[] = [0, ...wordChecksPerDayOptions];
const switcherLanguages = ['ru', 'en'] as const satisfies AppLanguage[];

type WordChecks = 0 | WordChecksPerDay;

type SettingsScreenProps = {
  dailyGoal: DailyGoal;
  onDailyGoalChange: (dailyGoal: DailyGoal) => void;
  notificationsEnabled: boolean;
  onNotificationsEnabledChange: (notificationsEnabled: boolean) => void;
  targetLanguage: TargetLanguage;
  onTargetLanguageChange: (targetLanguage: TargetLanguage) => void;
  nativeLanguage: NativeLanguage;
  onNativeLanguageChange: (nativeLanguage: NativeLanguage) => void;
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

function SettingsScreen({
  dailyGoal,
  onDailyGoalChange,
  notificationsEnabled,
  onNotificationsEnabledChange,
  targetLanguage,
  onTargetLanguageChange,
  nativeLanguage,
  onNativeLanguageChange,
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
            <SettingDropdown
              value={wordsSummary}
              accessibilityLabel={t('settings.wordsPerLessonLabel', {
                value: wordsSummary,
              })}
              menuLabel={t('settings.wordsPerLessonTitle')}
            >
              {(closeMenu) => (
                <OptionList
                  accessibilityLabel={t('settings.wordsPerLessonTitle')}
                  options={wordsPerLessonOptions.map((count) => ({
                    value: String(count),
                    label: t('settings.wordsPerLessonValue', { count }),
                  }))}
                  value={String(wordsPerLesson)}
                  onSelect={(picked) => {
                    onWordsPerLessonChange(Number(picked) as WordsPerLesson);
                    closeMenu();
                  }}
                />
              )}
            </SettingDropdown>
          }
        >
          <SettingText
            title={t('settings.wordsPerLessonTitle')}
            hint={t('settings.wordsPerLessonHint')}
          />
        </ListGroup.Row>
        <ListGroup.Row
          key="daily-goal"
          right={
            <SegmentedTabs
              label={t('settings.goalTitle')}
              value={String(dailyGoal)}
              onValueChange={(value) =>
                onDailyGoalChange(Number(value) as DailyGoal)
              }
            >
              {dailyGoals.map((goal) => (
                <SegmentedTabs.Tab key={goal} value={String(goal)}>
                  {String(goal)}
                </SegmentedTabs.Tab>
              ))}
            </SegmentedTabs>
          }
        >
          <SettingText
            title={t('settings.goalTitle')}
            hint={t('settings.goalHint')}
          />
        </ListGroup.Row>
      </ListGroup>
      <SectionLabel>{t('settings.notificationsSection')}</SectionLabel>
      <ListGroup>
        <ListGroup.Row
          key="notifications"
          right={
            <Switch
              checked={notificationsEnabled}
              onCheckedChange={onNotificationsEnabledChange}
              label={t('settings.notificationsTitle')}
            />
          }
        >
          <SettingText
            title={t('settings.notificationsTitle')}
            hint={t('settings.notificationsHint')}
          />
        </ListGroup.Row>
        {notificationsEnabled ? (
          <ListGroup.Row
            key="digest-days"
            right={
              <SettingDropdown
                value={scheduleSummary}
                accessibilityLabel={t('settings.digestDays', {
                  value: scheduleSummary,
                })}
                menuLabel={t('settings.digestDaysTitle')}
              >
                {(closeMenu) => (
                  <OptionList
                    accessibilityLabel={t('settings.digestDaysTitle')}
                    options={digestSchedules.map((schedule) => ({
                      value: schedule,
                      label: t(`settings.digestSchedule.${schedule}`),
                    }))}
                    value={digestSchedule}
                    onSelect={(picked) => {
                      onDigestScheduleChange(picked);
                      closeMenu();
                    }}
                  />
                )}
              </SettingDropdown>
            }
          >
            <SettingText
              title={t('settings.digestDaysTitle')}
              hint={t('settings.digestDaysHint')}
            />
          </ListGroup.Row>
        ) : null}
        {notificationsEnabled ? (
          <ListGroup.Row
            key="digest-time"
            right={
              <SettingDropdown
                value={digestTime}
                accessibilityLabel={t('settings.digestTime', {
                  time: digestTime,
                })}
                menuLabel={t('settings.digestTimeTitle')}
              >
                {(closeMenu) => (
                  <OptionList
                    accessibilityLabel={t('settings.digestTimeTitle')}
                    options={digestTimes.map((time) => ({
                      value: time,
                      label: time,
                    }))}
                    value={digestTime}
                    onSelect={(picked) => {
                      onDigestTimeChange(picked);
                      closeMenu();
                    }}
                  />
                )}
              </SettingDropdown>
            }
          >
            <SettingText
              title={t('settings.digestTimeTitle')}
              hint={t('settings.digestTimeHint')}
            />
          </ListGroup.Row>
        ) : null}
        {notificationsEnabled ? (
          <ListGroup.Row
            key="word-check"
            right={
              <SettingDropdown
                value={checksSummary}
                accessibilityLabel={t('settings.checksLabel', {
                  value: checksSummary,
                })}
                menuLabel={t('settings.checksTitle')}
              >
                {(closeMenu) => (
                  <OptionList
                    accessibilityLabel={t('settings.checksTitle')}
                    options={wordChecksChoices.map((count) => ({
                      value: String(count),
                      label: t(`settings.checksPerDay.${count}`),
                    }))}
                    value={String(wordChecks)}
                    onSelect={(picked) => {
                      onWordChecksChange(Number(picked) as WordChecks);
                      closeMenu();
                    }}
                  />
                )}
              </SettingDropdown>
            }
          >
            <SettingText
              title={t('settings.wordCheck')}
              hint={t('settings.wordCheckHint')}
            />
          </ListGroup.Row>
        ) : null}
      </ListGroup>
      <SectionLabel>{t('settings.languageSection')}</SectionLabel>
      <ListGroup>
        <ListGroup.Row
          key="target-language"
          right={
            <SettingDropdown
              value={t(`language.${targetLanguage}`)}
              accessibilityLabel={t('settings.targetLanguageLabel', {
                value: t(`language.${targetLanguage}`),
              })}
              menuLabel={t('settings.targetLanguageTitle')}
            >
              {(closeMenu) => (
                <OptionList
                  accessibilityLabel={t('settings.targetLanguageTitle')}
                  options={supportedTargetLanguages.map((language) => ({
                    value: language,
                    label: t(`language.${language}`),
                  }))}
                  value={targetLanguage}
                  onSelect={(picked) => {
                    onTargetLanguageChange(picked);
                    closeMenu();
                  }}
                />
              )}
            </SettingDropdown>
          }
        >
          <SettingText
            title={t('settings.targetLanguageTitle')}
            hint={t('settings.targetLanguageHint')}
          />
        </ListGroup.Row>
        <ListGroup.Row
          key="native-language"
          right={
            <SegmentedTabs
              label={t('settings.nativeLanguageTitle')}
              value={nativeLanguage}
              onValueChange={(value) =>
                onNativeLanguageChange(value as NativeLanguage)
              }
            >
              {supportedNativeLanguages.map((language) => (
                <SegmentedTabs.Tab key={language} value={language}>
                  {t(`languageShort.${language}`)}
                </SegmentedTabs.Tab>
              ))}
            </SegmentedTabs>
          }
        >
          <SettingText
            title={t('settings.nativeLanguageTitle')}
            hint={t('settings.nativeLanguageHint')}
          />
        </ListGroup.Row>
        <ListGroup.Row
          key="app-language"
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
          <SettingText
            title={t('settings.appLanguage')}
            hint={t('settings.appLanguageHint')}
          />
        </ListGroup.Row>
      </ListGroup>
    </Screen>
  );
}

export { SettingsScreen };
export type { SettingsScreenProps, WordChecks };
