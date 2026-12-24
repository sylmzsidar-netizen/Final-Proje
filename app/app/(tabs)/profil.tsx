import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { AppText, Badge, PrimaryButton, Surface } from '../../src/components/ui';
import { clearSession, getSession } from '../../src/lib/session';
import { isOnline } from '../../src/lib/network';
import { countPendingBids, flushPendingBids } from '../../src/repository/bidsRepo';
import { getUserById } from '../../src/repository/usersRepo';
import type { User } from '../../src/types';
import { colors, spacing } from '../../src/theme';

export default function ProfileScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [pending, setPending] = useState(0);
  const [online, setOnline] = useState(true);

  const load = useCallback(async () => {
    try {
      const session = await getSession();
      if (!session.userId) {
        router.replace('/auth');
        return;
      }
      const net = await isOnline();
      setOnline(net);
      setPending(await countPendingBids());
      const u = await getUserById(session.userId);
      if (u) setUser(u);
      if (net) {
        const result = await flushPendingBids(session.userId);
        if (result.flushed > 0 || result.dropped > 0) {
          setPending(await countPendingBids());
          const parts: string[] = [];
          if (result.flushed > 0) parts.push(`${result.flushed} teklif gönderildi.`);
          if (result.dropped > 0) {
            parts.push(`${result.dropped} teklif kabul edilmedi: ${result.reasons[0]}`);
          }
          Alert.alert('Çevrimdışı kuyruk', parts.join('\n'));
        }
      }
    } catch {
      setOnline(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function onLogout() {
    await clearSession();
    router.replace('/');
  }

  const isVerified = (user?.verificationLevel ?? 0) >= 2;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.wrap}
    >
      <Surface style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <AppText variant="title" style={{ flex: 1 }}>
            {user?.fullName ?? '…'}
          </AppText>
          <Badge
            label={isVerified ? 'Seviye 2 · @alparslan + OTP' : 'Seviye 1 · E-posta'}
            tone={isVerified ? 'live' : 'muted'}
          />
        </View>
        <AppText variant="caption">
          Rol: {user?.role ?? '—'} · Doğrulama seviyesi {user?.verificationLevel ?? 0}
        </AppText>
        <AppText variant="bodyStrong">İtibar / güven skoru: {user?.trustScore ?? 100}/100</AppText>
        <AppText variant="caption">İhlal puanı: {user?.violationScore ?? 0}</AppText>
      </Surface>

      <Surface style={{ gap: spacing.sm, marginTop: spacing.md }}>
        <AppText variant="headline">Güven ve Fiziksel Güvenlik Korumaları</AppText>
        <AppText variant="caption">
          ● Gerçek kişi doğrulama: Yeni kayıtlarda @alparslan.edu.tr + telefon OTP + tek kişi = tek hesap.
        </AppText>
        <AppText variant="caption">
          ● Shill bidding koruması: Sunucuda seller_id kontrolü + aynı cihazdan ikinci hesapla teklif engeli.
        </AppText>
        <AppText variant="caption">
          ● Teslim &amp; fiziksel güvenlik: Kamuya açık kampüs teslim noktası, 6 haneli teslim kanıtı, buluşma paylaşımı ve 112 acil durum butonu.
        </AppText>
      </Surface>

      <Surface style={{ gap: spacing.sm, marginTop: spacing.md }}>
        <AppText variant="headline">Kişisel kısıt · Canlı tutarlılık</AppText>
        <AppText variant="caption">
          Gerçek zamanlı teklif (Supabase Realtime) · Eş zamanlı çakışma kilidi (FOR UPDATE) · Sunucu zaman damgası ve mükerrer teklif engeli aktif.
        </AppText>
        <AppText variant="caption">
          Ağ: {online ? 'Çevrimiçi' : 'Çevrimdışı'} · Bekleyen çevrimdışı teklif: {pending}
        </AppText>
        <PrimaryButton label="Kuyruğu şimdi dene" onPress={load} tone="live" />
      </Surface>

      <Surface style={{ gap: spacing.sm, marginTop: spacing.md }}>
        <AppText variant="headline">Instagram</AppText>
        <AppText variant="caption">
          Professional hesap OAuth bağlantısı Faz 2 / Meta App Review sonrası. Scraping yok.
        </AppText>
        <PrimaryButton
          label="Instagram bağla (yakında)"
          onPress={() =>
            Alert.alert('Yakında', 'Instagram bağlantısı yakında eklenecek.')
          }
        />
      </Surface>

      <View style={{ marginTop: spacing.lg }}>
        <PrimaryButton label="Çıkış yap" onPress={onLogout} tone="danger" />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.canvas },
  wrap: { padding: spacing.md, paddingBottom: 48 },
});
