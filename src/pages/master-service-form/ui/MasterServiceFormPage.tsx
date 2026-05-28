import { Trash2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { useServiceById, type ServiceInput } from '@entities/service';
import { useManageServices } from '@features/manage-services';
import { useCurrentMaster } from '@features/switch-to-master';
import { ROUTES } from '@shared/config';
import {
  useTelegram,
  useTelegramBackButton,
  useTelegramMainButton,
} from '@shared/hooks';
import { Button, Card, Input } from '@shared/ui';

import styles from './MasterServiceFormPage.module.css';

interface FormState {
  title: string;
  description: string;
  duration: string;
  price: string;
}

const EMPTY_FORM: FormState = {
  title: '',
  description: '',
  duration: '60',
  price: '',
};

const parseNumber = (value: string): number => {
  const cleaned = value.replace(/[^\d]/g, '');
  return cleaned === '' ? 0 : Number(cleaned);
};

export const MasterServiceFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { isInTelegram } = useTelegram();
  const existing = useServiceById(id);
  const { add, update, remove } = useManageServices();
  const { masterId } = useCurrentMaster();

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const isEdit = Boolean(id);

  useEffect(() => {
    if (existing) {
      setForm({
        title: existing.title,
        description: existing.description ?? '',
        duration: String(existing.durationMinutes),
        price: String(existing.priceAmount),
      });
    }
  }, [existing]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const duration = parseNumber(form.duration);
    const price = parseNumber(form.price);
    if (!form.title.trim() || duration <= 0 || price <= 0) {
      return;
    }

    if (!masterId) {
      return;
    }

    const payload: ServiceInput = {
      masterId,
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      durationMinutes: duration,
      priceAmount: price,
      priceCurrency: 'RUB',
    };

    if (isEdit && id) {
      update(id, payload);
    } else {
      add(payload);
    }
    navigate(ROUTES.CABINET_SERVICES);
  };

  const handleDelete = () => {
    if (!id) {
      return;
    }
    remove(id);
    navigate(ROUTES.CABINET_SERVICES);
  };

  const isValid =
    form.title.trim().length > 0 && parseNumber(form.duration) > 0 && parseNumber(form.price) > 0;

  useTelegramBackButton(() => navigate(ROUTES.CABINET_SERVICES));
  useTelegramMainButton({
    text: isEdit ? 'Сохранить' : 'Добавить',
    onClick: () => handleSubmit({ preventDefault: () => undefined } as FormEvent),
    enabled: isValid,
  });

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>{isEdit ? 'Изменить услугу' : 'Новая услуга'}</h1>

      <form className={styles.form} onSubmit={handleSubmit}>
        <Card className={styles.card}>
          <label className={styles.field}>
            <span className={styles.label}>Название</span>
            <Input
              autoFocus
              placeholder="Например, маникюр с покрытием"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Описание</span>
            <Input
              placeholder="Кратко, что входит в услугу"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </label>

          <div className={styles.row}>
            <label className={styles.field}>
              <span className={styles.label}>Длительность, мин</span>
              <Input
                inputMode="numeric"
                placeholder="60"
                value={form.duration}
                onChange={(e) => setForm((f) => ({ ...f, duration: e.target.value }))}
              />
            </label>

            <label className={styles.field}>
              <span className={styles.label}>Цена, ₽</span>
              <Input
                inputMode="numeric"
                placeholder="2500"
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              />
            </label>
          </div>
        </Card>

        {isInTelegram ? null : (
          <Button type="submit" size="lg" fullWidth disabled={!isValid}>
            {isEdit ? 'Сохранить' : 'Добавить'}
          </Button>
        )}

        {isEdit ? (
          <button type="button" className={styles.deleteButton} onClick={handleDelete}>
            <Trash2 size={16} strokeWidth={1.8} />
            Удалить услугу
          </button>
        ) : null}
      </form>
    </div>
  );
};
