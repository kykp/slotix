import type { ReactNode } from 'react';
import { BrowserRouter } from 'react-router-dom';

import { TelegramProvider } from './TelegramProvider';

interface AppProvidersProps {
  children: ReactNode;
}

export const AppProviders = ({ children }: AppProvidersProps) => {
  return (
    <BrowserRouter>
      <TelegramProvider>{children}</TelegramProvider>
    </BrowserRouter>
  );
};
