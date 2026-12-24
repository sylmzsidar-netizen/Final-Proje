export type UserRole = 'buyer' | 'seller' | 'both';
export type VerificationLevel = 0 | 1 | 2;

export type AuctionStatus =
  | 'draft'
  | 'active'
  | 'ended_winner'
  | 'ended_unsold'
  | 'cancelled'
  | 'payment_pending';

export type AuctionCategory =
  | 'vintage'
  | 'fashion'
  | 'art'
  | 'electronics'
  | 'collectibles'
  | 'other';

export type User = {
  id: string;
  email: string | null;
  phone: string | null;
  fullName: string;
  role: UserRole;
  verificationLevel: VerificationLevel;
  trustScore: number;
  violationScore: number;
  createdAt: number;
};

export type Auction = {
  id: string;
  sellerId: string;
  title: string;
  category: AuctionCategory;
  conditionNote: string | null;
  description: string | null;
  startPrice: number;
  currentPrice: number;
  minIncrement: number;
  reservePrice: number | null;
  startsAt: number;
  endsAt: number;
  extensionCount: number;
  status: AuctionStatus;
  winnerBidId: string | null;
  photoUri: string | null;
  createdAt: number;
};

export type Bid = {
  id: string;
  auctionId: string;
  bidderId: string;
  amount: number;
  source: 'app' | 'pending_flush' | 'proxy';
  idempotencyKey: string;
  createdAt: number;
};

export type PendingBid = {
  localId: string;
  auctionId: string;
  amount: number;
  idempotencyKey: string;
  createdAt: number;
};

export type Session = {
  userId: string | null;
  pendingContact: string | null;
};

export type AuctionWithSeller = Auction & {
  sellerName: string;
  sellerTrustScore?: number;
  sellerViolationScore?: number;
  sellerVerificationLevel?: VerificationLevel;
  sellerCompletedCount?: number;
  bidCount: number;
  highestBidderId: string | null;
};

export type BidView = Bid & {
  bidderName: string;
};
