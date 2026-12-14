import {
  useNavigation,
  usePreventRemove,
  type NavigationAction,
} from 'expo-router';
import { useEffect, useState } from 'react';

export function useAskBeforeLeaving(shouldAsk: boolean) {
  const navigation = useNavigation();
  const [askedAction, setAskedAction] = useState<NavigationAction | null>(null);
  const [leavingAction, setLeavingAction] = useState<NavigationAction | null>(
    null,
  );

  usePreventRemove(shouldAsk && leavingAction === null, ({ data }) =>
    setAskedAction(data.action),
  );

  useEffect(() => {
    if (leavingAction) navigation.dispatch(leavingAction);
  }, [leavingAction, navigation]);

  return {
    isAsking: askedAction !== null,
    leave: () => setLeavingAction(askedAction),
    stay: () => setAskedAction(null),
  };
}
