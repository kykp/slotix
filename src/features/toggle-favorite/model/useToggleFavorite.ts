import { useMasterStore } from '@entities/master';
import { useTelegram } from '@shared/hooks';

interface UseToggleFavorite {
  toggle: (masterId: string) => void;
}

export const useToggleFavorite = (): UseToggleFavorite => {
  const toggleFavorite = useMasterStore((state) => state.actions.toggleFavorite);
  const { hapticImpact } = useTelegram();

  const toggle = (masterId: string) => {
    hapticImpact('light');
    toggleFavorite(masterId);
  };

  return { toggle };
};
