import { Pressable, StyleSheet, View } from 'react-native';
import { formatCountdown, formatTry } from '../lib/money';
import type { AuctionWithSeller } from '../types';
import { statusLabel } from '../repository/auctionsRepo';
import { colors, radii, spacing, touch } from '../theme';
import { AppText, Badge } from './ui';

export function AuctionCard({
  item,
  now,
  onPress,
}: {
  item: AuctionWithSeller;
  now: number;
  onPress: () => void;
}) {
  const msLeft = item.endsAt - now;
  const ending = item.status === 'active' && msLeft <= 15 * 60 * 1000;
  const stripe =
    item.status !== 'active' ? colors.muted : ending ? colors.ending : colors.live;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.title}, ${formatTry(item.currentPrice)}`}
      onPress={onPress}
      style={[styles.card, { borderLeftColor: stripe }]}
    >
      <View style={styles.top}>
        <AppText variant="bodyStrong" numberOfLines={1} style={{ flex: 1 }}>
          {item.title}
        </AppText>
        <Badge
          label={item.status === 'active' ? (ending ? 'Bitiyor' : 'Aktif') : statusLabel(item.status)}
          tone={item.status !== 'active' ? 'muted' : ending ? 'ending' : 'live'}
        />
      </View>
      <AppText variant="caption" style={{ marginTop: 4 }}>
        {item.sellerName} · {item.bidCount} teklif
      </AppText>
      <View style={styles.bottom}>
        <AppText style={styles.price}>{formatTry(item.currentPrice)}</AppText>
        {item.status === 'active' ? (
          <AppText variant="caption" style={{ color: ending ? colors.ending : colors.muted }}>
            {formatCountdown(msLeft)}
          </AppText>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: touch.min + 24,
    backgroundColor: colors.white,
    borderLeftWidth: 4,
    borderRadius: radii.sm,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bottom: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontFamily: 'SourceSans3_700Bold',
    fontSize: 18,
    color: colors.bid,
  },
});
