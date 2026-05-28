import { useMemo } from 'react';
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

import { MOCK_SERVICES } from './mock';
import type { Service } from './types';

export type ServiceInput = Omit<Service, 'id'>;

interface ServiceState {
  services: Service[];
  actions: {
    addService: (input: ServiceInput) => Service;
    updateService: (id: string, patch: Partial<ServiceInput>) => void;
    deleteService: (id: string) => void;
  };
}

let serviceCounter = 0;
const nextId = (): string => {
  serviceCounter += 1;
  return `s-${Date.now().toString(36)}-${serviceCounter}`;
};

export const useServiceStore = create<ServiceState>()(
  devtools(
    persist(
      (set, get) => ({
        services: MOCK_SERVICES,
        actions: {
          addService: (input) => {
            const service: Service = { id: nextId(), ...input };
            set({ services: [...get().services, service] });
            return service;
          },
          updateService: (id, patch) => {
            set({
              services: get().services.map((service) =>
                service.id === id ? { ...service, ...patch } : service,
              ),
            });
          },
          deleteService: (id) => {
            set({ services: get().services.filter((service) => service.id !== id) });
          },
        },
      }),
      {
        name: 'slotix-services',
        partialize: (state) => ({ services: state.services }),
        version: 1,
      },
    ),
    { name: 'service-store' },
  ),
);

export const useServicesByMaster = (masterId: string): Service[] => {
  const services = useServiceStore((state) => state.services);
  return useMemo(
    () => services.filter((service) => service.masterId === masterId),
    [services, masterId],
  );
};

export const useServiceById = (id: string | undefined): Service | undefined => {
  return useServiceStore((state) =>
    id ? state.services.find((service) => service.id === id) : undefined,
  );
};
