export interface Service {
  id: string;
  masterId: string;
  title: string;
  description?: string;
  durationMinutes: number;
  priceAmount: number;
  priceCurrency: string;
}
