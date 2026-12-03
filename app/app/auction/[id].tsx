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
import { formatCountdown, formatTry } from '../../src/lib/money';
import { getSession } from '../../src/lib/session';
import { getAuction, statusLabel } from '../../src/repository/auctionsRepo';
import { listBids, placeBid } from '../../src/repository/bidsRepo';
import type { Auction, BidView } from '../../src/types';
import { colors, spacing } from '../../src/theme';

export default function AuctionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [auction, setAuction] = useState<Auction | null>(null);
  const [bids, setBids] = useState<BidView[]>([]);
  const [now, setNow] = useState(Date.now());
  const [userId, setUserId] = useState<string | null>(null);
  const [custom, setCustom] = useState('');
  const [busy, setBusy] = useState(false);

  const reload = useCallback(async () => {
    if (!id) return;
    const a = await getAuction(id);
    setAuction(a);
    setBids(await listBids(id));
  }, [id]);

  useEffect(() => {
    getSession().then((s) => setUserId(s.userId));
    reload();
  }, [reload]);

  useEffect(() => {
    const t = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    // Veriyi 5 saniyede bir yenile; saniyelik sorgu sunucuyu gereksiz yorar.
    const r = setInterval(() => {
      reload();
    }, 5000);
    return () => {
      clearInterval(t);
      clearInterval(r);
    };
  }, [reload]);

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
                Alert.alert('Teklif alınamadı', result.reason);
              } else if ('queued' in result && result.queued) {
                Alert.alert(
                  'Çevrimdışı',
                  'Teklif kuyruğa alındı; ağ gelince gönderilecek.',
                );
              } else if ('extended' in result && result.extended) {
                Alert.alert('Süre uzadı', 'Son 2 dakikada teklif — süre 2 dk uzatıldı.');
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

  if (!auction) {
    return (
      <View style={styles.wrap}>
        <AppText>Yükleniyor…</AppText>
      </View>
    );
  }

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
            Min artış {formatTry(auction.minIncrement)} · Uzatma {auction.extensionCount}/30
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
                  if (!Number.isFinite(n)) {
                    Alert.alert('Tutar', 'Geçerli bir sayı girin.');
                    return;
                  }
                  submitBid(n);
                }}
                disabled={busy}
              />
            </Surface>
          ) : null}

          {auction.status === 'ended_winner' ? (
            <Surface>
              <AppText variant="headline">Müzayede bitti</AppText>
              <AppText variant="caption">
                Kazanan teklif: {formatTry(auction.currentPrice)} (ödeme sistemi yakında)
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
          <AppText variant="bodyStrong">
            {index === 0 ? '● ' : ''}
            {formatTry(item.amount)}
          </AppText>
          <AppText variant="caption">{item.bidderName}</AppText>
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
