import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { AuctionCard } from '../../src/components/AuctionCard';
import { AppText, FilterChip } from '../../src/components/ui';
import { CATEGORIES } from '../../src/data/categories';
import { listAuctions } from '../../src/repository/auctionsRepo';
import type { AuctionCategory, AuctionWithSeller } from '../../src/types';
import { colors, spacing } from '../../src/theme';

type Filter = 'all' | 'ending' | AuctionCategory;

export default function DiscoverScreen() {
  const [filter, setFilter] = useState<Filter>('all');
  const [items, setItems] = useState<AuctionWithSeller[]>([]);
  const [now, setNow] = useState(Date.now());

  const load = useCallback(async () => {
    const rows = await listAuctions(filter);
    setItems(rows);
  }, [filter]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  useEffect(() => {
    const t = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    // Veriyi 5 saniyede bir yenile; saniyelik sorgu sunucuyu gereksiz yorar.
    const r = setInterval(() => {
      load();
    }, 5000);
    return () => {
      clearInterval(t);
      clearInterval(r);
    };
  }, [load]);

  return (
    <View style={styles.wrap}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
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
