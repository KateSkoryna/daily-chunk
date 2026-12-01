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
import { Notice } from '../../components/Notice/Notice';
import { Text } from '../../components/ui/text';

const textKeys = {
  lesson: { title: 'leaveLesson.title', body: 'leaveLesson.body' },
  section: { title: 'leaveSection.title', body: 'leaveSection.body' },
} as const;

type LeaveLessonDialogProps = {
  scope?: 'lesson' | 'section';
  isOpen: boolean;
  hasFailed?: boolean;
  onLeave: () => void;
  onClose: () => void;
};

function LeaveLessonDialog({
  scope = 'lesson',
  isOpen,
  hasFailed = false,
  onLeave,
  onClose,
}: LeaveLessonDialogProps) {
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
        {hasFailed ? <Notice>{t('lesson.somethingFailed')}</Notice> : null}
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

export { LeaveLessonDialog };
export type { LeaveLessonDialogProps };
