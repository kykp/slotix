import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

import { MOCK_MASTERS } from './mock';
import type { Master } from './types';

interface MasterState {
  masters: Master[];
  favoriteIds: string[];
  isLoading: boolean;
  error: string | null;
  actions: {
    fetchMasters: (query?: string) => Promise<void>;
    toggleFavorite: (masterId: string) => void;
    updateMaster: (masterId: string, patch: Partial<Omit<Master, 'id'>>) => void;
    setError: (error: string | null) => void;
  };
}

export const useMasterStore = create<MasterState>()(
  devtools(
    persist(
      (set, get) => ({
        masters: MOCK_MASTERS,
        favoriteIds: ['m-1', 'm-3'],
        isLoading: false,
        error: null,
        actions: {
          fetchMasters: async (query) => {
            set({ isLoading: true, error: null });
            try {
              await new Promise((resolve) => window.setTimeout(resolve, 200));
              const filtered = query
                ? MOCK_MASTERS.filter(
                    (master) =>
                      master.name.toLowerCase().includes(query.toLowerCase()) ||
                      master.specialization.toLowerCase().includes(query.toLowerCase()),
                  )
                : MOCK_MASTERS;
              set({ masters: filtered, isLoading: false });
            } catch (err) {
              set({
                error: err instanceof Error ? err.message : 'Не удалось загрузить мастеров',
                isLoading: false,
              });
            }
          },
          toggleFavorite: (masterId) => {
            const { favoriteIds } = get();
            set({
              favoriteIds: favoriteIds.includes(masterId)
                ? favoriteIds.filter((id) => id !== masterId)
                : [...favoriteIds, masterId],
            });
          },
          updateMaster: (masterId, patch) => {
            set({
              masters: get().masters.map((master) =>
                master.id === masterId ? { ...master, ...patch } : master,
              ),
            });
          },
          setError: (error) => set({ error }),
        },
      }),
      {
        name: 'slotix-master-state',
        partialize: (state) => ({
          favoriteIds: state.favoriteIds,
          masters: state.masters,
        }),
        version: 2,
      },
    ),
    { name: 'master-store' },
  ),
);

export const selectFavoriteMasters = (state: MasterState): Master[] =>
  state.masters.filter((master) => state.favoriteIds.includes(master.id));

export const selectIsFavorite =
  (masterId: string) =>
  (state: MasterState): boolean =>
    state.favoriteIds.includes(masterId);

export const selectMasterById =
  (masterId: string | undefined) =>
  (state: MasterState): Master | undefined =>
    masterId ? state.masters.find((master) => master.id === masterId) : undefined;
