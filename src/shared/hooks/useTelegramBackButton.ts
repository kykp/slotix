import { useEffect, useRef } from 'react';

import { useTelegram } from './useTelegram';

export const useTelegramBackButton = (onClick: () => void, visible = true) => {
  const { tg, isInTelegram } = useTelegram();
  const onClickRef = useRef(onClick);

  useEffect(() => {
    onClickRef.current = onClick;
  }, [onClick]);

  useEffect(() => {
    if (!tg || !isInTelegram || !visible) {
      return;
    }
    const button = tg.BackButton;
    const handler = () => onClickRef.current();
    button.onClick(handler);
    button.show();

    return () => {
      button.offClick(handler);
      button.hide();
    };
  }, [tg, isInTelegram, visible]);
};
