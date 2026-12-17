import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { expect, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor, WithText } from '../../lib/story-text';
import { ResultLine } from './ResultLine';
import { resultLineMeta } from './ResultLine.meta';

const meta = {
  title: 'Components/ResultLine',
  component: ResultLine,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(resultLineMeta) } },
    controls: { include: ['status'] },
  },
  argTypes: {
    status: {
      control: 'inline-radio',
      options: ['correct', 'wrong'],
      description: 'Whether the answer was right',
    },
  },
  args: { status: 'correct', iconLabel: '', children: '' },
  render: (args) => (
    <WithText>
      {(t) => (
        <ResultLine
          {...args}
          iconLabel={t(
            args.status === 'correct' ? 'answer.correct' : 'answer.wrong',
          )}
        >
          {t(args.status === 'correct' ? 'boss.right' : 'review.wrong')}
        </ResultLine>
      )}
    </WithText>
  ),
} satisfies Meta<typeof ResultLine>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findByRole('status')).toBeTruthy();
    expect(canvas.getByText(t('boss.right'))).toBeTruthy();
    expect(canvas.getByRole('img', { name: t('answer.correct') })).toBeTruthy();
  },
};

export const Wrong: Story = {
  args: { status: 'wrong' },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findByText(t('review.wrong'))).toBeTruthy();
    expect(canvas.getByRole('img', { name: t('answer.wrong') })).toBeTruthy();
  },
};
