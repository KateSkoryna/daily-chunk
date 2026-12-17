import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, fn, userEvent, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { appLanguageOf, textFor } from '../../lib/story-text';
import { bahnhof } from '../../mocks/words';
import { BossBuildTask } from './BossBuildTask';
import { BossPickTask } from './BossPickTask';
import { BossScreen } from './BossScreen';
import { bossScreenMeta } from './BossScreen.meta';
import { BossTypeTask } from './BossTypeTask';

const meta = {
  title: 'Screens/Boss',
  component: BossScreen,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: metaToMarkdown(bossScreenMeta) } },
    controls: { disable: true },
  },
  args: {
    partNumber: 1,
    partDone: 3,
    partTotal: 10,
    livesTotal: 3,
    livesLeft: 3,
    xp: 30,
    result: undefined,
    isLastItem: false,
    canCheck: false,
    onCheck: fn(),
    onNext: fn(),
    onQuit: fn(),
    children: null,
  },
  render: (args, { globals }) => (
    <View className="min-h-screen">
      <BossScreen {...args}>
        <BossTypeTask
          translation={bahnhof.translations[appLanguageOf(globals)] ?? ''}
          typed=""
          onTypedChange={fn()}
          onSubmit={fn()}
        />
      </BossScreen>
    </View>
  ),
} satisfies Meta<typeof BossScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const TypeIt: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(
      await canvas.findByRole('heading', { name: t('boss.title') }),
    ).toBeTruthy();
    expect(canvas.getByText(t('boss.typePrompt'))).toBeTruthy();
    expect(
      canvas.getByRole('img', { name: t('boss.lives', { left: 3, total: 3 }) }),
    ).toBeTruthy();
    expect(
      canvas.getByText(
        t('boss.partLabel', {
          letter: 'A',
          name: t('boss.parts.type'),
          done: 3,
          total: 10,
        }),
      ),
    ).toBeTruthy();
    expect(canvas.getByText(t('boss.xp', { count: 30 }))).toBeTruthy();
    expect(
      canvas
        .getByRole('button', { name: t('boss.check') })
        .getAttribute('aria-disabled'),
    ).toBe('true');

    await userEvent.click(
      canvas.getByRole('button', { name: t('lesson.quit') }),
    );
    expect(args.onQuit).toHaveBeenCalledTimes(1);
  },
};

export const PickOne: Story = {
  args: { partNumber: 2, partDone: 0, onCheck: undefined },
  render: (args, { globals }) => {
    const appLanguage = appLanguageOf(globals);
    return (
      <View className="min-h-screen">
        <BossScreen {...args}>
          <BossPickTask
            word="der Bahnhof"
            options={[
              bahnhof.translations[appLanguage] ?? '',
              appLanguage === 'ru' ? 'яблоко' : 'apple',
              appLanguage === 'ru' ? 'сыр' : 'cheese',
            ]}
            value={null}
            onSelect={fn()}
          />
        </BossScreen>
      </View>
    );
  },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findByText(t('boss.pickPrompt'))).toBeTruthy();
    expect(canvas.getByText('der Bahnhof')).toBeTruthy();
    expect(canvas.getAllByRole('radio')).toHaveLength(3);
    expect(canvas.queryByRole('button', { name: t('boss.check') })).toBeNull();
  },
};

export const Build: Story = {
  args: { partNumber: 3, partDone: 2, partTotal: 5, canCheck: true },
  render: (args, { globals }) => (
    <View className="min-h-screen">
      <BossScreen {...args}>
        <BossBuildTask
          translation={
            bahnhof.sentenceTranslations[appLanguageOf(globals)] ?? ''
          }
          placed={[{ id: '0', text: 'Ich' }]}
          pool={[
            { id: '1', text: 'warte' },
            { id: '2', text: 'am' },
            { id: '3', text: 'im' },
            { id: '4', text: 'Bahnhof.' },
          ]}
          isLocked={false}
          onAdd={fn()}
          onRemove={fn()}
        />
      </BossScreen>
    </View>
  ),
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findByText(t('boss.buildPrompt'))).toBeTruthy();
    expect(
      canvas.getByText(
        t('boss.partLabel', {
          letter: 'C',
          name: t('boss.parts.build'),
          done: 2,
          total: 5,
        }),
      ),
    ).toBeTruthy();

    await userEvent.click(
      canvas.getByRole('button', { name: t('boss.check') }),
    );
    expect(args.onCheck).toHaveBeenCalledTimes(1);
  },
};

export const WrongAnswer: Story = {
  args: {
    livesLeft: 2,
    result: { wasCorrect: false, rightAnswer: 'der Bahnhof' },
  },
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(
      await canvas.findByText(t('boss.wrong', { answer: 'der Bahnhof' })),
    ).toBeTruthy();
    expect(
      canvas.getByRole('img', { name: t('boss.lives', { left: 2, total: 3 }) }),
    ).toBeTruthy();
    expect(canvas.getByRole('img', { name: t('answer.wrong') })).toBeTruthy();

    await userEvent.click(canvas.getByRole('button', { name: t('boss.next') }));
    expect(args.onNext).toHaveBeenCalledTimes(1);
  },
};

export const RightAnswerOnLastItem: Story = {
  args: {
    partNumber: 3,
    partDone: 5,
    partTotal: 5,
    isLastItem: true,
    result: { wasCorrect: true, rightAnswer: '' },
  },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findByText(t('boss.right'))).toBeTruthy();
    expect(
      canvas.getByRole('button', { name: t('boss.seeResult') }),
    ).toBeTruthy();
    expect(canvas.queryByRole('button', { name: t('boss.next') })).toBeNull();
  },
};
