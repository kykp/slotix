export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface Booking {
  id: string;
  masterId: string;
  serviceId: string;
  userId: string;
  startsAt: string;
  endsAt: string;
  status: BookingStatus;
  priceAmount: number;
  priceCurrency: string;
}
