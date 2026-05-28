import { useCallback, useMemo } from 'react';

import type { HapticImpactStyle, HapticNotificationType, TelegramWebApp } from '../types';

interface UseTelegram {
  tg: TelegramWebApp | undefined;
  isInTelegram: boolean;
  user: TelegramWebApp['initDataUnsafe']['user'];
  themeParams: TelegramWebApp['themeParams'] | undefined;
  colorScheme: TelegramWebApp['colorScheme'] | undefined;
  isExpanded: boolean;
  viewportHeight: number;
  ready: () => void;
  expand: () => void;
  close: () => void;
  showMainButton: (text: string, onClick: () => void) => void;
  hideMainButton: () => void;
  hapticImpact: (style?: HapticImpactStyle) => void;
  hapticNotification: (type: HapticNotificationType) => void;
  hapticSelection: () => void;
}

export const useTelegram = (): UseTelegram => {
  const tg = typeof window === 'undefined' ? undefined : window.Telegram?.WebApp;
  const isInTelegram = Boolean(tg?.initData);

  const ready = useCallback(() => tg?.ready(), [tg]);
  const expand = useCallback(() => tg?.expand(), [tg]);
  const close = useCallback(() => tg?.close(), [tg]);

  const showMainButton = useCallback(
    (text: string, onClick: () => void) => {
      if (!tg) {
        return;
      }
      tg.MainButton.setText(text);
      tg.MainButton.onClick(onClick);
      tg.MainButton.show();
    },
    [tg],
  );

  const hideMainButton = useCallback(() => tg?.MainButton.hide(), [tg]);

  const hapticImpact = useCallback(
    (style: HapticImpactStyle = 'light') => tg?.HapticFeedback.impactOccurred(style),
    [tg],
  );

  const hapticNotification = useCallback(
    (type: HapticNotificationType) => tg?.HapticFeedback.notificationOccurred(type),
    [tg],
  );

  const hapticSelection = useCallback(() => tg?.HapticFeedback.selectionChanged(), [tg]);

  return useMemo(
    () => ({
      tg,
      isInTelegram,
      user: tg?.initDataUnsafe?.user,
      themeParams: tg?.themeParams,
      colorScheme: tg?.colorScheme,
      isExpanded: tg?.isExpanded ?? false,
      viewportHeight: tg?.viewportHeight ?? window.innerHeight,
      ready,
      expand,
      close,
      showMainButton,
      hideMainButton,
      hapticImpact,
      hapticNotification,
      hapticSelection,
    }),
    [
      tg,
      isInTelegram,
      ready,
      expand,
      close,
      showMainButton,
      hideMainButton,
      hapticImpact,
      hapticNotification,
      hapticSelection,
    ],
  );
};
