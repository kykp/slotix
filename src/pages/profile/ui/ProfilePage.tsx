import { Bell, ScissorsLineDashed } from 'lucide-react';

import { useUserStore } from '@entities/user';
import { useSwitchToMaster } from '@features/switch-to-master';
import { env } from '@shared/config';
import { useTelegram } from '@shared/hooks';
import { Avatar, Badge, Card, SectionHeader, Switch } from '@shared/ui';

import styles from './ProfilePage.module.css';

export const ProfilePage = () => {
  const { hapticSelection } = useTelegram();
  const { switchToMaster, switchToClient, isMaster } = useSwitchToMaster();

  const user = useUserStore((state) => state.user);
  const toggleNotifications = useUserStore((state) => state.actions.toggleNotifications);

  if (!user) {
    return (
      <div className={styles.page}>
        <p className={styles.fallback}>Не удалось загрузить профиль.</p>
      </div>
    );
  }

  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ');

  const handleNotifications = () => {
    hapticSelection();
    toggleNotifications();
  };

  const handleRoleToggle = () => {
    if (isMaster) {
      switchToClient();
    } else {
      switchToMaster();
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <Avatar name={fullName} size={88} />
        <h1 className={styles.name}>{fullName}</h1>
        {user.username ? <span className={styles.username}>@{user.username}</span> : null}
        <Badge tone={user.role === 'master' ? 'accent' : 'neutral'} className={styles.roleBadge}>
          {user.role === 'master' ? 'Мастер' : 'Клиент'}
        </Badge>
      </header>

      <section className={styles.section}>
        <SectionHeader title="Уведомления" />
        <Card className={styles.card}>
          <div className={styles.row}>
            <span className={styles.rowIcon}>
              <Bell size={18} strokeWidth={1.8} />
            </span>
            <div className={styles.rowBody}>
              <span className={styles.rowTitle}>Push-уведомления</span>
              <span className={styles.rowHint}>
                Напоминания о записях и сообщения от мастеров.
              </span>
            </div>
            <Switch checked={user.notificationsEnabled} onChange={handleNotifications} />
          </div>
        </Card>
      </section>

      <section className={styles.section}>
        <SectionHeader title="Роль в приложении" />
        <Card className={styles.card}>
          <div className={styles.row}>
            <span className={styles.rowIcon}>
              <ScissorsLineDashed size={18} strokeWidth={1.8} />
            </span>
            <div className={styles.rowBody}>
              <span className={styles.rowTitle}>Режим мастера</span>
              <span className={styles.rowHint}>
                {isMaster
                  ? 'Вы принимаете клиентов. Выключите, чтобы вернуться к роли клиента.'
                  : 'Включите, чтобы принимать клиентов: услуги, расписание, записи.'}
              </span>
            </div>
            <Switch checked={isMaster} onChange={handleRoleToggle} />
          </div>
        </Card>
      </section>

      <footer className={styles.footer}>
        Slotix · v{env.appVersion}
      </footer>
    </div>
  );
};
