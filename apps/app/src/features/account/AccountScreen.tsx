import {
  levels,
  rankFor,
  sexes,
  type Level,
  type Sex,
} from '@daily-chunk/core';
import { useTranslation } from '@daily-chunk/i18n';

import { AccountCard } from '../../components/AccountCard/AccountCard';
import { GlitchTitle } from '../../components/GlitchTitle/GlitchTitle';
import { ListGroup } from '../../components/ListGroup/ListGroup';
import { OptionList } from '../../components/OptionList/OptionList';
import { Screen } from '../../components/Screen/Screen';
import { SectionLabel } from '../../components/SectionLabel/SectionLabel';
import { SettingDropdown } from '../../components/SettingDropdown/SettingDropdown';
import { SettingText } from '../../components/SettingText/SettingText';
import { TextField } from '../../components/TextField/TextField';
import { rankNameKeys } from '../score/score-keys';

type AccountScreenProps = {
  memberSince: string;
  lessonCount: number;
  name: string;
  onNameChange: (name: string) => void;
  email: string | null;
  sex: Sex;
  onSexChange: (sex: Sex) => void;
  level: Level;
  onLevelChange: (level: Level) => void;
};

function AccountScreen({
  memberSince,
  lessonCount,
  name,
  onNameChange,
  email,
  sex,
  onSexChange,
  level,
  onLevelChange,
}: AccountScreenProps) {
  const { t, i18n } = useTranslation();

  const sinceLabel = new Date(memberSince).toLocaleDateString(i18n.language, {
    month: 'short',
    year: 'numeric',
  });
  const displayName = name.trim();
  const initial = [...displayName][0]?.toUpperCase() ?? '';
  const rankName = t(rankNameKeys[rankFor(lessonCount).rank - 1]!);
  return (
    <Screen className="gap-4">
      <GlitchTitle variant="display-l">{t('account.title')}</GlitchTitle>
      <AccountCard
        initial={displayName === '' ? t('account.noInitial') : initial}
        name={displayName === '' ? t('account.noName') : displayName}
        detail={email ?? t('account.noEmail')}
        status={t('account.status', { rank: rankName, since: sinceLabel })}
      />
      <SectionLabel>{t('account.profileSection')}</SectionLabel>
      <ListGroup>
        <ListGroup.Row
          right={
            <TextField
              className="w-40"
              value={name}
              onChangeText={onNameChange}
              placeholder={t('account.namePlaceholder')}
              accessibilityLabel={t('account.nameTitle')}
              maxLength={40}
              autoComplete="name"
            />
          }
        >
          <SettingText
            title={t('account.nameTitle')}
            hint={t('account.nameHint')}
          />
        </ListGroup.Row>
        <ListGroup.Row
          right={
            <SettingDropdown
              value={t(`account.sex.${sex}`)}
              accessibilityLabel={t('account.sexLabel', {
                value: t(`account.sex.${sex}`),
              })}
              menuLabel={t('account.sexTitle')}
            >
              {(closeMenu) => (
                <OptionList
                  accessibilityLabel={t('account.sexTitle')}
                  options={sexes.map((option) => ({
                    value: option,
                    label: t(`account.sex.${option}`),
                  }))}
                  value={sex}
                  onSelect={(picked) => {
                    onSexChange(picked);
                    closeMenu();
                  }}
                />
              )}
            </SettingDropdown>
          }
        >
          <SettingText
            title={t('account.sexTitle')}
            hint={t('account.sexHint')}
          />
        </ListGroup.Row>
      </ListGroup>
      <SectionLabel>{t('account.learningSection')}</SectionLabel>
      <ListGroup>
        <ListGroup.Row
          right={
            <SettingDropdown
              value={level}
              accessibilityLabel={t('account.levelLabel', { value: level })}
              menuLabel={t('account.levelTitle')}
            >
              {(closeMenu) => (
                <OptionList
                  accessibilityLabel={t('account.levelTitle')}
                  options={levels.map((option) => ({
                    value: option,
                    label: option,
                  }))}
                  value={level}
                  onSelect={(picked) => {
                    onLevelChange(picked);
                    closeMenu();
                  }}
                />
              )}
            </SettingDropdown>
          }
        >
          <SettingText
            title={t('account.levelTitle')}
            hint={t('account.levelHint')}
          />
        </ListGroup.Row>
      </ListGroup>
    </Screen>
  );
}

export { AccountScreen };
export type { AccountScreenProps };
