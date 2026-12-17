import { useTranslation } from '@daily-chunk/i18n';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from '../../components/ui/alert-dialog';
import { Button } from '../../components/ui/button';
import { Text } from '../../components/ui/text';

const textKeys = {
  lesson: { title: 'leaveLesson.title', body: 'leaveLesson.body' },
  section: { title: 'leaveSection.title', body: 'leaveSection.body' },
  review: { title: 'leaveReview.title', body: 'leaveReview.body' },
  words: { title: 'leaveWords.title', body: 'leaveWords.body' },
  boss: { title: 'leaveBoss.title', body: 'leaveBoss.body' },
} as const;

type LeaveDialogProps = {
  scope?: keyof typeof textKeys;
  isOpen: boolean;
  onLeave: () => void;
  onClose: () => void;
};

function LeaveDialog({
  scope = 'lesson',
  isOpen,
  onLeave,
  onClose,
}: LeaveDialogProps) {
  const { t } = useTranslation();

  return (
    <AlertDialog
      open={isOpen}
      onOpenChange={(isOpening) => {
        if (!isOpening) {
          onClose();
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogTitle>{t(textKeys[scope].title)}</AlertDialogTitle>
        <AlertDialogDescription>
          {t(textKeys[scope].body)}
        </AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogAction asChild>
            <Button variant="destructive" onPress={onLeave}>
              <Text>{t('leaveLesson.leave')}</Text>
            </Button>
          </AlertDialogAction>
          <AlertDialogCancel asChild>
            <Button variant="secondary">
              <Text>{t('leaveLesson.stay')}</Text>
            </Button>
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export { LeaveDialog };
export type { LeaveDialogProps };
