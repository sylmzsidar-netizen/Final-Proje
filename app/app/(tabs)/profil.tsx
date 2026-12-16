import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { AppText, PrimaryButton, Surface } from '../../src/components/ui';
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
    const session = await getSession();
    if (!session.userId) {
      router.replace('/auth');
      return;
    }
    const u = await getUserById(session.userId);
    setUser(u);
    setPending(await countPendingBids());
    setOnline(await isOnline());
    if (u && (await isOnline())) {
      const result = await flushPendingBids(u.id);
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

  return (
    <View style={styles.wrap}>
      <Surface style={{ gap: spacing.sm }}>
        <AppText variant="title">{user?.fullName ?? '…'}</AppText>
        <AppText variant="caption">
          Rol: {user?.role ?? '—'} · Doğrulama seviyesi {user?.verificationLevel ?? 0}
        </AppText>
        <AppText variant="bodyStrong">Güven skoru: {user?.trustScore ?? 100}</AppText>
        <AppText variant="caption">İhlal puanı: {user?.violationScore ?? 0}</AppText>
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
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.canvas, padding: spacing.md },
});
