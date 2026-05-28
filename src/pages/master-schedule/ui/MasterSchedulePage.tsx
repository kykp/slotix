import { useEffect, useState } from 'react';

import {
  DEFAULT_SCHEDULE,
  WEEKDAYS,
  WEEKDAY_LABELS_FULL,
  type Weekday,
  type WeeklySchedule,
} from '@entities/master';
import { useCurrentMaster } from '@features/switch-to-master';
import { useUpdateMasterProfile } from '@features/update-master-profile';
import { useTelegram, useTelegramMainButton } from '@shared/hooks';
import { Button, Card, Switch } from '@shared/ui';

import styles from './MasterSchedulePage.module.css';

export const MasterSchedulePage = () => {
  const { isInTelegram } = useTelegram();
  const { master } = useCurrentMaster();
  const { update } = useUpdateMasterProfile();
  const [schedule, setSchedule] = useState<WeeklySchedule>(
    master?.workingHours ?? DEFAULT_SCHEDULE,
  );
  const [savedAt, setSavedAt] = useState<number | null>(null);

  useEffect(() => {
    if (master?.workingHours) {
      setSchedule(master.workingHours);
    }
  }, [master?.workingHours]);

  const hasChanges =
    JSON.stringify(schedule) !== JSON.stringify(master?.workingHours ?? DEFAULT_SCHEDULE);

  const handleSave = () => {
    if (!master) {
      return;
    }
    update(master.id, { workingHours: schedule });
    setSavedAt(Date.now());
  };

  useTelegramMainButton({
    text: 'Сохранить расписание',
    onClick: handleSave,
    enabled: hasChanges,
    visible: Boolean(master),
  });

  if (!master) {
    return (
      <div className={styles.page}>
        <p className={styles.fallback}>Профиль мастера не найден.</p>
      </div>
    );
  }

  const handleToggle = (day: Weekday) => {
    setSchedule((prev) => ({
      ...prev,
      [day]: { ...prev[day], enabled: !prev[day].enabled },
    }));
  };

  const handleTime = (day: Weekday, field: 'start' | 'end', value: string) => {
    setSchedule((prev) => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }));
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Расписание</h1>
        <p className={styles.subtitle}>Когда вы принимаете клиентов</p>
      </header>

      <Card className={styles.card}>
        {WEEKDAYS.map((day) => {
          const value = schedule[day];
          return (
            <div key={day} className={styles.row}>
              <div className={styles.dayLabel}>
                <span className={styles.dayName}>{WEEKDAY_LABELS_FULL[day]}</span>
                <span className={styles.dayHint}>
                  {value.enabled ? `${value.start}–${value.end}` : 'Выходной'}
                </span>
              </div>
              <div className={styles.dayControls}>
                {value.enabled ? (
                  <div className={styles.timeRow}>
                    <input
                      type="time"
                      value={value.start}
                      onChange={(e) => handleTime(day, 'start', e.target.value)}
                      className={styles.timeInput}
                    />
                    <span className={styles.timeDash}>–</span>
                    <input
                      type="time"
                      value={value.end}
                      onChange={(e) => handleTime(day, 'end', e.target.value)}
                      className={styles.timeInput}
                    />
                  </div>
                ) : null}
                <Switch checked={value.enabled} onChange={() => handleToggle(day)} />
              </div>
            </div>
          );
        })}
      </Card>

      {isInTelegram ? null : (
        <Button size="lg" fullWidth disabled={!hasChanges} onClick={handleSave}>
          Сохранить расписание
        </Button>
      )}

      {savedAt ? <p className={styles.savedNote}>Изменения сохранены.</p> : null}
    </div>
  );
};
