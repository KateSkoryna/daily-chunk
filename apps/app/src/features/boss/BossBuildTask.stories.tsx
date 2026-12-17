import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { appLanguageOf, textFor } from '../../lib/story-text';
import { bahnhof } from '../../mocks/words';
import { BossBuildTask, type BossBuildTaskProps } from './BossBuildTask';
import { bossBuildTaskMeta } from './BossBuildTask.meta';

const tiles = [
  { id: '0', text: 'Ich' },
  { id: '1', text: 'warte' },
  { id: '2', text: 'am' },
  { id: '3', text: 'im' },
  { id: '4', text: 'Bahnhof.' },
];

function BuildDemo({
  placed,
  pool,
  onAdd,
  onRemove,
  ...props
}: BossBuildTaskProps) {
  const [placedIds, setPlacedIds] = useState(placed.map((tile) => tile.id));
  const placedTiles = placedIds.flatMap(
    (id) => tiles.find((tile) => tile.id === id) ?? [],
  );
  const poolTiles = pool.length
    ? tiles.filter((tile) => !placedIds.includes(tile.id))
    : [];
  return (
    <BossBuildTask
      {...props}
      placed={placedTiles}
      pool={poolTiles}
      onAdd={(id) => {
        setPlacedIds([...placedIds, id]);
        onAdd(id);
      }}
      onRemove={(id) => {
        setPlacedIds(placedIds.filter((placedId) => placedId !== id));
        onRemove(id);
      }}
    />
  );
}

const meta = {
  title: 'Screens/Boss build',
  component: BossBuildTask,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(bossBuildTaskMeta) } },
    controls: { include: ['isLocked'] },
  },
  args: {
    translation: '',
    placed: [],
    pool: tiles,
    isLocked: false,
    onAdd: fn(),
    onRemove: fn(),
  },
  argTypes: {
    isLocked: {
      control: 'boolean',
      description: 'True after the answer: no tile can be moved',
    },
  },
  render: (args, { globals }) => (
    <BuildDemo
      {...args}
      translation={bahnhof.sentenceTranslations[appLanguageOf(globals)] ?? ''}
    />
  ),
} satisfies Meta<typeof BossBuildTask>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findByText(t('boss.buildPrompt'))).toBeTruthy();
    expect(canvas.getByText(t('boss.buildHint'))).toBeTruthy();

    await userEvent.click(canvas.getByRole('button', { name: 'Ich' }));
    expect(args.onAdd).toHaveBeenCalledWith('0');
    await userEvent.click(canvas.getByRole('button', { name: 'Ich' }));
    expect(args.onRemove).toHaveBeenCalledWith('0');
  },
};

export const PartlyBuilt: Story = {
  args: { placed: [tiles[0] as (typeof tiles)[number]] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    expect(await canvas.findByRole('button', { name: 'Ich' })).toBeTruthy();
    expect(canvas.getAllByRole('button')).toHaveLength(5);
  },
};

export const Locked: Story = {
  args: { isLocked: true },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    await userEvent.click(await canvas.findByRole('button', { name: 'warte' }));
    expect(args.onAdd).not.toHaveBeenCalled();
  },
};
