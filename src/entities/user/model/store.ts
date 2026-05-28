import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

import type { User, UserRole } from './types';

interface UserState {
  user: User | null;
  actions: {
    setUser: (user: User | null) => void;
    setRole: (role: UserRole) => void;
    toggleNotifications: () => void;
  };
}

const DEFAULT_USER: User = {
  id: 'u-mock',
  firstName: 'Гость',
  role: 'client',
  notificationsEnabled: true,
};

export const useUserStore = create<UserState>()(
  devtools(
    persist(
      (set, get) => ({
        user: DEFAULT_USER,
        actions: {
          setUser: (user) => set({ user }),
          setRole: (role) => {
            const { user } = get();
            if (!user) {
              return;
            }
            set({ user: { ...user, role } });
          },
          toggleNotifications: () => {
            const { user } = get();
            if (!user) {
              return;
            }
            set({ user: { ...user, notificationsEnabled: !user.notificationsEnabled } });
          },
        },
      }),
      {
        name: 'slotix-user',
        partialize: (state) => ({ user: state.user }),
        version: 1,
      },
    ),
    { name: 'user-store' },
  ),
);
