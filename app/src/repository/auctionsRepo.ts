import { defaultMinIncrement } from '../lib/money';
import { getDb, newId } from '../lib/db';
import type { Auction, AuctionCategory, AuctionStatus, AuctionWithSeller } from '../types';

type AuctionRow = {
  id: string;
  seller_id: string;
  title: string;
  category: AuctionCategory;
  condition_note: string | null;
  description: string | null;
  start_price: number;
  current_price: number;
  min_increment: number;
  reserve_price: number | null;
  starts_at: number;
  ends_at: number;
  extension_count: number;
  status: AuctionStatus;
  winner_bid_id: string | null;
  photo_uri: string | null;
  created_at: number;
};

function mapAuction(row: AuctionRow): Auction {
  return {
    id: row.id,
    sellerId: row.seller_id,
    title: row.title,
    category: row.category,
    conditionNote: row.condition_note,
    description: row.description,
    startPrice: row.start_price,
    currentPrice: row.current_price,
    minIncrement: row.min_increment,
    reservePrice: row.reserve_price,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    extensionCount: row.extension_count,
    status: row.status,
    winnerBidId: row.winner_bid_id,
    photoUri: row.photo_uri,
    createdAt: row.created_at,
  };
}

export async function getAuction(id: string): Promise<Auction | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<AuctionRow>('SELECT * FROM auctions WHERE id = ?', [id]);
  return row ? mapAuction(row) : null;
}

export async function listAuctions(filter: 'all' | 'ending' | AuctionCategory = 'all') {
  await closeExpiredAuctions();
  const db = await getDb();
  let sql = `
    SELECT a.*, u.full_name AS seller_name,
      (SELECT COUNT(*) FROM bids b WHERE b.auction_id = a.id) AS bid_count,
      (SELECT bidder_id FROM bids b WHERE b.auction_id = a.id ORDER BY amount DESC, created_at ASC LIMIT 1) AS highest_bidder_id
    FROM auctions a
    JOIN users u ON u.id = a.seller_id
    WHERE a.status IN ('active', 'ended_winner', 'ended_unsold', 'payment_pending')
  `;
  const params: (string | number)[] = [];

  if (filter === 'ending') {
    sql += ` AND a.status = 'active' AND a.ends_at <= ?`;
    params.push(Date.now() + 15 * 60 * 1000);
  } else if (filter !== 'all') {
    sql += ` AND a.category = ?`;
    params.push(filter);
  }

  sql += ` ORDER BY CASE WHEN a.status = 'active' THEN 0 ELSE 1 END, a.ends_at ASC`;

  const rows = await db.getAllAsync<
    AuctionRow & { seller_name: string; bid_count: number; highest_bidder_id: string | null }
  >(sql, params);

  return rows.map((r) => ({
    ...mapAuction(r),
    sellerName: r.seller_name,
    bidCount: r.bid_count,
    highestBidderId: r.highest_bidder_id,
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
  const db = await getDb();
  const id = newId('auc');
  const now = Date.now();
  const minInc = defaultMinIncrement(input.startPrice);
  await db.runAsync(
    `INSERT INTO auctions (
      id, seller_id, title, category, condition_note, description,
      start_price, current_price, min_increment, reserve_price,
      starts_at, ends_at, extension_count, status, winner_bid_id, photo_uri, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, 0, 'active', NULL, ?, ?)`,
    [
      id,
      input.sellerId,
      input.title.trim(),
      input.category,
      input.conditionNote?.trim() || null,
      input.description?.trim() || null,
      input.startPrice,
      input.startPrice,
      minInc,
      now,
      now + input.durationMinutes * 60 * 1000,
      input.photoUri ?? null,
      now,
    ],
  );
  return getAuction(id);
}

export async function closeExpiredAuctions() {
  const db = await getDb();
  const now = Date.now();
  const expired = await db.getAllAsync<{ id: string }>(
    `SELECT id FROM auctions WHERE status = 'active' AND ends_at <= ?`,
    [now],
  );

  for (const row of expired) {
    const top = await db.getFirstAsync<{ id: string; amount: number }>(
      `SELECT id, amount FROM bids WHERE auction_id = ? ORDER BY amount DESC, created_at ASC LIMIT 1`,
      [row.id],
    );
    if (top) {
      await db.runAsync(
        `UPDATE auctions SET status = 'ended_winner', winner_bid_id = ?, current_price = ? WHERE id = ?`,
        [top.id, top.amount, row.id],
      );
    } else {
      await db.runAsync(`UPDATE auctions SET status = 'ended_unsold' WHERE id = ?`, [row.id]);
    }
  }
}

export async function seedIfEmpty(sellerId: string) {
  const db = await getDb();
  const count = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) as c FROM auctions');
  if ((count?.c ?? 0) > 0) return;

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
