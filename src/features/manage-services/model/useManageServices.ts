import { useServiceStore, type Service, type ServiceInput } from '@entities/service';
import { useTelegram } from '@shared/hooks';

interface UseManageServices {
  add: (input: ServiceInput) => Service;
  update: (id: string, patch: Partial<ServiceInput>) => void;
  remove: (id: string) => void;
}

export const useManageServices = (): UseManageServices => {
  const addService = useServiceStore((state) => state.actions.addService);
  const updateService = useServiceStore((state) => state.actions.updateService);
  const deleteService = useServiceStore((state) => state.actions.deleteService);
  const { hapticNotification, hapticImpact } = useTelegram();

  return {
    add: (input) => {
      const service = addService(input);
      hapticNotification('success');
      return service;
    },
    update: (id, patch) => {
      updateService(id, patch);
      hapticNotification('success');
    },
    remove: (id) => {
      deleteService(id);
      hapticImpact('medium');
    },
  };
};
