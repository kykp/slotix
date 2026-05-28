import { useEffect, useRef } from 'react';

import { useTelegram } from './useTelegram';

interface UseTelegramMainButtonOptions {
  text: string;
  onClick: () => void;
  enabled?: boolean;
  visible?: boolean;
}

export const useTelegramMainButton = ({
  text,
  onClick,
  enabled = true,
  visible = true,
}: UseTelegramMainButtonOptions) => {
  const { tg, isInTelegram } = useTelegram();
  const onClickRef = useRef(onClick);

  useEffect(() => {
    onClickRef.current = onClick;
  }, [onClick]);

  useEffect(() => {
    if (!tg || !isInTelegram) {
      return;
    }
    const button = tg.MainButton;
    const handler = () => onClickRef.current();
    button.setText(text);
    if (enabled) {
      button.enable();
    } else {
      button.disable();
    }
    button.onClick(handler);
    if (visible) {
      button.show();
    } else {
      button.hide();
    }

    return () => {
      button.offClick(handler);
      button.hide();
    };
  }, [tg, isInTelegram, text, enabled, visible]);
};
