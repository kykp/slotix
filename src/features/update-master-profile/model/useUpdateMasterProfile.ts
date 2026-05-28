import { useMasterStore, type Master } from '@entities/master';
import { useTelegram } from '@shared/hooks';

interface UseUpdateMasterProfile {
  update: (masterId: string, patch: Partial<Omit<Master, 'id'>>) => void;
}

export const useUpdateMasterProfile = (): UseUpdateMasterProfile => {
  const updateMaster = useMasterStore((state) => state.actions.updateMaster);
  const { hapticNotification } = useTelegram();

  return {
    update: (masterId, patch) => {
      updateMaster(masterId, patch);
      hapticNotification('success');
    },
  };
};
