-- Artır — Supabase veritabanı şeması
-- Bu dosyayı Supabase Dashboard → SQL Editor'da çalıştırın.

-- 1. Kullanıcılar (Supabase Auth tablosu zaten var, sadece profil ekleyelim)
create table if not exists public.profiles (
  id uuid references auth.users not null primary key,
  email text,
  phone text,
  full_name text not null default 'Kullanıcı',
  role text not null default 'buyer' check (role in ('buyer','seller','both')),
  verification_level int not null default 1,
  trust_score int not null default 100,
  violation_score int not null default 0,
  created_at bigint not null default extract(epoch from now())::bigint * 1000
);

-- 2. Müzayedeler
create table if not exists public.auctions (
  id text primary key,
  seller_id text not null references public.profiles(id),
  title text not null,
  category text not null,
  condition_note text,
  description text,
  start_price real not null,
  current_price real not null,
  min_increment real not null,
  reserve_price real,
  starts_at bigint not null,
  ends_at bigint not null,
  extension_count int not null default 0,
  status text not null default 'active',
  winner_bid_id text,
  photo_uri text,
  created_at bigint not null default extract(epoch from now())::bigint * 1000
);

-- 3. Teklifler
create table if not exists public.bids (
  id text primary key,
  auction_id text not null references public.auctions(id),
  bidder_id text not null references public.profiles(id),
  amount real not null,
  source text not null,
  idempotency_key text not null unique,
  created_at bigint not null default extract(epoch from now())::bigint * 1000
);

-- 4. Çevrimdışı teklif kuyruğu (yerel cihazda, senkronize edilecek)
create table if not exists public.pending_bids (
  local_id text primary key,
  auction_id text not null,
  amount real not null,
  idempotency_key text not null unique,
  created_at bigint not null default extract(epoch from now())::bigint * 1000
);

-- 5. Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.auctions enable row level security;
alter table public.bids enable row level security;
alter table public.pending_bids enable row level security;

-- Profiller: kendi profilini okuyabilir, güncelleyebilir
create policy "Kullanıcı kendi profilini okuyabilir"
  on public.profiles for select using (auth.uid() = id);

create policy "Kullanıcı kendi profilini güncelleyebilir"
  on public.profiles for update using (auth.uid() = id);

-- Aşamalar: herkes okuyabilir, sadece satıcı oluşturabilir/güncelleyebilir
create policy "Herkes müzayedeyi okuyabilir"
  on public.auctions for select using (true);

create policy "Satıcı müzayede oluşturabilir"
  on public.auctions for insert with check (auth.uid()::text = seller_id);

create policy "Satıcı kendi müzayedesini güncelleyebilir"
  on public.auctions for update using (auth.uid()::text = seller_id);

-- Teklifler: herkes okuyabilir, kimlik doğrulamış kullanıcı teklif verebilir
create policy "Herkes teklifi okuyabilir"
  on public.bids for select using (true);

create policy "Kullanıcı teklif verebilir"
  on public.bids for insert with check (auth.uid()::text = bidder_id);

-- Pending bids: herkes okuyabilir/yazabilir (yerel cihaz kuyruğu)
create policy "Pending bireyler erişebilir"
  on public.pending_bids for all using (true);

-- 6. Realtime için supabase_realtime publication'a tablo ekle
alter publication supabase_realtime add table public.auctions;
alter publication supabase_realtime add table public.bids;
-- =====================================================================
-- 03.12.2026 eklemeleri (Supabase migration: profiles_insert_own, api_grants_and_bid_rpc)
-- Tam SQL Supabase projesinin migration geçmişinde. Özet:
-- * profiles: "Kullanıcı kendi profilini oluşturabilir" (insert, auth.uid() = id)
-- * profiles: giriş yapan herkes ad/rol/güven puanını okuyabilir; email/phone sütunlarına API izni yok
-- * Tablo izinleri (GRANT) yalnız authenticated rolüne ve yalnız gereken sütunlara verildi
-- * bids: doğrudan INSERT kapatıldı; teklif yalnız public.place_bid(...) ile yazılır
-- * public.place_bid: en az artış, kendi ilanı, süre, son 2 dk +2 dk (en fazla 30), sunucu zaman damgası,
--   idempotency ve fiyat güncellemesi tek işlemde (müzayede satırı kilitlenir)
-- * public.close_expired_auctions: süresi biten müzayedeleri kazananla/kazanansız kapatır
-- * 09.12.2026 (place_bid_concurrency_and_idempotency): FOR UPDATE kilidi idempotency kontrolünden
--   önce alınır (eş zamanlı mükerrer yarış penceresi kapatıldı), çakışma durumunda conflict=true ve
--   current_price döner, bids(auction_id, amount desc, created_at asc) sıralama indeksi eklendi.
-- * 16.12.2026 (add_proxy_bidding): auto_bids tablosu (yalnız kendi üst limitini okur/siler),
--   set_auto_bid ve resolve_auto_bids RPC'leri eklendi; manuel veya otomatik her teklif sonrası
--   FOR UPDATE kilidi içinde eBay tarzı otomatik artırma çözülür.
-- * 24.12.2026 (trust_safety — bkz. supabase-trust-safety.sql): Tek kişi = tek hesap için
--   profiles(phone) tekil indeksi, delivery_confirmations (teslim kanıtı + RLS) ve
--   fraud_reports (sahte ilan / çalıntı fotoğraf ihbarı + RLS) tanımlandı.
-- =====================================================================
