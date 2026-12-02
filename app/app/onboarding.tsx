import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { AppText, Field, PrimaryButton, SecondaryButton, Surface } from '../src/components/ui';
import { getSession } from '../src/lib/session';
import { updateProfile } from '../src/repository/usersRepo';
import type { UserRole } from '../src/types';
import { colors, spacing } from '../src/theme';

export default function OnboardingScreen() {
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('both');
  const [busy, setBusy] = useState(false);

  async function onSave() {
    if (name.trim().length < 2) {
      Alert.alert('İsim gerekli', 'En az 2 karakter girin.');
      return;
    }
    setBusy(true);
    try {
      const session = await getSession();
      if (!session.userId) {
        router.replace('/auth');
        return;
      }
      await updateProfile({ userId: session.userId, fullName: name, role });
      router.replace('/(tabs)');
    } catch (e) {
      Alert.alert('Hata', e instanceof Error ? e.message : 'Kaydedilemedi');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.wrap}>
      <AppText variant="title">Seni tanıyalım</AppText>
      <AppText variant="caption" style={styles.lead}>
        Rolünü seç; ister satıcı ister alıcı olarak devam edebilirsin.
      </AppText>

      <Surface style={{ gap: spacing.md }}>
        <Field label="Görünen ad" value={name} onChangeText={setName} placeholder="Ad Soyad" />
        <AppText variant="label">Rol</AppText>
        <View style={styles.roles}>
          {(
            [
              ['buyer', 'Alıcı'],
              ['seller', 'Satıcı'],
              ['both', 'İkisi'],
            ] as const
          ).map(([id, label]) => (
            <SecondaryButton
              key={id}
              label={label}
              selected={role === id}
              onPress={() => setRole(id)}
            />
          ))}
        </View>
        <PrimaryButton
          label={busy ? 'Kaydediliyor…' : 'Devam'}
          onPress={onSave}
          disabled={busy}
          tone="live"
        />
      </Surface>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.canvas, padding: spacing.lg, gap: spacing.md },
  lead: { color: colors.muted },
  roles: { gap: spacing.sm },
});
