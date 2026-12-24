import { newId } from '../lib/db';
import { isOnline } from '../lib/network';
import type { Bid, BidView, PendingBid } from '../types';
import { closeExpiredAuctions } from './auctionsRepo';
import { supabase } from '../lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PENDING_BIDS_STORAGE_KEY = 'artir_pending_bids';

type BidRow = {
  id: string;
  auction_id: string;
  bidder_id: string;
  amount: number;
  source: 'app' | 'pending_flush' | 'proxy';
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
    .select('*, profiles (full_name)')
    .eq('auction_id', auctionId)
    .order('amount', { ascending: false })
    .order('created_at', { ascending: true });

  // Hatada boş liste döndürmek ekrandaki geçmişi sessizce siliyordu; hatayı çağırana ilet.
  if (error) throw error;
  if (!data) return [];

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
  | { ok: true; bid: Bid; extended: boolean; idempotent?: boolean; queued?: false }
  | { ok: true; queued: true }
  // retryable: true → ağ/sunucu hatası (tekrar denenebilir); conflict: true → eş zamanlı daha yüksek teklif geldi
  | { ok: false; reason: string; retryable?: boolean; conflict?: boolean; currentPrice?: number };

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
  const result = await placeBidOnline(input, 'app');
  // Cihaz "bağlı" görünse de istek ağa çıkamadıysa teklif kaybolmasın: kuyruğa yaz.
  if (!result.ok && result.retryable) {
    await enqueuePendingBid(input);
    return { ok: true, queued: true };
  }
  return result;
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
  // Kurallar (en az artış, kendi ilanı, süre, son 2 dk uzatma) ve fiyat güncellemesi
  // sunucudaki place_bid fonksiyonunda tek işlemde yapılır; zaman damgası sunucudan gelir.
  let data: unknown;
  let error: unknown;
  try {
    const res = await supabase.rpc('place_bid', {
      p_auction_id: input.auctionId,
      p_amount: input.amount,
      p_idempotency_key: input.idempotencyKey,
      p_source: source,
    });
    data = res.data;
    error = res.error;
  } catch (e) {
    // fetch ağ hatasında fırlatabilir; uygulama çökmesin.
    error = e;
  }

  if (error || !data) {
    return {
      ok: false,
      retryable: true,
      reason: 'Teklif gönderilemedi. Bağlantını kontrol edip tekrar dene.',
    };
  }

  const result = data as {
    ok: boolean;
    reason?: string;
    extended?: boolean;
    idempotent?: boolean;
    conflict?: boolean;
    current_price?: number;
    bid?: BidRow;
  };
  if (!result.ok || !result.bid) {
    return {
      ok: false,
      reason: result.reason ?? 'Teklif kaydedilemedi.',
      conflict: !!result.conflict,
      currentPrice: result.current_price,
    };
  }
  return {
    ok: true,
    bid: mapBid(result.bid),
    extended: !!result.extended,
    idempotent: !!result.idempotent,
    queued: false,
  };
}

export async function enqueuePendingBid(input: {
  auctionId: string;
  amount: number;
  idempotencyKey: string;
}) {
  const pending = await listPendingBidsLocally();
  // Aynı teklif (aynı anahtar) kuyrukta zaten varsa tekrar ekleme.
  if (pending.some((p) => p.idempotencyKey === input.idempotencyKey)) return;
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
  if (!(await isOnline())) return { flushed: 0, failed: 0, dropped: 0, reasons: [] as string[] };
  const pending = await listPendingBidsLocally();
  let flushed = 0;
  let failed = 0;
  let dropped = 0;
  const reasons: string[] = [];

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
    } else if (result.retryable) {
      // Ağ/sunucu hatası: kuyrukta kalsın, sonra tekrar denenir.
      failed += 1;
      remaining.push(p);
    } else {
      // Kural reddi (süre doldu, düşük tutar vb.): sonsuza dek denemenin anlamı yok.
      dropped += 1;
      reasons.push(result.reason);
    }
  }

  await AsyncStorage.setItem(PENDING_BIDS_STORAGE_KEY, JSON.stringify(remaining));
  return { flushed, failed, dropped, reasons };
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

  if (error) throw error;
  if (!data) return [];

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

export type SetAutoBidResult =
  | { ok: true; maxAmount: number; currentPrice: number; extended: boolean }
  | { ok: false; reason: string };

/** Kullanıcının bu müzayede için tanımlı otomatik teklif üst limitini getirir. */
export async function getMyAutoBid(auctionId: string, bidderId: string): Promise<number | null> {
  const { data, error } = await supabase
    .from('auto_bids')
    .select('max_amount')
    .eq('auction_id', auctionId)
    .eq('bidder_id', bidderId)
    .maybeSingle();

  if (error || !data) return null;
  return Number((data as { max_amount: number }).max_amount);
}

/** eBay tarzı otomatik teklif üst limiti kaydeder; sunucuda FOR UPDATE içinde hemen çözülür. */
export async function setAutoBid(auctionId: string, maxAmount: number): Promise<SetAutoBidResult> {
  if (!(await isOnline())) {
    return { ok: false, reason: 'Otomatik teklif tanımlamak için internet bağlantısı gerekir.' };
  }
  try {
    const { data, error } = await supabase.rpc('set_auto_bid', {
      p_auction_id: auctionId,
      p_max_amount: maxAmount,
    });
    if (error || !data) {
      return { ok: false, reason: 'Otomatik teklif kaydedilemedi. Bağlantını kontrol edip tekrar dene.' };
    }
    const res = data as {
      ok: boolean;
      reason?: string;
      max_amount?: number;
      current_price?: number;
      extended?: boolean;
    };
    if (!res.ok) {
      return { ok: false, reason: res.reason ?? 'Otomatik teklif kaydedilemedi.' };
    }
    return {
      ok: true,
      maxAmount: res.max_amount ?? maxAmount,
      currentPrice: res.current_price ?? 0,
      extended: !!res.extended,
    };
  } catch {
    return { ok: false, reason: 'Otomatik teklif gönderilemedi. Bağlantını kontrol et.' };
  }
}

export async function cancelAutoBid(auctionId: string, bidderId: string): Promise<boolean> {
  const { error } = await supabase
    .from('auto_bids')
    .delete()
    .eq('auction_id', auctionId)
    .eq('bidder_id', bidderId);
  return !error;
}
