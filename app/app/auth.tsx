import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { AppText, Field, PrimaryButton, Surface } from '../src/components/ui';
import {
  DEMO_OTP,
  isValidContact,
  looksLikeEmail,
  normalizeContact,
  verifyDemoOtp,
} from '../src/lib/auth';
import { updateSession } from '../src/lib/session';
import { findOrCreateByContact, needsOnboarding } from '../src/repository/usersRepo';
import { seedIfEmpty } from '../src/repository/auctionsRepo';
import { colors, spacing } from '../src/theme';

type Step = 'contact' | 'otp';

export default function AuthScreen() {
  const [step, setStep] = useState<Step>('contact');
  const [contact, setContact] = useState('');
  const [otp, setOtp] = useState('');
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  async function onSendCode() {
    if (!isValidContact(contact)) {
      Alert.alert('Geçersiz bilgi', 'Geçerli bir e-posta veya telefon girin.');
      return;
    }
    setBusy(true);
    try {
      const normalized = normalizeContact(contact);
      await updateSession({ pendingContact: normalized, userId: null });
      setStep('otp');
      setHint(`Demo kod: ${DEMO_OTP}`);
    } finally {
      setBusy(false);
    }
  }

  async function onVerify() {
    if (!verifyDemoOtp(otp)) {
      Alert.alert('Kod hatalı', `Demo doğrulama kodu ${DEMO_OTP} olmalı.`);
      return;
    }
    setBusy(true);
    try {
      const normalized = normalizeContact(contact);
      const isEmail = looksLikeEmail(normalized);
      const user = await findOrCreateByContact({ contact: normalized, isEmail });
      await seedIfEmpty(user.id);
      await updateSession({ userId: user.id, pendingContact: null });
      router.replace(needsOnboarding(user) ? '/onboarding' : '/');
    } catch (e) {
      Alert.alert('Hata', e instanceof Error ? e.message : 'Giriş başarısız');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.wrap}>
      <AppText variant="title" style={{ marginBottom: spacing.sm }}>
        Hesap doğrulama
      </AppText>
      <AppText variant="caption" style={styles.lead}>
        Teklif vermek için telefon veya e-posta ile giriş yapın. Markada Instagram adı yoktur.
      </AppText>

      <Surface style={styles.card}>
        {step === 'contact' ? (
          <>
            <Field
              label="E-posta veya telefon"
              value={contact}
              onChangeText={setContact}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              placeholder="ornek@mail.com veya 05xx"
              returnKeyType="done"
              onSubmitEditing={onSendCode}
            />
            <PrimaryButton
              label={busy ? 'Gönderiliyor…' : 'Doğrulama kodu gönder'}
              onPress={onSendCode}
              disabled={busy}
            />
          </>
        ) : (
          <>
            <Field
              label="Doğrulama kodu"
              value={otp}
              onChangeText={setOtp}
              keyboardType="number-pad"
              placeholder="6 haneli kod"
              returnKeyType="done"
              onSubmitEditing={onVerify}
            />
            {hint ? (
              <AppText variant="caption" style={{ color: colors.live }}>
                {hint}
              </AppText>
            ) : null}
            <PrimaryButton
              label={busy ? 'Doğrulanıyor…' : 'Doğrula'}
              onPress={onVerify}
              disabled={busy}
              tone="live"
            />
            <PrimaryButton label="Geri" onPress={() => setStep('contact')} />
          </>
        )}
      </Surface>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: colors.canvas,
    padding: spacing.lg,
  },
  lead: { marginBottom: spacing.lg, color: colors.muted },
  card: { gap: spacing.md },
});
