-- Artır — Hafta 6 Güven, Kimlik Doğrulama, Shill Bidding ve Güvenli Teslim Migration'ı
-- Supabase Dashboard → SQL Editor üzerinde çalıştırılarak sunucu tarafı
-- veritabanı kısıtları (UNIQUE telefon, teslim kanıtı ve sahte ilan kayıtları) etkinleştirilebilir.
-- Uygulama mevcut tablolarla geriye dönük tam uyumludur.

-- 1. Tek kişi = Tek hesap: aynı telefon numarasıyla mükerrer hesap engeli
create unique index if not exists profiles_phone_unique_idx
  on public.profiles (phone)
  where phone is not null and length(trim(phone)) > 0;

-- 2. Teslim kanıtı kayıtları (yüz yüze kamuya açık kampüs teslimi onayı)
create table if not exists public.delivery_confirmations (
  auction_id text primary key references public.auctions(id) on delete cascade,
  buyer_id uuid not null references public.profiles(id),
  seller_id uuid not null references public.profiles(id),
  pickup_point_id text not null,
  handshake_code text not null,
  proof_photo_uri text,
  confirmed_at bigint not null default extract(epoch from now())::bigint * 1000
);

alter table public.delivery_confirmations enable row level security;

create policy "Teslim kanıtını ilgili taraflar okuyabilir"
  on public.delivery_confirmations for select
  to authenticated
  using ((select auth.uid()) = buyer_id or (select auth.uid()) = seller_id);

create policy "Kazanan alıcı teslim onayı kaydedebilir"
  on public.delivery_confirmations for insert
  to authenticated
  with check ((select auth.uid()) = buyer_id);

-- 3. Sahte ilan / çalıntı fotoğraf / teslim ihlali ihbar kayıtları
create table if not exists public.fraud_reports (
  id text primary key,
  auction_id text not null references public.auctions(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id),
  reason text not null,
  created_at bigint not null default extract(epoch from now())::bigint * 1000
);

alter table public.fraud_reports enable row level security;

create policy "Kullanıcı kendi ihbarlarını görebilir"
  on public.fraud_reports for select
  to authenticated
  using ((select auth.uid()) = reporter_id);

create policy "Doğrulanmış kullanıcı sahte ilan ihbarı oluşturabilir"
  on public.fraud_reports for insert
  to authenticated
  with check ((select auth.uid()) = reporter_id);
