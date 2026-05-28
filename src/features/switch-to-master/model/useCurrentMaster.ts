import { selectMasterById, useMasterStore, type Master } from '@entities/master';
import { useUserStore } from '@entities/user';

interface UseCurrentMaster {
  master: Master | undefined;
  masterId: string | undefined;
}

export const useCurrentMaster = (): UseCurrentMaster => {
  const masterId = useUserStore((state) => state.user?.masterId);
  const master = useMasterStore(selectMasterById(masterId));
  return { master, masterId };
};
