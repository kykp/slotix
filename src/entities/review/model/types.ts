export interface Review {
  id: string;
  masterId: string;
  authorName: string;
  rating: number;
  comment?: string;
  createdAt: string;
}
