import type { AuctionCategory } from '../types';

export const CATEGORIES: { id: AuctionCategory | 'all' | 'ending'; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'ending', label: 'Bitiyor' },
  { id: 'vintage', label: 'Vintage' },
  { id: 'fashion', label: 'Giyim' },
  { id: 'art', label: 'Sanat' },
  { id: 'electronics', label: 'Elektronik' },
  { id: 'collectibles', label: 'Koleksiyon' },
  { id: 'other', label: 'Diğer' },
];

export const CATEGORY_OPTIONS: { id: AuctionCategory; label: string }[] = [
  { id: 'vintage', label: 'Vintage' },
  { id: 'fashion', label: 'Giyim' },
  { id: 'art', label: 'Sanat' },
  { id: 'electronics', label: 'Elektronik' },
  { id: 'collectibles', label: 'Koleksiyon' },
  { id: 'other', label: 'Diğer' },
];
