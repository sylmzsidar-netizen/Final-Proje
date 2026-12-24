import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { AuctionCard } from '../../src/components/AuctionCard';
import { AppText, FilterChip } from '../../src/components/ui';
import { CATEGORIES } from '../../src/data/categories';
import {
  listAuctions,
  subscribeToAuctionChanges,
  unsubscribe,
} from '../../src/repository/auctionsRepo';
import type { AuctionCategory, AuctionWithSeller } from '../../src/types';
import { colors, spacing } from '../../src/theme';

type Filter = 'all' | 'ending' | AuctionCategory;

export default function DiscoverScreen() {
  const [filter, setFilter] = useState<Filter>('all');
  const [items, setItems] = useState<AuctionWithSeller[]>([]);
  const [now, setNow] = useState(Date.now());
  const [loadError, setLoadError] = useState(false);
  const seqRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async () => {
    const seq = ++seqRef.current;
    try {
      const rows = await listAuctions(filter);
      if (seq !== seqRef.current) return;
      setItems(rows);
      setLoadError(false);
    } catch {
      if (seq !== seqRef.current) return;
      // Ağ hatasında eldeki liste korunur; uygulama çökmez.
      setLoadError(true);
    }
  }, [filter]);

  const scheduleLoad = useCallback(() => {
    if (timerRef.current) return;
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      load();
    }, 300);
  }, [load]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  useEffect(() => {
    const t = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    // Anlık fiyat değişimi Realtime ile gelir; yedek yenileme 20 sn.
    const r = setInterval(() => {
      load();
    }, 20000);
    return () => {
      clearInterval(t);
      clearInterval(r);
    };
  }, [load]);

  // Gerçek zamanlı fiyat ve durum güncellemeleri (Keşfet listesi — 300 ms birleştirilmiş).
  useEffect(() => {
    const channel = subscribeToAuctionChanges(() => scheduleLoad());
    return () => unsubscribe(channel);
  }, [scheduleLoad]);

  return (
    <View style={styles.wrap}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View>
            {loadError ? (
              <AppText variant="caption" style={{ color: colors.danger, marginBottom: 8 }}>
                Bağlantı yok — son bilinen ilanlar gösteriliyor.
              </AppText>
            ) : null}
            <View style={styles.filters}>
              {CATEGORIES.map((c) => (
                <FilterChip
                  key={c.id}
                  label={c.label}
                  selected={filter === c.id}
                  onPress={() => setFilter(c.id)}
                />
              ))}
            </View>
          </View>
        }
        ListEmptyComponent={
          <AppText variant="caption" style={{ textAlign: 'center', marginTop: 40 }}>
            Henüz müzayede yok. Oluştur sekmesinden ekle.
          </AppText>
        }
        renderItem={({ item }) => (
          <AuctionCard
            item={item}
            now={now}
            onPress={() => router.push(`/auction/${item.id}`)}
          />
        )}
        contentContainerStyle={{ padding: spacing.md, paddingBottom: 40 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.canvas },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: spacing.md,
  },
});
