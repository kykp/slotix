import { useEffect, type ReactNode } from 'react';

import { useUserStore } from '@entities/user';
import { useTelegram } from '@shared/hooks';
import type { TelegramThemeParams } from '@shared/types';

interface TelegramProviderProps {
  children: ReactNode;
}

const THEME_VAR_MAP: Record<keyof TelegramThemeParams, string> = {
  bg_color: '--tg-theme-bg-color',
  text_color: '--tg-theme-text-color',
  hint_color: '--tg-theme-hint-color',
  link_color: '--tg-theme-link-color',
  button_color: '--tg-theme-button-color',
  button_text_color: '--tg-theme-button-text-color',
  secondary_bg_color: '--tg-theme-secondary-bg-color',
  header_bg_color: '--tg-theme-header-bg-color',
  bottom_bar_bg_color: '--tg-theme-bottom-bar-bg-color',
  accent_text_color: '--tg-theme-accent-text-color',
  section_bg_color: '--tg-theme-section-bg-color',
  section_header_text_color: '--tg-theme-section-header-text-color',
  section_separator_color: '--tg-theme-section-separator-color',
  subtitle_text_color: '--tg-theme-subtitle-text-color',
  destructive_text_color: '--tg-theme-destructive-text-color',
};

const applyTheme = (params: TelegramThemeParams | undefined) => {
  if (!params) {
    return;
  }
  const root = document.documentElement;
  for (const key of Object.keys(THEME_VAR_MAP) as (keyof TelegramThemeParams)[]) {
    const value = params[key];
    if (value) {
      root.style.setProperty(THEME_VAR_MAP[key], value);
    }
  }
};

export const TelegramProvider = ({ children }: TelegramProviderProps) => {
  const { tg, user: tgUser, ready, expand, themeParams } = useTelegram();
  const setUser = useUserStore((state) => state.actions.setUser);

  useEffect(() => {
    if (!tg) {
      return;
    }
    ready();
    expand();
    applyTheme(themeParams);

    const handleThemeChange = () => applyTheme(tg.themeParams);
    tg.onEvent('themeChanged', handleThemeChange);
    return () => tg.offEvent('themeChanged', handleThemeChange);
  }, [tg, ready, expand, themeParams]);

  useEffect(() => {
    if (!tgUser) {
      return;
    }
    const current = useUserStore.getState().user;
    setUser({
      id: `tg-${tgUser.id}`,
      telegramId: tgUser.id,
      firstName: tgUser.first_name,
      lastName: tgUser.last_name,
      username: tgUser.username,
      role: current?.role ?? 'client',
      notificationsEnabled: current?.notificationsEnabled ?? true,
      masterId: current?.masterId,
    });
  }, [tgUser, setUser]);

  return <>{children}</>;
};
