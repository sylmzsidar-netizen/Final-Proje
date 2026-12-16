import { defaultMinIncrement } from '../lib/money';
import { newId } from '../lib/db';
import { supabase } from '../lib/supabase';
import type { Auction, AuctionCategory, AuctionStatus, AuctionWithSeller } from '../types';

type AuctionRow = {
  id: string;
  seller_id: string;
  title: string;
  category: string;
  condition_note: string | null;
  description: string | null;
  start_price: number;
  current_price: number;
  min_increment: number;
  reserve_price: number | null;
  starts_at: number;
  ends_at: number;
  extension_count: number;
  status: string;
  winner_bid_id: string | null;
  photo_uri: string | null;
  created_at: number;
};

function mapAuction(row: AuctionRow): Auction {
  return {
    id: row.id,
    sellerId: row.seller_id,
    title: row.title,
    category: row.category as AuctionCategory,
    conditionNote: row.condition_note,
    description: row.description,
    startPrice: row.start_price,
    currentPrice: row.current_price,
    minIncrement: row.min_increment,
    reservePrice: row.reserve_price,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    extensionCount: row.extension_count,
    status: row.status as AuctionStatus,
    winnerBidId: row.winner_bid_id,
    photoUri: row.photo_uri,
    createdAt: row.created_at,
  };
}

export async function getAuction(id: string): Promise<Auction | null> {
  const { data, error } = await supabase
    .from('auctions')
    .select('*, profiles (full_name)')
    .eq('id', id)
    .single();

  // PGRST116 = kayıt yok. Diğer hatalar (ağ vb.) "bulunamadı" ile karışmasın diye fırlatılır.
  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  if (!data) return null;

  const row = data as AuctionRow & { profiles: { full_name: string | null } };
  return {
    ...mapAuction(row),
    sellerName: row.profiles?.full_name ?? 'Satıcı',
    bidCount: 0,
    highestBidderId: null,
  } as AuctionWithSeller;
}

export async function listAuctions(filter: 'all' | 'ending' | AuctionCategory = 'all') {
  const now = Date.now();

  let query = supabase
    .from('auctions')
    .select('*, profiles (full_name), bids (count)')
    .in('status', ['active', 'ended_winner', 'ended_unsold', 'payment_pending']);

  if (filter === 'ending') {
    query = query.eq('status', 'active').lte('ends_at', now + 15 * 60 * 1000);
  } else if (filter !== 'all') {
    query = query.eq('category', filter);
  }

  query = query.order('status', { ascending: true }).order('ends_at', { ascending: true });

  const { data, error } = await query;

  if (error) throw error;
  if (!data) return [];

  return (data as (AuctionRow & { profiles: { full_name: string | null } | null; bids: { count: number }[] })[]).map((r) => ({
    ...mapAuction(r),
    sellerName: r.profiles?.full_name ?? 'Satıcı',
    bidCount: r.bids?.[0]?.count ?? 0,
    highestBidderId: null,
  })) as AuctionWithSeller[];
}

export async function createAuction(input: {
  sellerId: string;
  title: string;
  category: AuctionCategory;
  conditionNote?: string;
  description?: string;
  startPrice: number;
  durationMinutes: number;
  photoUri?: string | null;
}) {
  const id = newId('auction');
  const minInc = defaultMinIncrement(input.startPrice);
  const now = Date.now();

  const { data, error } = await supabase
    .from('auctions')
    .insert({
      id,
      seller_id: input.sellerId,
      title: input.title.trim(),
      category: input.category,
      condition_note: input.conditionNote?.trim() || null,
      description: input.description?.trim() || null,
      start_price: input.startPrice,
      current_price: input.startPrice,
      min_increment: minInc,
      starts_at: now,
      ends_at: now + input.durationMinutes * 60 * 1000,
      extension_count: 0,
      status: 'active',
      winner_bid_id: null,
      photo_uri: input.photoUri ?? null,
      created_at: now,
    })
    .select()
    .single();

  if (error || !data) throw new Error('Müzayede oluşturulamadı');

  return getAuction(id);
}

export async function closeExpiredAuctions() {
  // Süresi biten müzayedeler sunucudaki fonksiyonla kapatılır; satıcı olmayan kullanıcı da tetikleyebilir.
  await supabase.rpc('close_expired_auctions');
}

export async function seedIfEmpty(sellerId: string) {
  const { count } = await supabase.from('auctions').select('id', { count: 'exact', head: true });
  if ((count ?? 0) > 0) return;

  const samples: Array<{
    title: string;
    category: AuctionCategory;
    start: number;
    minutes: number;
  }> = [
    { title: 'Vintage deri ceket', category: 'vintage', start: 800, minutes: 45 },
    { title: 'Polaroid anlık kamera', category: 'electronics', start: 350, minutes: 12 },
    { title: 'El yapımı seramik vazo', category: 'art', start: 200, minutes: 90 },
  ];

  for (const s of samples) {
    await createAuction({
      sellerId,
      title: s.title,
      category: s.category,
      startPrice: s.start,
      durationMinutes: s.minutes,
      conditionNote: 'İkinci el · iyi durumda',
      description: 'Demo müzayede — Artır seed verisi.',
    });
  }
}

export function statusLabel(status: AuctionStatus) {
  switch (status) {
    case 'active':
      return 'Aktif';
    case 'ended_winner':
      return 'Kazanan var';
    case 'ended_unsold':
      return 'Satılmadı';
    case 'payment_pending':
      return 'Ödeme bekliyor';
    case 'cancelled':
      return 'İptal';
    default:
      return 'Taslak';
  }
}

/**
 * Realtime: Müzayede değişikliklerini dinle
 */
export function subscribeToAuctionChanges(callback: (payload: any) => void) {
  const channel = supabase.channel('auction-changes');
  channel
    .on('postgres_changes', { event: '*', schema: 'public', table: 'auctions' }, callback)
    .subscribe();
  return channel;
}

/** Realtime: yalnız tek bir müzayedenin satırındaki değişiklikler (fiyat, süre, durum). */
export function subscribeToAuction(auctionId: string, callback: (payload: any) => void) {
  const channel = supabase.channel(`auction-${auctionId}`);
  channel
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'auctions', filter: `id=eq.${auctionId}` },
      callback,
    )
    .subscribe();
  return channel;
}

export function unsubscribe(channel: ReturnType<typeof supabase.channel>) {
  supabase.removeChannel(channel);
}

/**
 * Realtime: Belirli bir müzayedeye gelen teklifleri dinle
 */
export function subscribeToBidChanges(auctionId: string, callback: (payload: any) => void) {
  const channel = supabase.channel(`bid-changes-${auctionId}`);
  channel
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'bids', filter: `auction_id=eq.${auctionId}` },
      callback,
    )
    .subscribe();
  return channel;
}
