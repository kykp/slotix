import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

import type { BookedInterval } from './slots';
import type { Booking, BookingStatus } from './types';

export interface CreateBookingInput {
  masterId: string;
  serviceId: string;
  userId: string;
  startsAt: string;
  endsAt: string;
  priceAmount: number;
  priceCurrency: string;
}

interface BookingState {
  bookings: Booking[];
  actions: {
    createBooking: (input: CreateBookingInput) => Booking;
    updateStatus: (bookingId: string, status: BookingStatus) => void;
    cancelBooking: (bookingId: string) => void;
  };
}

let bookingCounter = 0;
const nextId = (): string => {
  bookingCounter += 1;
  return `b-${Date.now().toString(36)}-${bookingCounter}`;
};

export const useBookingStore = create<BookingState>()(
  devtools(
    persist(
      (set, get) => ({
        bookings: [],
        actions: {
          createBooking: (input) => {
            const booking: Booking = {
              id: nextId(),
              status: 'confirmed',
              ...input,
            };
            set({ bookings: [...get().bookings, booking] });
            return booking;
          },
          updateStatus: (bookingId, status) => {
            set({
              bookings: get().bookings.map((booking) =>
                booking.id === bookingId ? { ...booking, status } : booking,
              ),
            });
          },
          cancelBooking: (bookingId) => {
            set({
              bookings: get().bookings.map((booking) =>
                booking.id === bookingId ? { ...booking, status: 'cancelled' } : booking,
              ),
            });
          },
        },
      }),
      {
        name: 'slotix-bookings',
        partialize: (state) => ({ bookings: state.bookings }),
        version: 1,
      },
    ),
    { name: 'booking-store' },
  ),
);

export const selectBookingsByUser =
  (userId: string | undefined) =>
  (state: BookingState): Booking[] =>
    userId ? state.bookings.filter((booking) => booking.userId === userId) : [];

export const selectBookedIntervals =
  (masterId: string) =>
  (state: BookingState): BookedInterval[] =>
    state.bookings
      .filter((booking) => booking.masterId === masterId && booking.status !== 'cancelled')
      .map((booking) => ({ start: booking.startsAt, end: booking.endsAt }));

export const selectBookingsByMaster =
  (masterId: string | undefined) =>
  (state: BookingState): Booking[] =>
    masterId ? state.bookings.filter((booking) => booking.masterId === masterId) : [];
