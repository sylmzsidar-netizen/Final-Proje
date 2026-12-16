import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  StyleSheet,
  View,
} from 'react-native';
import { AppText, Badge, Field, PrimaryButton, SecondaryButton, Surface } from '../../src/components/ui';
import { newId } from '../../src/lib/db';
import { formatClock, formatCountdown, formatTry } from '../../src/lib/money';
import { getSession } from '../../src/lib/session';
import {
  getAuction,
  statusLabel,
  subscribeToAuction,
  subscribeToBidChanges,
  unsubscribe,
} from '../../src/repository/auctionsRepo';
import {
  cancelAutoBid,
  getMyAutoBid,
  listBids,
  placeBid,
  setAutoBid,
} from '../../src/repository/bidsRepo';
import type { Auction, BidView } from '../../src/types';
import { colors, spacing } from '../../src/theme';

export default function AuctionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [auction, setAuction] = useState<Auction | null>(null);
  const [bids, setBids] = useState<BidView[]>([]);
  const [now, setNow] = useState(Date.now());
  const [userId, setUserId] = useState<string | null>(null);
  const [custom, setCustom] = useState('');
  const [autoMaxInput, setAutoMaxInput] = useState('');
  const [myAutoMax, setMyAutoMax] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const reload = useCallback(async () => {
    if (!id) return;
    try {
      const [a, b, sess] = await Promise.all([getAuction(id), listBids(id), getSession()]);
      setAuction(a);
      setBids(b);
      if (sess.userId) {
        setUserId(sess.userId);
        setMyAutoMax(await getMyAutoBid(id, sess.userId));
      }
      setNotFound(a === null);
      setLoadError(false);
    } catch {
      // Ağ kesilince eldeki veriyi koru; ekranı boşaltıp "Yükleniyor"da bırakma.
      setLoadError(true);
    }
  }, [id]);

  useEffect(() => {
    getSession().then((s) => setUserId(s.userId));
    reload();
  }, [reload]);

  useEffect(() => {
    const t = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    // Canlı güncelleme Realtime ile gelir; ağ düşerse diye 20 sn'de bir yedek yenileme.
    const r = setInterval(() => {
      reload();
    }, 20000);
    return () => {
      clearInterval(t);
      clearInterval(r);
    };
  }, [reload]);

  // Çekirdek özellik 2: canlı teklif akışı — yeni teklif/fiyat değişimi anında yansır.
  useEffect(() => {
    if (!id) return;
    const bidsChannel = subscribeToBidChanges(id, () => reload());
    const auctionChannel = subscribeToAuction(id, () => reload());
    return () => {
      unsubscribe(bidsChannel);
      unsubscribe(auctionChannel);
    };
  }, [id, reload]);

  async function submitBid(amount: number) {
    if (!auction || !userId) return;
    Alert.alert(
      'Teklifi onayla',
      `${formatTry(amount)} teklif geri alınamaz. Devam edilsin mi?`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Teklif ver',
          style: 'destructive',
          onPress: async () => {
            setBusy(true);
            try {
              const result = await placeBid({
                auctionId: auction.id,
                bidderId: userId,
                amount,
                idempotencyKey: `bid_${auction.id}_${userId}_${amount}`,
              });
              if (!result.ok) {
                Alert.alert(
                  result.conflict ? 'Eş zamanlı teklif çakışması' : 'Teklif alınamadı',
                  result.reason,
                );
              } else if ('queued' in result && result.queued) {
                Alert.alert(
                  'Çevrimdışı',
                  'Teklif kuyruğa alındı; ağ gelince gönderilecek.',
                );
              } else if ('idempotent' in result && result.idempotent) {
                Alert.alert(
                  'Teklif zaten kayıtlı',
                  'Bu tutardaki teklifiniz daha önce işlendi; mükerrer kayıt oluşturulmadı.',
                );
              } else if ('extended' in result && result.extended) {
                Alert.alert('Süre uzadı', 'Son 2 dakikada teklif — süre 2 dk uzatıldı.');
              }
              await reload();
            } catch {
              Alert.alert('Teklif alınamadı', 'Beklenmeyen bir sorun oldu. Tekrar dene.');
            } finally {
              setBusy(false);
            }
          },
        },
      ],
    );
  }

  async function submitAutoBid() {
    if (!auction || !userId) return;
    const n = Number(autoMaxInput.replace(',', '.'));
    if (!Number.isFinite(n) || n <= 0 || n > 10_000_000) {
      Alert.alert('Üst limit', 'Geçerli bir üst limit girin (0’dan büyük, en fazla 10.000.000 TL).');
      return;
    }
    Alert.alert(
      'Otomatik teklifi onayla',
      `Sistem sizin adınıza en fazla ${formatTry(n)} tutarına kadar otomatik artırma yapacak. Onaylıyor musunuz?`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Kaydet',
          onPress: async () => {
            setBusy(true);
            try {
              const res = await setAutoBid(auction.id, n);
              if (!res.ok) {
                Alert.alert('Otomatik teklif alınamadı', res.reason);
              } else {
                setAutoMaxInput('');
                Alert.alert(
                  'Otomatik teklif aktif',
                  `Üst limitiniz ${formatTry(res.maxAmount)} kaydedildi. Güncel fiyat: ${formatTry(res.currentPrice)}.`,
                );
              }
              await reload();
            } finally {
              setBusy(false);
            }
          },
        },
      ],
    );
  }

  async function onCancelAutoBid() {
    if (!auction || !userId) return;
    setBusy(true);
    try {
      await cancelAutoBid(auction.id, userId);
      setMyAutoMax(null);
      Alert.alert('Otomatik teklif', 'Otomatik teklif üst limitiniz iptal edildi.');
    } finally {
      setBusy(false);
    }
  }

  if (!auction) {
    return (
      <View style={styles.wrap}>
        <AppText style={{ padding: spacing.md }}>
          {loadError
            ? 'Bağlantı yok. Müzayede yüklenemedi; bağlantı gelince kendiliğinden yenilenecek.'
            : notFound
              ? 'Müzayede bulunamadı.'
              : 'Yükleniyor…'}
        </AppText>
      </View>
    );
  }

  const winnerBid = auction.winnerBidId
    ? bids.find((b) => b.id === auction.winnerBidId)
    : undefined;
  const iWon = !!winnerBid && winnerBid.bidderId === userId;

  const msLeft = auction.endsAt - now;
  const ending = auction.status === 'active' && msLeft <= 15 * 60 * 1000;
  const nextMin =
    bids.length === 0 ? auction.startPrice : auction.currentPrice + auction.minIncrement;
  const isSeller = userId === auction.sellerId;
  const amLeading = bids[0]?.bidderId === userId;

  return (
    <FlatList
      style={styles.wrap}
      contentContainerStyle={{ padding: spacing.md, paddingBottom: 48 }}
      data={bids}
      keyExtractor={(b) => b.id}
      ListHeaderComponent={
        <View style={{ gap: spacing.md }}>
          {loadError ? (
            <AppText variant="caption" style={{ color: colors.danger }}>
              Bağlantı yok — son bilinen veriler gösteriliyor.
            </AppText>
          ) : null}
          {auction.photoUri ? (
            <Image source={{ uri: auction.photoUri }} style={styles.photo} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <AppText variant="caption">Görsel yok</AppText>
            </View>
          )}

          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <AppText variant="title" style={{ flex: 1 }}>
              {auction.title}
            </AppText>
            <Badge
              label={
                auction.status === 'active'
                  ? ending
                    ? 'Bitiyor'
                    : 'Aktif'
                  : statusLabel(auction.status)
              }
              tone={
                auction.status !== 'active' ? 'muted' : ending ? 'ending' : 'live'
              }
            />
          </View>

          <Surface style={styles.heroMetrics}>
            <View>
              <AppText variant="label">Kalan süre</AppText>
              <AppText
                style={{
                  ...styles.timer,
                  color: ending ? colors.ending : colors.ink,
                }}
              >
                {auction.status === 'active' ? formatCountdown(msLeft) : '—'}
              </AppText>
            </View>
            <View>
              <AppText variant="label">Güncel fiyat</AppText>
              <AppText style={styles.price}>{formatTry(auction.currentPrice)}</AppText>
            </View>
          </Surface>

          {auction.status === 'active' && userId ? (
            <AppText
              variant="caption"
              style={{ color: amLeading ? colors.live : colors.danger }}
            >
              {isSeller
                ? 'Bu sizin müzayedeniz — teklif veremezsiniz.'
                : amLeading
                  ? 'Öndesiniz'
                  : bids.length
                    ? 'Teklifiniz geçildi'
                    : 'Henüz teklif yok'}
            </AppText>
          ) : null}

          <AppText variant="caption">
            {loadError ? '● Çevrimdışı' : '● Canlı senkron'} · Min artış {formatTry(auction.minIncrement)} · Uzatma {auction.extensionCount}/30
            {auction.conditionNote ? ` · ${auction.conditionNote}` : ''}
          </AppText>

          {auction.status === 'active' && !isSeller ? (
            <Surface style={{ gap: spacing.sm }}>
              <PrimaryButton
                label={busy ? '…' : `+${formatTry(auction.minIncrement)} teklif`}
                onPress={() => submitBid(nextMin)}
                disabled={busy}
                tone="live"
              />
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <SecondaryButton
                    label={`+${2 * auction.minIncrement}`}
                    onPress={() =>
                      submitBid(auction.currentPrice + 2 * auction.minIncrement)
                    }
                    disabled={busy}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <SecondaryButton
                    label={`+${5 * auction.minIncrement}`}
                    onPress={() =>
                      submitBid(auction.currentPrice + 5 * auction.minIncrement)
                    }
                    disabled={busy}
                  />
                </View>
              </View>
              <Field
                label="Serbest tutar (TL)"
                value={custom}
                onChangeText={setCustom}
                keyboardType="decimal-pad"
                placeholder={String(nextMin)}
              />
              <PrimaryButton
                label="Serbest tutarla teklif ver"
                onPress={() => {
                  const n = Number(custom.replace(',', '.'));
                  if (!Number.isFinite(n) || n <= 0 || n > 10_000_000) {
                    Alert.alert('Tutar', 'Geçerli bir tutar girin (0’dan büyük, en fazla 10.000.000 TL).');
                    return;
                  }
                  submitBid(n);
                }}
                disabled={busy}
              />
            </Surface>
          ) : null}

          {auction.status === 'active' && !isSeller ? (
            <Surface style={{ gap: spacing.sm }}>
              <AppText variant="headline">Otomatik teklif (Üst limit)</AppText>
              <AppText variant="caption">
                En fazla ne kadar vereceğini belirle; biri seni geçerse sistem senin adına otomatik artırır.
              </AppText>
              {myAutoMax !== null ? (
                <View style={styles.row}>
                  <AppText variant="bodyStrong" style={{ flex: 1, color: colors.live }}>
                    Aktif üst limitiniz: {formatTry(myAutoMax)}
                  </AppText>
                  <SecondaryButton label="İptal et" onPress={onCancelAutoBid} disabled={busy} />
                </View>
              ) : null}
              <Field
                label="En fazla tutar (TL)"
                value={autoMaxInput}
                onChangeText={setAutoMaxInput}
                keyboardType="decimal-pad"
                placeholder={String(nextMin + 2 * auction.minIncrement)}
              />
              <SecondaryButton
                label="Otomatik teklifi kaydet"
                onPress={submitAutoBid}
                disabled={busy}
              />
            </Surface>
          ) : null}

          {auction.status === 'ended_winner' ? (
            <Surface>
              <AppText variant="headline">
                {iWon ? 'Kazandınız!' : 'Müzayede bitti'}
              </AppText>
              <AppText variant="caption">
                {iWon ? 'Kazanan teklifiniz' : `Kazanan: ${winnerBid?.bidderName ?? '—'} · teklif`}:{' '}
                {formatTry(auction.currentPrice)} (ödeme sistemi yakında)
              </AppText>
            </Surface>
          ) : null}

          <AppText variant="headline">Teklif geçmişi</AppText>
        </View>
      }
      ListEmptyComponent={
        <AppText variant="caption" style={{ marginTop: 8 }}>
          Henüz teklif yok.
        </AppText>
      }
      renderItem={({ item, index }) => (
        <View style={styles.bidRow}>
          <View>
            <AppText variant="bodyStrong">
              {index === 0 ? '● ' : ''}
              {formatTry(item.amount)}
            </AppText>
            <AppText variant="caption">
              {item.bidderName}
              {item.source === 'proxy' ? ' · Oto' : ''}
            </AppText>
          </View>
          <AppText variant="caption">{formatClock(item.createdAt)}</AppText>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.canvas },
  photo: { width: '100%', height: 200, borderRadius: 10 },
  photoPlaceholder: {
    height: 160,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  timer: {
    fontFamily: 'SourceSans3_700Bold',
    fontSize: 28,
    marginTop: 4,
  },
  price: {
    fontFamily: 'SourceSans3_700Bold',
    fontSize: 28,
    color: colors.bid,
    marginTop: 4,
  },
  row: { flexDirection: 'row', gap: 8 },
  bidRow: {
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
