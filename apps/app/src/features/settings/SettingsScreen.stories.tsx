import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { View } from 'react-native';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { appLanguageOf, textFor } from '../../lib/story-text';
import { SettingsScreen, type SettingsScreenProps } from './SettingsScreen';
import { settingsScreenMeta } from './SettingsScreen.meta';

function SettingsDemo({
  dailyGoal,
  onDailyGoalChange,
  notificationsEnabled,
  onNotificationsEnabledChange,
  nativeLanguage,
  onNativeLanguageChange,
  wordsPerLesson,
  onWordsPerLessonChange,
  digestTime,
  onDigestTimeChange,
  digestSchedule,
  onDigestScheduleChange,
  wordChecks,
  onWordChecksChange,
  ...props
}: SettingsScreenProps) {
  const [goal, setGoal] = useState(dailyGoal);
  const [isOn, setIsOn] = useState(notificationsEnabled);
  const [native, setNative] = useState(nativeLanguage);
  const [words, setWords] = useState(wordsPerLesson);
  const [time, setTime] = useState(digestTime);
  const [schedule, setSchedule] = useState(digestSchedule);
  const [checks, setChecks] = useState(wordChecks);

  return (
    <SettingsScreen
      {...props}
      dailyGoal={goal}
      onDailyGoalChange={(next) => {
        setGoal(next);
        onDailyGoalChange(next);
      }}
      notificationsEnabled={isOn}
      onNotificationsEnabledChange={(next) => {
        setIsOn(next);
        onNotificationsEnabledChange(next);
      }}
      nativeLanguage={native}
      onNativeLanguageChange={(next) => {
        setNative(next);
        onNativeLanguageChange(next);
      }}
      wordsPerLesson={words}
      onWordsPerLessonChange={(next) => {
        setWords(next);
        onWordsPerLessonChange(next);
      }}
      digestTime={time}
      onDigestTimeChange={(next) => {
        setTime(next);
        onDigestTimeChange(next);
      }}
      digestSchedule={schedule}
      onDigestScheduleChange={(next) => {
        setSchedule(next);
        onDigestScheduleChange(next);
      }}
      wordChecks={checks}
      onWordChecksChange={(next) => {
        setChecks(next);
        onWordChecksChange(next);
      }}
    />
  );
}

const meta = {
  title: 'Screens/Settings',
  component: SettingsScreen,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: metaToMarkdown(settingsScreenMeta) } },
    controls: { disable: true },
  },
  args: {
    dailyGoal: 5,
    onDailyGoalChange: fn(),
    notificationsEnabled: true,
    onNotificationsEnabledChange: fn(),
    targetLanguage: 'de',
    onTargetLanguageChange: fn(),
    nativeLanguage: 'ru',
    onNativeLanguageChange: fn(),
    wordsPerLesson: 6,
    onWordsPerLessonChange: fn(),
    digestTime: '08:30',
    onDigestTimeChange: fn(),
    digestSchedule: 'daily',
    onDigestScheduleChange: fn(),
    wordChecks: 3,
    onWordChecksChange: fn(),
    appLanguage: 'en',
    onAppLanguageChange: fn(),
  },
  render: (args, { globals }) => (
    <View className="min-h-screen">
      <SettingsDemo {...args} appLanguage={appLanguageOf(globals)} />
    </View>
  ),
} satisfies Meta<typeof SettingsScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, globals, args }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const appLanguage = appLanguageOf(globals);

    await canvas.findByRole('heading', { name: t('settings.title') });
    const other = appLanguage === 'en' ? 'ru' : 'en';
    const appLanguageTabs = within(
      canvas.getByRole('tablist', { name: t('settings.appLanguage') }),
    );
    const tab = (language: 'en' | 'ru') =>
      appLanguageTabs.getByRole('tab', {
        name: t(`languageShort.${language}`),
      });
    expect(tab(appLanguage).getAttribute('aria-selected')).toBe('true');
    await userEvent.click(tab(other));
    expect(args.onAppLanguageChange).toHaveBeenCalledWith(other);
  },
};

export const WordChecksOff: Story = {
  args: { wordChecks: 0 },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);

    expect(
      await within(canvasElement).findByRole('button', {
        name: t('settings.checksLabel', {
          value: t('settings.checksPerDay.0'),
        }),
      }),
    ).toBeTruthy();
  },
};

export const DigestTimePicked: Story = {
  play: async ({ canvasElement, globals, args }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);

    await userEvent.click(
      await canvas.findByRole('button', {
        name: t('settings.digestTime', { time: '08:30' }),
      }),
    );
    await userEvent.click(await page.findByRole('radio', { name: '12:00' }));

    expect(args.onDigestTimeChange).toHaveBeenCalledWith('12:00');
    await waitFor(() => expect(page.queryByRole('radio')).toBeNull());
    expect(
      canvas.getByRole('button', {
        name: t('settings.digestTime', { time: '12:00' }),
      }),
    ).toBeTruthy();
  },
};

export const DigestOnWorkingDays: Story = {
  play: async ({ canvasElement, globals, args }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);

    await userEvent.click(
      await canvas.findByRole('button', {
        name: t('settings.digestDays', {
          value: t('settings.digestSchedule.daily'),
        }),
      }),
    );
    await userEvent.click(
      await page.findByRole('radio', {
        name: t('settings.digestSchedule.weekdays'),
      }),
    );

    expect(args.onDigestScheduleChange).toHaveBeenCalledWith('weekdays');
    await waitFor(() => expect(page.queryByRole('radio')).toBeNull());
    expect(
      canvas.getByRole('button', {
        name: t('settings.digestDays', {
          value: t('settings.digestSchedule.weekdays'),
        }),
      }),
    ).toBeTruthy();
  },
};

export const WordChecksPerDayPicked: Story = {
  play: async ({ canvasElement, globals, args }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);

    await userEvent.click(
      await canvas.findByRole('button', {
        name: t('settings.checksLabel', {
          value: t('settings.checksPerDay.3'),
        }),
      }),
    );
    await userEvent.click(
      await page.findByRole('radio', { name: t('settings.checksPerDay.1') }),
    );

    expect(args.onWordChecksChange).toHaveBeenCalledWith(1);
    await waitFor(() => expect(page.queryByRole('radio')).toBeNull());
    expect(
      canvas.getByRole('button', {
        name: t('settings.checksLabel', {
          value: t('settings.checksPerDay.1'),
        }),
      }),
    ).toBeTruthy();
  },
};

export const WordChecksTurnedOff: Story = {
  play: async ({ canvasElement, globals, args }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);

    await userEvent.click(
      await canvas.findByRole('button', {
        name: t('settings.checksLabel', {
          value: t('settings.checksPerDay.3'),
        }),
      }),
    );
    await userEvent.click(
      await page.findByRole('radio', { name: t('settings.checksPerDay.0') }),
    );

    expect(args.onWordChecksChange).toHaveBeenCalledWith(0);
  },
};

export const WordsPerLessonPicked: Story = {
  play: async ({ canvasElement, globals, args }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);

    await userEvent.click(
      await canvas.findByRole('button', {
        name: t('settings.wordsPerLessonLabel', {
          value: t('settings.wordsPerLessonValue', { count: 6 }),
        }),
      }),
    );
    await userEvent.click(
      await page.findByRole('radio', {
        name: t('settings.wordsPerLessonValue', { count: 8 }),
      }),
    );

    expect(args.onWordsPerLessonChange).toHaveBeenCalledWith(8);
    await waitFor(() => expect(page.queryByRole('radio')).toBeNull());
    expect(
      canvas.getByRole('button', {
        name: t('settings.wordsPerLessonLabel', {
          value: t('settings.wordsPerLessonValue', { count: 8 }),
        }),
      }),
    ).toBeTruthy();
  },
};

export const NotificationsOff: Story = {
  args: { notificationsEnabled: false },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(
      await canvas.findByRole('switch', {
        name: t('settings.notificationsTitle'),
      }),
    ).toBeTruthy();
    expect(canvas.queryByText(t('settings.digestTimeTitle'))).toBeNull();
  },
};

export const NotificationsTurnedOn: Story = {
  args: { notificationsEnabled: false },
  play: async ({ canvasElement, globals, args }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    await userEvent.click(
      await canvas.findByRole('switch', {
        name: t('settings.notificationsTitle'),
      }),
    );

    expect(args.onNotificationsEnabledChange).toHaveBeenCalledWith(true);
    expect(await canvas.findByText(t('settings.digestTimeTitle'))).toBeTruthy();
  },
};

export const GoalAndNativeLanguageChanged: Story = {
  play: async ({ canvasElement, globals, args }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    await userEvent.click(await canvas.findByRole('tab', { name: '10' }));
    expect(args.onDailyGoalChange).toHaveBeenCalledWith(10);

    const nativeTabs = within(
      canvas.getByRole('tablist', { name: t('settings.nativeLanguageTitle') }),
    );
    await userEvent.click(
      nativeTabs.getByRole('tab', { name: t('languageShort.en') }),
    );
    expect(args.onNativeLanguageChange).toHaveBeenCalledWith('en');
  },
};

export const LanguageYouLearnShown: Story = {
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);

    expect(
      await within(canvasElement).findByRole('button', {
        name: t('settings.targetLanguageLabel', {
          value: t('language.de'),
        }),
      }),
    ).toBeTruthy();
  },
};
