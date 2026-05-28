export type UserRole = 'client' | 'master';

export interface User {
  id: string;
  telegramId?: number;
  firstName: string;
  lastName?: string;
  username?: string;
  role: UserRole;
  notificationsEnabled: boolean;
  masterId?: string;
}
