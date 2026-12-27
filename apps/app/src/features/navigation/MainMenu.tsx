import { useTranslation } from '@daily-chunk/i18n';
import type { ReactNode } from 'react';
import { useMemo, useState } from 'react';

import { Drawer } from '../../components/Drawer/Drawer';
import { Text } from '../../components/ui/text';
import type { IconName } from '../../components/Icon/icon-shapes';
import { drawerItems } from './drawer-items';
import { MenuContext } from './menu-context';

type MenuAction = {
  key: string;
  label: string;
  icon: IconName;
  onPress: () => void;
};

type DrawerHref = (typeof drawerItems)[number]['href'];
type DrawerItemKey = (typeof drawerItems)[number]['key'];

type MenuProfile = {
  initial: string;
  name: string;
  status: string;
};

type MainMenuProps = {
  badges?: Partial<Record<DrawerItemKey, string>>;
  profile?: MenuProfile;
  versionLabel?: string;
  children: ReactNode;
  onSelect: (href: DrawerHref) => void;
  extraActions?: MenuAction[];
};

function MainMenu({
  children,
  onSelect,
  profile,
  badges = {},
  versionLabel,
  extraActions = [],
}: MainMenuProps) {
  const { t } = useTranslation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menu = useMemo(() => ({ openMenu: () => setIsMenuOpen(true) }), []);

  return (
    <MenuContext.Provider value={menu}>
      {children}
      <Drawer
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        title={t('app.name')}
        closeLabel={t('menu.close')}
        accessibilityLabel={t('menu.title')}
        header={
          profile ? (
            <Drawer.Profile
              {...profile}
              onPress={() => {
                setIsMenuOpen(false);
                onSelect('/account');
              }}
            />
          ) : null
        }
        footer={
          versionLabel ? <Text variant="caption">{versionLabel}</Text> : null
        }
      >
        {drawerItems.map((item) => (
          <Drawer.Item
            key={item.key}
            label={t(item.labelKey)}
            icon={item.icon}
            badge={badges[item.key]}
            onPress={() => {
              setIsMenuOpen(false);
              onSelect(item.href);
            }}
          />
        ))}
        {extraActions.map((action) => (
          <Drawer.Item
            key={action.key}
            label={action.label}
            icon={action.icon}
            onPress={() => {
              setIsMenuOpen(false);
              action.onPress();
            }}
          />
        ))}
      </Drawer>
    </MenuContext.Provider>
  );
}

export { MainMenu };
export type { DrawerHref, MainMenuProps, MenuAction, MenuProfile };
