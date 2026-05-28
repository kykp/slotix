import { CalendarDays, Clock, Pencil } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';

import {
  generateDays,
  generateSlots,
  selectBookedIntervals,
  useBookingStore,
  type TimeSlot,
} from '@entities/booking';
import {
  DEFAULT_SCHEDULE,
  MasterMeta,
  WEEKDAYS,
  selectMasterById,
  useMasterStore,
} from '@entities/master';
import { useServicesByMaster, type Service } from '@entities/service';
import { useCreateBooking } from '@features/create-booking';
import { ROUTES } from '@shared/config';
import {
  useTelegram,
  useTelegramBackButton,
  useTelegramMainButton,
} from '@shared/hooks';
import {
  cn,
  formatDuration,
  formatPrice,
  formatShortDate,
  formatTimeRange,
  formatWeekday,
} from '@shared/lib';
import { Avatar, Button, Card, SectionHeader } from '@shared/ui';
import { BookingCalendar } from '@widgets/booking-calendar';
import { ServiceList } from '@widgets/service-list';
import { TimeSlotGrid } from '@widgets/time-slot-grid';

import styles from './BookingPage.module.css';

type Step = 'select' | 'confirm';

const isoDay = (date: Date): string => date.toISOString().slice(0, 10);

const weekdayOf = (date: Date) => WEEKDAYS[(date.getDay() + 6) % 7]!;

export const BookingPage = () => {
  const navigate = useNavigate();
  const { masterId } = useParams<{ masterId: string }>();
  const [searchParams] = useSearchParams();
  const preselectedServiceId = searchParams.get('serviceId');

  const { isInTelegram } = useTelegram();
  const master = useMasterStore(selectMasterById(masterId));
  const bookedIntervals = useBookingStore(selectBookedIntervals(masterId ?? ''));
  const { create } = useCreateBooking();

  const services = useServicesByMaster(masterId ?? '');

  const days = useMemo(() => generateDays(14), []);

  const [step, setStep] = useState<Step>('select');
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(
    preselectedServiceId,
  );
  const [selectedDayIso, setSelectedDayIso] = useState<string>(isoDay(days[0]!));
  const [selectedSlotIso, setSelectedSlotIso] = useState<string | null>(null);

  const selectedService = services.find((service) => service.id === selectedServiceId) ?? null;
  const selectedDay = days.find((day) => isoDay(day) === selectedDayIso) ?? days[0]!;

  const workingHours = master?.workingHours ?? DEFAULT_SCHEDULE;

  const slots = useMemo(
    () =>
      master
        ? generateSlots(master.id, selectedDay, {
            bookedIntervals,
            durationMinutes: selectedService?.durationMinutes,
            workingHours: workingHours[weekdayOf(selectedDay)],
          })
        : [],
    [master, selectedDay, bookedIntervals, selectedService?.durationMinutes, workingHours],
  );

  const selectedSlot = useMemo(
    () => (selectedSlotIso ? (slots.find((slot) => slot.iso === selectedSlotIso) ?? null) : null),
    [slots, selectedSlotIso],
  );

  useEffect(() => {
    if (selectedSlotIso && (!selectedSlot || !selectedSlot.available)) {
      setSelectedSlotIso(null);
    }
  }, [selectedSlot, selectedSlotIso]);

  const canContinue = Boolean(selectedService && selectedSlot && selectedSlot.available);

  const handleContinue = () => {
    if (!canContinue) {
      return;
    }
    setStep('confirm');
  };

  const handleConfirm = () => {
    if (!master || !selectedService || !selectedSlot || !selectedSlot.available) {
      return;
    }
    create({
      master,
      service: selectedService,
      startsAt: selectedSlot.iso,
    });
  };

  const handleBack = () => {
    if (step === 'confirm') {
      setStep('select');
      return;
    }
    navigate(-1);
  };

  useTelegramBackButton(handleBack);
  useTelegramMainButton({
    text: step === 'select' ? 'Продолжить' : 'Подтвердить запись',
    onClick: step === 'select' ? handleContinue : handleConfirm,
    enabled: step === 'select' ? canContinue : true,
    visible: Boolean(master),
  });

  if (!masterId) {
    return <Navigate to={ROUTES.HOME} replace />;
  }

  if (!master) {
    return (
      <div className={styles.page}>
        <div className={styles.notFound}>
          <h2 className={styles.notFoundTitle}>Мастер не найден</h2>
          <Button onClick={() => navigate(ROUTES.HOME)}>На главную</Button>
        </div>
      </div>
    );
  }

  const handleSelectService = (service: Service) => {
    setSelectedServiceId(service.id);
    setSelectedSlotIso(null);
  };

  const handleSelectDate = (day: Date) => {
    setSelectedDayIso(isoDay(day));
    setSelectedSlotIso(null);
  };

  const handleSelectSlot = (slot: TimeSlot) => {
    setSelectedSlotIso(slot.iso);
  };

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>
        {step === 'select' ? 'Запись' : 'Подтверждение'}
      </h1>

      <Card className={styles.masterCard}>
        <Avatar name={master.name} src={master.avatarUrl} size={44} />
        <div className={styles.masterBody}>
          <span className={styles.masterName}>{master.name}</span>
          <span className={styles.masterSpec}>{master.specialization}</span>
        </div>
        <MasterMeta rating={master.rating} reviewsCount={master.reviewsCount} />
      </Card>

      {step === 'select' ? (
        <>
          <section className={styles.section}>
            <SectionHeader title="Услуга" />
            {selectedService ? (
              <Card className={styles.selectedRow}>
                <div className={styles.selectedBody}>
                  <span className={styles.selectedTitle}>{selectedService.title}</span>
                  <span className={styles.selectedMeta}>
                    <Clock size={12} strokeWidth={1.8} />
                    {formatDuration(selectedService.durationMinutes)} ·{' '}
                    {formatPrice(selectedService.priceAmount, {
                      currency: selectedService.priceCurrency,
                    })}
                  </span>
                </div>
                <button
                  type="button"
                  className={styles.changeButton}
                  onClick={() => setSelectedServiceId(null)}
                >
                  <Pencil size={14} strokeWidth={1.8} />
                  Изменить
                </button>
              </Card>
            ) : (
              <ServiceList services={services} onSelect={handleSelectService} />
            )}
          </section>

          {selectedService ? (
            <>
              <section className={styles.section}>
                <SectionHeader title="Дата" />
                <BookingCalendar
                  days={days}
                  selectedIso={selectedDayIso}
                  onSelect={handleSelectDate}
                />
              </section>

              <section className={styles.section}>
                <SectionHeader title="Время" />
                <TimeSlotGrid
                  slots={slots}
                  selectedIso={selectedSlotIso}
                  durationMinutes={selectedService?.durationMinutes}
                  onSelect={handleSelectSlot}
                />
              </section>
            </>
          ) : null}

          {isInTelegram ? null : (
            <div className={styles.bottomBar}>
              <div className={styles.bottomMeta}>
                {selectedSlotIso && selectedService ? (
                  <>
                    <span className={styles.bottomLabel}>
                      {formatShortDate(selectedSlotIso)} ·{' '}
                      {formatTimeRange(selectedSlotIso, selectedService.durationMinutes)}
                    </span>
                    <span className={styles.bottomPrice}>
                      {formatPrice(selectedService.priceAmount, {
                        currency: selectedService.priceCurrency,
                      })}
                    </span>
                  </>
                ) : (
                  <span className={cn(styles.bottomLabel, styles.bottomHint)}>
                    Выберите дату и время
                  </span>
                )}
              </div>
              <Button size="lg" fullWidth disabled={!canContinue} onClick={handleContinue}>
                Продолжить
              </Button>
            </div>
          )}
        </>
      ) : (
        <>
          <section className={styles.section}>
            <SectionHeader title="Детали записи" />
            <Card className={styles.summary}>
              <div className={styles.summaryRow}>
                <span className={styles.summaryLabel}>Услуга</span>
                <span className={styles.summaryValue}>{selectedService?.title}</span>
              </div>
              <div className={styles.summaryRow}>
                <span className={styles.summaryLabel}>Длительность</span>
                <span className={styles.summaryValue}>
                  {selectedService
                    ? formatDuration(selectedService.durationMinutes)
                    : null}
                </span>
              </div>
              <div className={styles.summaryRow}>
                <span className={styles.summaryLabel}>Дата</span>
                <span className={styles.summaryValue}>
                  <CalendarDays size={14} strokeWidth={1.8} />
                  {selectedSlotIso
                    ? `${formatWeekday(selectedSlotIso)}, ${formatShortDate(selectedSlotIso)}`
                    : null}
                </span>
              </div>
              <div className={styles.summaryRow}>
                <span className={styles.summaryLabel}>Время</span>
                <span className={styles.summaryValue}>
                  <Clock size={14} strokeWidth={1.8} />
                  {selectedSlotIso && selectedService
                    ? formatTimeRange(selectedSlotIso, selectedService.durationMinutes)
                    : null}
                </span>
              </div>
              <div className={cn(styles.summaryRow, styles.summaryTotal)}>
                <span className={styles.summaryLabel}>Итого</span>
                <span className={styles.summaryTotalValue}>
                  {selectedService
                    ? formatPrice(selectedService.priceAmount, {
                        currency: selectedService.priceCurrency,
                      })
                    : null}
                </span>
              </div>
            </Card>
          </section>

          <p className={styles.policy}>
            Нажимая «Подтвердить», вы соглашаетесь с условиями записи. Отменить можно бесплатно
            не позднее, чем за 2 часа до начала.
          </p>

          {isInTelegram ? null : (
            <div className={styles.bottomBar}>
              <Button size="lg" fullWidth onClick={handleConfirm}>
                Подтвердить запись
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
