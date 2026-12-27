import { View } from 'react-native';

import { Text } from '../ui/text';

type SettingTextProps = {
  title: string;
  hint: string;
};

function SettingText({ title, hint }: SettingTextProps) {
  return (
    <View>
      <Text variant="ui" className="text-foreground">
        {title}
      </Text>
      <Text variant="caption">{hint}</Text>
    </View>
  );
}

export { SettingText };
export type { SettingTextProps };
