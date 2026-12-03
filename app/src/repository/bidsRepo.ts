import { getDb, newId } from '../lib/db';
import { isOnline } from '../lib/network';
import type { Bid, BidView, PendingBid } from '../types';
import { closeExpiredAuctions, getAuction } from './auctionsRepo';
import { supabase } from '../lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ANTI_SNIPE_WINDOW_MS = 2 * 60 * 1000;
const ANTI_SNIPE_EXTEND_MS = 2 * 60 * 1000;
const MAX_EXTENSIONS = 30;
const PENDING_BIDS_STORAGE_KEY = 'artir_pending_bids';

type BidRow = {
  id: string;
  auction_id: string;
  bidder_id: string;
  amount: number;
  source: 'app' | 'pending_flush';
  idempotency_key: string;
  created_at: number;
};

function mapBid(row: BidRow): Bid {
  return {
    id: row.id,
    auctionId: row.auction_id,
    bidderId: row.bidder_id,
    amount: row.amount,
    source: row.source,
    idempotencyKey: row.idempotency_key,
    createdAt: row.created_at,
  };
}

export async function listBids(auctionId: string): Promise<BidView[]> {
  const { data, error } = await supabase
    .from('bids')
    .select(`, profiles!inner (full_name)`)
    .eq('auction_id', auctionId)
    .order('amount', { ascending: false })
    .order('created_at', { ascending: true });

  if (error || !data) return [];

  return (data as (BidRow & { profiles: { full_name: string } })[]).map((r) => ({
    ...mapBid(r),
    bidderName: r.profiles?.full_name ?? 'Kullanıcı',
  }));
}

function maskName(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return `${parts[0].slice(0, 1)}***`;
  return `${parts[0]} ${parts[1].slice(0, 1)}.`;
}

export type PlaceBidResult =
  | { ok: true; bid: Bid; extended: boolean; queued?: false }
  | { ok: true; queued: true }
  | { ok: false; reason: string };

export async function placeBid(input: {
  auctionId: string;
  bidderId: string;
  amount: number;
  idempotencyKey: string;
}): Promise<PlaceBidResult> {
  if (!(await isOnline())) {
    await enqueuePendingBid(input);
    return { ok: true, queued: true };
  }
  return placeBidOnline(input, 'app');
}

async function placeBidOnline(
  input: {
    auctionId: string;
    bidderId: string;
    amount: number;
    idempotencyKey: string;
  },
  source: 'app' | 'pending_flush',
): Promise<PlaceBidResult> {
  await closeExpiredAuctions();

  const existing = await supabase
    .from('bids')
    .select('*')
    .eq('idempotency_key', input.idempotencyKey)
    .maybeSingle();

  if (existing.data) {
    return { ok: true, bid: mapBid(existing.data), extended: false };
  }

  const auction = await getAuction(input.auctionId);
  if (!auction) return { ok: false, reason: 'Müzayede bulunamadı.' };
  if (auction.status !== 'active') return { ok: false, reason: 'Müzayede aktif değil.' };
  if (auction.sellerId === input.bidderId) {
    return { ok: false, reason: 'Kendi müzayedenize teklif veremezsiniz.' };
  }

  const now = Date.now();
  if (auction.endsAt <= now) {
    await closeExpiredAuctions();
    return { ok: false, reason: 'Süre doldu.' };
  }

  const minNext = auction.currentPrice + auction.minIncrement;
  const bidCount = await supabase
    .from('bids')
    .select('id', { count: 'exact', head: true })
    .eq('auction_id', input.auctionId);
  const floor = auction.currentPrice === auction.startPrice && (bidCount.count ?? 0) === 0
    ? auction.startPrice
    : minNext;

  if (input.amount < floor) {
    return {
      ok: false,
      reason: `Minimum teklif ${floor.toLocaleString('tr-TR')} TL.`,
    };
  }

  let extended = false;
  let endsAt = auction.endsAt;
  let extensionCount = auction.extensionCount;
  if (auction.endsAt - now <= ANTI_SNIPE_WINDOW_MS && extensionCount < MAX_EXTENSIONS) {
    endsAt = auction.endsAt + ANTI_SNIPE_EXTEND_MS;
    extensionCount += 1;
    extended = true;
  }

  const id = newId('bid');
  const { data: inserted, error: insertError } = await supabase
    .from('bids')
    .insert({
      id,
      auction_id: input.auctionId,
      bidder_id: input.bidderId,
      amount: input.amount,
      source,
      idempotency_key: input.idempotencyKey,
      created_at: now,
    })
    .select()
    .single();

  if (insertError || !inserted) return { ok: false, reason: 'Teklif kaydedilemedi.' };

  const { error: updateError } = await supabase
    .from('auctions')
    .update({ current_price: input.amount, ends_at: endsAt, extension_count: extensionCount })
    .eq('id', input.auctionId);

  if (updateError) return { ok: false, reason: 'Güncelleme başarısız.' };

  const bid = mapBid(inserted as BidRow);
  return { ok: true, bid, extended, queued: false };
}

export async function enqueuePendingBid(input: {
  auctionId: string;
  amount: number;
  idempotencyKey: string;
}) {
  const pending = await listPendingBidsLocally();
  const newPending: PendingBid = {
    localId: newId('pb'),
    auctionId: input.auctionId,
    amount: input.amount,
    idempotencyKey: input.idempotencyKey,
    createdAt: Date.now(),
  };
  await AsyncStorage.setItem(
    PENDING_BIDS_STORAGE_KEY,
    JSON.stringify([...pending, newPending]),
  );
}

export async function countPendingBids() {
  const pending = await listPendingBidsLocally();
  return pending.length;
}

export async function listPendingBids(): Promise<PendingBid[]> {
  return listPendingBidsLocally();
}

async function listPendingBidsLocally(): Promise<PendingBid[]> {
  try {
    const raw = await AsyncStorage.getItem(PENDING_BIDS_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export async function flushPendingBids(bidderId: string) {
  if (!(await isOnline())) return { flushed: 0, failed: 0 };
  const pending = await listPendingBidsLocally();
  let flushed = 0;
  let failed = 0;

  const remaining: PendingBid[] = [];

  for (const p of pending) {
    const result = await placeBidOnline(
      {
        auctionId: p.auctionId,
        bidderId,
        amount: p.amount,
        idempotencyKey: p.idempotencyKey,
      },
      'pending_flush',
    );
    if (result.ok) {
      flushed += 1;
    } else {
      failed += 1;
      remaining.push(p);
    }
  }

  await AsyncStorage.setItem(PENDING_BIDS_STORAGE_KEY, JSON.stringify(remaining));
  return { flushed, failed };
}

export async function listMyBids(bidderId: string) {
  await closeExpiredAuctions();
  const { data, error } = await supabase
    .from('bids')
    .select(`
      *,
      auctions (
        id,
        title,
        status,
        current_price,
        ends_at
      )
    `)
    .eq('bidder_id', bidderId)
    .order('created_at', { ascending: false });

  if (error || !data) return [];

  return (data as any[]).map((r) => ({
    bid_id: r.id,
    amount: r.amount,
    created_at: r.created_at,
    auction_id: r.auction_id,
    title: r.auctions?.title ?? 'Müzayede',
    status: r.auctions?.status ?? 'unknown',
    current_price: r.auctions?.current_price ?? 0,
    ends_at: r.auctions?.ends_at ?? 0,
  }));
}
