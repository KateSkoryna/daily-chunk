import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { appLanguageOf, textFor } from '../../lib/story-text';
import { bahnhof } from '../../mocks/words';
import {
  ReviewWordOrderTask,
  type ReviewWordOrderTaskProps,
} from './ReviewWordOrderTask';
import { reviewWordOrderTaskMeta } from './ReviewWordOrderTask.meta';

const tiles = [
  { id: '0', text: 'Ich' },
  { id: '1', text: 'warte' },
  { id: '2', text: 'am' },
  { id: '3', text: 'Bahnhof.' },
];

function WordOrderDemo({
  placed,
  pool,
  onTilePress,
  ...props
}: ReviewWordOrderTaskProps) {
  const [placedTiles, setPlacedTiles] = useState(placed);
  const poolTiles = pool.filter(
    (tile) => !placedTiles.some((placedTile) => placedTile.id === tile.id),
  );

  return (
    <ReviewWordOrderTask
      {...props}
      placed={placedTiles}
      pool={poolTiles}
      onTilePress={(id) => {
        const tile = poolTiles.find((candidate) => candidate.id === id);
        if (tile) setPlacedTiles([...placedTiles, tile]);
        onTilePress(id);
      }}
    />
  );
}

const meta = {
  title: 'Screens/Review word order',
  component: ReviewWordOrderTask,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: { component: metaToMarkdown(reviewWordOrderTaskMeta) },
    },
    controls: { disable: true },
  },
  args: {
    translation: '',
    placed: [],
    pool: [tiles[2], tiles[0], tiles[3], tiles[1]].filter(
      (tile) => tile !== undefined,
    ),
    wrongTileId: undefined,
    onTilePress: fn(),
  },
  render: (args, { globals }) => (
    <WordOrderDemo
      {...args}
      translation={bahnhof.sentenceTranslations[appLanguageOf(globals)]}
    />
  ),
} satisfies Meta<typeof ReviewWordOrderTask>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const canvas = within(canvasElement);
    const language = appLanguageOf(globals);

    expect(
      await canvas.findByText(bahnhof.sentenceTranslations[language]),
    ).toBeTruthy();

    await userEvent.click(canvas.getByRole('button', { name: 'Ich' }));

    expect(args.onTilePress).toHaveBeenCalledWith('0');
    expect(canvas.getAllByText('Ich').length).toBeGreaterThan(0);
  },
};

export const WrongTile: Story = {
  args: { wrongTileId: '2' },
  play: async ({ canvasElement, globals }) => {
    const t = textFor(globals);
    const canvas = within(canvasElement);

    expect(await canvas.findByText(t('answer.notThis'))).toBeTruthy();
    expect(
      canvas.getByRole('button', {
        name: t('answer.wrongTile', { word: 'am' }),
      }),
    ).toBeTruthy();
  },
};
