import { ScissorsLineDashed } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';

import { type MasterCategory } from '@entities/master';
import { useCurrentMaster, useSwitchToMaster } from '@features/switch-to-master';
import { useUpdateMasterProfile } from '@features/update-master-profile';
import { useTelegram, useTelegramMainButton } from '@shared/hooks';
import { cn } from '@shared/lib';
import { Avatar, Button, Card, Input, SectionHeader, Switch } from '@shared/ui';

import styles from './MasterProfileEditPage.module.css';

const CATEGORIES: { id: MasterCategory; label: string }[] = [
  { id: 'nails', label: 'Ногти' },
  { id: 'hair', label: 'Волосы' },
  { id: 'massage', label: 'Массаж' },
  { id: 'brows', label: 'Брови' },
  { id: 'makeup', label: 'Макияж' },
  { id: 'other', label: 'Другое' },
];

interface FormState {
  name: string;
  specialization: string;
  category: MasterCategory;
  city: string;
  description: string;
}

export const MasterProfileEditPage = () => {
  const { isInTelegram } = useTelegram();
  const { master } = useCurrentMaster();
  const { update } = useUpdateMasterProfile();
  const { switchToClient, isMaster } = useSwitchToMaster();
  const [savedAt, setSavedAt] = useState<number | null>(null);

  const [form, setForm] = useState<FormState>({
    name: master?.name ?? '',
    specialization: master?.specialization ?? '',
    category: master?.category ?? 'other',
    city: master?.city ?? '',
    description: master?.description ?? '',
  });

  useEffect(() => {
    if (master) {
      setForm({
        name: master.name,
        specialization: master.specialization,
        category: master.category,
        city: master.city ?? '',
        description: master.description ?? '',
      });
    }
  }, [master]);

  const hasChanges = master
    ? form.name !== master.name ||
      form.specialization !== master.specialization ||
      form.category !== master.category ||
      form.city !== (master.city ?? '') ||
      form.description !== (master.description ?? '')
    : false;

  const isValid = form.name.trim().length > 0 && form.specialization.trim().length > 0;

  const handleSave = () => {
    if (!master || !isValid) {
      return;
    }
    update(master.id, {
      name: form.name.trim(),
      specialization: form.specialization.trim(),
      category: form.category,
      city: form.city.trim() || undefined,
      description: form.description.trim() || undefined,
    });
    setSavedAt(Date.now());
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    handleSave();
  };

  useTelegramMainButton({
    text: 'Сохранить',
    onClick: handleSave,
    enabled: hasChanges && isValid,
    visible: Boolean(master),
  });

  if (!master) {
    return (
      <div className={styles.page}>
        <p className={styles.fallback}>Профиль мастера не найден.</p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <Avatar name={form.name || master.name} src={master.avatarUrl} size={80} />
        <p className={styles.heroHint}>Так клиенты видят вас в поиске</p>
      </header>

      <form className={styles.form} onSubmit={handleSubmit}>
      <Card className={styles.card}>
        <label className={styles.field}>
          <span className={styles.label}>Имя</span>
          <Input
            placeholder="Как обращаются клиенты"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
        </label>

        <label className={styles.field}>
          <span className={styles.label}>Специализация</span>
          <Input
            placeholder="Например, маникюр, педикюр"
            value={form.specialization}
            onChange={(e) => setForm((f) => ({ ...f, specialization: e.target.value }))}
          />
        </label>

        <div className={styles.field}>
          <span className={styles.label}>Категория</span>
          <ul className={styles.chipRow}>
            {CATEGORIES.map((cat) => (
              <li key={cat.id}>
                <button
                  type="button"
                  className={cn(styles.chip, {
                    [styles.chipActive!]: form.category === cat.id,
                  })}
                  onClick={() => setForm((f) => ({ ...f, category: cat.id }))}
                >
                  {cat.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <label className={styles.field}>
          <span className={styles.label}>Город</span>
          <Input
            placeholder="Москва"
            value={form.city}
            onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
          />
        </label>

        <label className={styles.field}>
          <span className={styles.label}>О себе</span>
          <textarea
            className={styles.textarea}
            placeholder="Опыт, материалы, особенности работы…"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            rows={4}
          />
        </label>
      </Card>

      {isInTelegram ? null : (
        <Button type="submit" size="lg" fullWidth disabled={!hasChanges || !isValid}>
          Сохранить
        </Button>
      )}

      {savedAt ? <p className={styles.savedNote}>Изменения сохранены.</p> : null}
      </form>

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
                Выключите, чтобы вернуться к роли клиента. Профиль и услуги сохранятся.
              </span>
            </div>
            <Switch checked={isMaster} onChange={switchToClient} />
          </div>
        </Card>
      </section>
    </div>
  );
};
