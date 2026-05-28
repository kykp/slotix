import { useNavigate } from 'react-router-dom';

import { useUserStore } from '@entities/user';
import { ROUTES } from '@shared/config';
import { useTelegram } from '@shared/hooks';

interface UseSwitchToMaster {
  switchToMaster: () => void;
  switchToClient: () => void;
  isMaster: boolean;
  masterId: string | undefined;
}

const DEMO_MASTER_ID = 'm-1';

export const useSwitchToMaster = (): UseSwitchToMaster => {
  const user = useUserStore((state) => state.user);
  const setUser = useUserStore((state) => state.actions.setUser);
  const { hapticImpact } = useTelegram();
  const navigate = useNavigate();

  const switchToMaster = () => {
    if (!user) {
      return;
    }
    hapticImpact('medium');
    setUser({
      ...user,
      role: 'master',
      masterId: user.masterId ?? DEMO_MASTER_ID,
    });
    navigate(ROUTES.CABINET);
  };

  const switchToClient = () => {
    if (!user) {
      return;
    }
    hapticImpact('light');
    setUser({ ...user, role: 'client' });
    navigate(ROUTES.HOME);
  };

  return {
    switchToMaster,
    switchToClient,
    isMaster: user?.role === 'master',
    masterId: user?.masterId,
  };
};
