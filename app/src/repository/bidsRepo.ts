import { getDb, newId } from '../lib/db';
import { isOnline } from '../lib/network';
import type { Bid, BidView, PendingBid } from '../types';
import { closeExpiredAuctions, getAuction } from './auctionsRepo';

const ANTI_SNIPE_WINDOW_MS = 2 * 60 * 1000;
const ANTI_SNIPE_EXTEND_MS = 2 * 60 * 1000;
const MAX_EXTENSIONS = 30;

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
  const db = await getDb();
  const rows = await db.getAllAsync<BidRow & { bidder_name: string }>(
    `SELECT b.*, u.full_name AS bidder_name
     FROM bids b JOIN users u ON u.id = b.bidder_id
     WHERE b.auction_id = ?
     ORDER BY b.amount DESC, b.created_at ASC`,
    [auctionId],
  );
  return rows.map((r) => ({ ...mapBid(r), bidderName: maskName(r.bidder_name) }));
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
  const db = await getDb();

  const existing = await db.getFirstAsync<BidRow>(
    'SELECT * FROM bids WHERE idempotency_key = ?',
    [input.idempotencyKey],
  );
  if (existing) {
    return { ok: true, bid: mapBid(existing), extended: false };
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
  // İlk teklif başlangıç fiyatına eşit olabilir
  const floor = auction.currentPrice === auction.startPrice && (await bidCount(auction.id)) === 0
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
  await db.runAsync(
    `INSERT INTO bids (id, auction_id, bidder_id, amount, source, idempotency_key, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, input.auctionId, input.bidderId, input.amount, source, input.idempotencyKey, now],
  );
  await db.runAsync(
    `UPDATE auctions SET current_price = ?, ends_at = ?, extension_count = ? WHERE id = ?`,
    [input.amount, endsAt, extensionCount, input.auctionId],
  );

  const bid = await db.getFirstAsync<BidRow>('SELECT * FROM bids WHERE id = ?', [id]);
  if (!bid) return { ok: false, reason: 'Teklif kaydedilemedi.' };
  return { ok: true, bid: mapBid(bid), extended, queued: false };
}

async function bidCount(auctionId: string) {
  const db = await getDb();
  const row = await db.getFirstAsync<{ c: number }>(
    'SELECT COUNT(*) as c FROM bids WHERE auction_id = ?',
    [auctionId],
  );
  return row?.c ?? 0;
}

export async function enqueuePendingBid(input: {
  auctionId: string;
  amount: number;
  idempotencyKey: string;
}) {
  const db = await getDb();
  await db.runAsync(
    `INSERT OR IGNORE INTO pending_bids (local_id, auction_id, amount, idempotency_key, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    [newId('pb'), input.auctionId, input.amount, input.idempotencyKey, Date.now()],
  );
}

export async function countPendingBids() {
  const db = await getDb();
  const row = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) as c FROM pending_bids');
  return row?.c ?? 0;
}

export async function listPendingBids(): Promise<PendingBid[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{
    local_id: string;
    auction_id: string;
    amount: number;
    idempotency_key: string;
    created_at: number;
  }>('SELECT * FROM pending_bids ORDER BY created_at ASC');
  return rows.map((r) => ({
    localId: r.local_id,
    auctionId: r.auction_id,
    amount: r.amount,
    idempotencyKey: r.idempotency_key,
    createdAt: r.created_at,
  }));
}

export async function flushPendingBids(bidderId: string) {
  if (!(await isOnline())) return { flushed: 0, failed: 0 };
  const pending = await listPendingBids();
  let flushed = 0;
  let failed = 0;
  const db = await getDb();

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
      await db.runAsync('DELETE FROM pending_bids WHERE local_id = ?', [p.localId]);
      flushed += 1;
    } else {
      failed += 1;
    }
  }
  return { flushed, failed };
}

export async function listMyBids(bidderId: string) {
  await closeExpiredAuctions();
  const db = await getDb();
  return db.getAllAsync<{
    bid_id: string;
    amount: number;
    created_at: number;
    auction_id: string;
    title: string;
    status: string;
    current_price: number;
    ends_at: number;
  }>(
    `SELECT b.id AS bid_id, b.amount, b.created_at, a.id AS auction_id, a.title, a.status, a.current_price, a.ends_at
     FROM bids b JOIN auctions a ON a.id = b.auction_id
     WHERE b.bidder_id = ?
     ORDER BY b.created_at DESC`,
    [bidderId],
  );
}
