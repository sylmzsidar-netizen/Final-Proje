import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../src/components/ui';
import { formatTry } from '../../src/lib/money';
import { getSession } from '../../src/lib/session';
import { listMyBids } from '../../src/repository/bidsRepo';
import {
  statusLabel,
  subscribeToAuctionChanges,
  unsubscribe,
} from '../../src/repository/auctionsRepo';
import type { AuctionStatus } from '../../src/types';
import { colors, radii, spacing } from '../../src/theme';

type Row = {
  bid_id: string;
  amount: number;
  created_at: number;
  auction_id: string;
  title: string;
  status: string;
  current_price: number;
  ends_at: number;
};

export default function MyBidsScreen() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loadError, setLoadError] = useState(false);

  const load = useCallback(async () => {
    try {
      const session = await getSession();
      if (!session.userId) return;
      const data = await listMyBids(session.userId);
      setRows(data as Row[]);
      setLoadError(false);
    } catch {
      setLoadError(true);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  useEffect(() => {
    const channel = subscribeToAuctionChanges(() => load());
    return () => unsubscribe(channel);
  }, [load]);

  return (
    <View style={styles.wrap}>
      {loadError ? (
        <AppText variant="caption" style={{ color: colors.danger, paddingHorizontal: spacing.md, paddingTop: spacing.sm }}>
          Bağlantı yok — son bilinen teklifler gösteriliyor.
        </AppText>
      ) : null}
      <FlatList
        data={rows}
        keyExtractor={(item) => item.bid_id}
        ListEmptyComponent={
          <AppText variant="caption" style={{ textAlign: 'center', marginTop: 40 }}>
            Henüz teklif yok. Keşfet’ten bir müzayede seç.
          </AppText>
        }
        contentContainerStyle={{ padding: spacing.md }}
        renderItem={({ item }) => {
          const leading = item.amount >= item.current_price && item.status === 'active';
          return (
            <Pressable
              style={styles.card}
              onPress={() => router.push(`/auction/${item.auction_id}`)}
            >
              <AppText variant="bodyStrong">{item.title}</AppText>
              <AppText variant="caption" style={{ marginTop: 4 }}>
                Teklifin: {formatTry(item.amount)} · Güncel: {formatTry(item.current_price)}
              </AppText>
              <AppText
                variant="caption"
                style={{
                  marginTop: 6,
                  color: leading ? colors.live : colors.danger,
                }}
              >
                {item.status === 'active'
                  ? leading
                    ? 'Öndesiniz'
                    : 'Geçildiniz'
                  : statusLabel(item.status as AuctionStatus)}
              </AppText>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.canvas },
  card: {
    backgroundColor: colors.white,
    borderRadius: radii.sm,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderLeftWidth: 4,
    borderLeftColor: colors.live,
  },
});
