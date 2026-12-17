import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { metaToMarkdown } from '../../lib/meta-to-markdown';
import { textFor } from '../../lib/story-text';
import { LeaveDialog, type LeaveDialogProps } from './LeaveDialog';
import { leaveDialogMeta } from './LeaveDialog.meta';

function LeaveDialogDemo({
  scope,
  isOpen,
  onLeave,
  onClose,
}: LeaveDialogProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(isOpen);

  return (
    <LeaveDialog
      scope={scope}
      isOpen={isDialogOpen}
      onLeave={onLeave}
      onClose={() => {
        setIsDialogOpen(false);
        onClose();
      }}
    />
  );
}

const meta = {
  title: 'Components/LeaveDialog',
  component: LeaveDialogDemo,
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: metaToMarkdown(leaveDialogMeta) } },
    controls: { include: ['scope', 'isOpen'] },
  },
  args: { isOpen: true, onLeave: fn(), onClose: fn() },
  argTypes: {
    scope: {
      control: 'select',
      options: ['lesson', 'section', 'review', 'words', 'boss'],
      description: 'What is being left',
    },
    isOpen: {
      control: 'boolean',
      description:
        'Whether the dialog is shown. The lesson layout owns this state.',
    },
  },
  render: (args) => <LeaveDialogDemo key={String(args.isOpen)} {...args} />,
} satisfies Meta<typeof LeaveDialogDemo>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, globals }) => {
    const t = textFor(globals);
    const page = within(document.body);
    const dialog = await page.findByRole('alertdialog');

    expect(within(dialog).getByText(t('leaveLesson.title'))).toBeTruthy();
    expect(within(dialog).getByText(t('leaveLesson.body'))).toBeTruthy();

    await userEvent.click(
      within(dialog).getByRole('button', { name: t('leaveLesson.stay') }),
    );

    expect(args.onClose).toHaveBeenCalledTimes(1);
    expect(args.onLeave).not.toHaveBeenCalled();
    await waitFor(() => expect(page.queryByRole('alertdialog')).toBe(null));
  },
};

export const Section: Story = {
  args: { scope: 'section' },
  play: async ({ globals }) => {
    const t = textFor(globals);
    const dialog = await within(document.body).findByRole('alertdialog');

    expect(within(dialog).getByText(t('leaveSection.title'))).toBeTruthy();
    expect(within(dialog).getByText(t('leaveSection.body'))).toBeTruthy();
  },
};

export const Review: Story = {
  args: { scope: 'review' },
  play: async ({ globals }) => {
    const t = textFor(globals);
    const dialog = await within(document.body).findByRole('alertdialog');

    expect(within(dialog).getByText(t('leaveReview.title'))).toBeTruthy();
    expect(within(dialog).getByText(t('leaveReview.body'))).toBeTruthy();
  },
};

export const Words: Story = {
  args: { scope: 'words' },
  play: async ({ globals }) => {
    const t = textFor(globals);
    const dialog = await within(document.body).findByRole('alertdialog');

    expect(within(dialog).getByText(t('leaveWords.title'))).toBeTruthy();
    expect(within(dialog).getByText(t('leaveWords.body'))).toBeTruthy();
  },
};

export const Boss: Story = {
  args: { scope: 'boss' },
  play: async ({ globals }) => {
    const t = textFor(globals);
    const dialog = await within(document.body).findByRole('alertdialog');

    expect(within(dialog).getByText(t('leaveBoss.title'))).toBeTruthy();
    expect(within(dialog).getByText(t('leaveBoss.body'))).toBeTruthy();
  },
};

export const LeavePressed: Story = {
  play: async ({ args, globals }) => {
    const t = textFor(globals);
    const dialog = await within(document.body).findByRole('alertdialog');

    await userEvent.click(
      within(dialog).getByRole('button', { name: t('leaveLesson.leave') }),
    );

    expect(args.onLeave).toHaveBeenCalledTimes(1);
  },
};
