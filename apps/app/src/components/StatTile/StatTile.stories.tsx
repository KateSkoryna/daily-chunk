import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { View } from 'react-native';
import { expect, within } from 'storybook/test';

import { toRem } from '../../lib/browser-rem';
import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor, WithText } from '../../lib/story-text';
import { StatTile, type StatTileVariant } from './StatTile';
import { statTileMeta } from './StatTile.meta';

const variants = ['primary', 'success', 'highlight'] as const;
const allVariants = [...variants, 'plain'] as const;

const values = {
  primary: '+140',
  success: '13',
  highlight: '88%',
  plain: '86',
} as const;

const labelKeys = {
  primary: 'stats.xp',
  success: 'stats.dayStreak',
  highlight: 'stats.accuracy',
  plain: 'wordBank.total',
} as const;

const meta = {
  title: 'Components/StatTile',
  component: StatTile,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(statTileMeta) } },
    controls: { include: ['variant', 'tone'] },
  },
  args: { variant: 'primary' },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: allVariants,
      description:
        'primary is filled yellow; success and highlight are outlines; plain is a dark card.',
    },
    tone: {
      control: 'inline-radio',
      options: ['primary', 'success', 'neutral', 'highlight'],
      description: 'Colour of the number on a plain tile.',
    },
  },
  render: ({ variant = 'primary', tone }) => (
    <View className="flex-row p-gutter">
      <WithText>
        {(t) => (
          <StatTile
            variant={variant}
            tone={tone}
            value={values[variant]}
            label={t(labelKeys[variant])}
          />
        )}
      </WithText>
    </View>
  ),
} satisfies Meta<typeof StatTile>;

export default meta;

type Story = StoryObj<typeof StatTile>;

function isTransparent(colour: string) {
  return colour === 'transparent' || /,\s*0\)$/.test(colour);
}

function tileOf(valueElement: HTMLElement) {
  return valueElement.parentElement as HTMLElement;
}

function expectTile(tile: HTMLElement, variant: StatTileVariant) {
  const style = getComputedStyle(tile);

  expect(toRem(tile.getBoundingClientRect().height)).toBeGreaterThanOrEqual(6);
  if (variant === 'primary') {
    expect(toRem(style.borderTopWidth)).toBe(0);
    expect(isTransparent(style.backgroundColor)).toBe(false);
  } else {
    expect(toRem(style.borderTopWidth)).toBe(0.125);
    expect(style.borderTopColor).toBe(
      getComputedStyle(tile.firstElementChild as HTMLElement).color,
    );
  }
}

export const Default: Story = {
  play: async ({ canvasElement, args, globals }) => {
    const t = textFor(globals);
    const variant = args.variant ?? 'primary';
    const canvas = within(canvasElement);
    const value = await canvas.findByText(values[variant]);
    const label = await canvas.findByText(t(labelKeys[variant]));
    const tile = tileOf(value);

    expectTile(tile, variant);
    expect(getComputedStyle(label).color).toBe(getComputedStyle(value).color);
    expect(label.getBoundingClientRect().top).toBeGreaterThan(
      value.getBoundingClientRect().top,
    );
  },
};

export const Counters: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <View className="flex-row gap-2 p-gutter">
      <WithText>
        {(t) =>
          (
            [
              ['primary', '86', 'wordBank.total'],
              ['success', '31', 'wordBank.statusLearned'],
              ['neutral', '42', 'wordBank.statusLearning'],
              ['highlight', '13', 'wordBank.statusNew'],
            ] as const
          ).map(([tone, value, labelKey]) => (
            <StatTile
              key={tone}
              variant="plain"
              tone={tone}
              value={value}
              label={t(labelKey)}
            />
          ))
        }
      </WithText>
    </View>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const numbers = await Promise.all(
      ['86', '31', '42', '13'].map((value) => canvas.findByText(value)),
    );

    expect(
      new Set(numbers.map((number) => getComputedStyle(number).color)).size,
    ).toBe(4);
    for (const number of numbers) {
      const tile = tileOf(number);
      expect(toRem(getComputedStyle(tile).borderTopWidth)).toBe(0);
      expect(tile.scrollWidth).toBeLessThanOrEqual(tile.clientWidth);
    }
  },
};

export const Row: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <View className="flex-row gap-2 p-gutter">
      <WithText>
        {(t) =>
          variants.map((variant) => (
            <StatTile
              key={variant}
              variant={variant}
              value={values[variant]}
              label={t(labelKeys[variant])}
            />
          ))
        }
      </WithText>
    </View>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const tiles = [
      tileOf(await canvas.findByText('+140')),
      tileOf(await canvas.findByText('13')),
      tileOf(await canvas.findByText('88%')),
    ];
    const widths = tiles.map((tile) => tile.getBoundingClientRect().width);
    const colours = new Set(
      ['+140', '13', '88%'].map(
        (value) =>
          getComputedStyle(within(canvasElement).getByText(value)).color,
      ),
    );

    expect(new Set(widths.map(Math.round)).size).toBe(1);
    expect(colours.size).toBe(3);
    variants.forEach((variant, index) => expectTile(tiles[index]!, variant));
  },
};
