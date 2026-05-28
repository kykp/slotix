import type { TimeSlot } from '@entities/booking';
import { useTelegram } from '@shared/hooks';
import { cn } from '@shared/lib';

import styles from './TimeSlotGrid.module.css';

interface TimeSlotGridProps {
  slots: TimeSlot[];
  selectedIso: string | null;
  durationMinutes?: number;
  onSelect: (slot: TimeSlot) => void;
}

export const TimeSlotGrid = ({
  slots,
  selectedIso,
  durationMinutes,
  onSelect,
}: TimeSlotGridProps) => {
  const { hapticSelection } = useTelegram();

  if (slots.length === 0) {
    return <p className={styles.empty}>На выбранный день нет доступных слотов.</p>;
  }

  const availableCount = slots.filter((slot) => slot.available).length;
  if (availableCount === 0) {
    return <p className={styles.empty}>Все слоты на этот день заняты.</p>;
  }

  const handleClick = (slot: TimeSlot) => {
    hapticSelection();
    onSelect(slot);
  };

  const selectionStartMs = selectedIso ? new Date(selectedIso).getTime() : null;
  const selectionEndMs =
    selectionStartMs !== null && durationMinutes
      ? selectionStartMs + durationMinutes * 60_000
      : null;

  return (
    <ul className={styles.grid}>
      {slots.map((slot) => {
        const slotMs = new Date(slot.iso).getTime();
        const isActive = slot.iso === selectedIso;
        const isInRange =
          selectionStartMs !== null &&
          selectionEndMs !== null &&
          slotMs >= selectionStartMs &&
          slotMs < selectionEndMs;
        return (
          <li key={slot.iso}>
            <button
              type="button"
              disabled={!slot.available}
              onClick={() => handleClick(slot)}
              className={cn(styles.slot, {
                [styles.active!]: isActive,
                [styles.inRange!]: isInRange && !isActive,
              })}
            >
              {slot.label}
            </button>
          </li>
        );
      })}
    </ul>
  );
};
