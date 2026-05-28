interface Env {
  appName: string;
  appVersion: string;
  apiBaseUrl: string;
  telegramBotUsername: string;
}

export const env: Env = {
  appName: import.meta.env.VITE_APP_NAME ?? 'Slotix',
  appVersion: import.meta.env.VITE_APP_VERSION ?? '0.1.0',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000',
  telegramBotUsername: import.meta.env.VITE_TELEGRAM_BOT_USERNAME ?? '',
};
