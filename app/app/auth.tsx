import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { AppText, Field, PrimaryButton, SecondaryButton, Surface } from '../src/components/ui';
import {
  MIN_PASSWORD_LENGTH,
  isValidEmail,
  normalizeEmail,
  signInWithEmail,
  signUpWithEmail,
} from '../src/lib/auth';
import { updateSession } from '../src/lib/session';
import { findOrCreateByContact, needsOnboarding } from '../src/repository/usersRepo';
import { colors, spacing } from '../src/theme';

type Mode = 'login' | 'register';

export default function AuthScreen() {
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordAgain, setPasswordAgain] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit() {
    if (!isValidEmail(email)) {
      Alert.alert('Geçersiz e-posta', 'Geçerli bir e-posta adresi girin.');
      return;
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      Alert.alert('Şifre çok kısa', `Şifre en az ${MIN_PASSWORD_LENGTH} karakter olmalı.`);
      return;
    }
    if (mode === 'register' && password !== passwordAgain) {
      Alert.alert('Şifreler eşleşmiyor', 'Lütfen iki şifreyi de aynı girin.');
      return;
    }

    setBusy(true);
    try {
      const normalized = normalizeEmail(email);
      const authUser =
        mode === 'login'
          ? await signInWithEmail(normalized, password)
          : await signUpWithEmail(normalized, password);
      if (!authUser) throw new Error('Kullanıcı doğrulanamadı');

      const user = await findOrCreateByContact({ contact: normalized, isEmail: true });
      await updateSession({ userId: user.id, pendingContact: null });
      router.replace(needsOnboarding(user) ? '/onboarding' : '/');
    } catch (e) {
      Alert.alert(
        mode === 'login' ? 'Giriş başarısız' : 'Kayıt başarısız',
        e instanceof Error ? e.message : 'Lütfen tekrar deneyin.',
      );
    } finally {
      setBusy(false);
    }
  }

  const isLogin = mode === 'login';

  return (
    <View style={styles.wrap}>
      <AppText variant="title" style={{ marginBottom: spacing.sm }}>
        {isLogin ? 'Giriş yap' : 'Hesap oluştur'}
      </AppText>
      <AppText variant="caption" style={styles.lead}>
        Teklif vermek ve müzayede açmak için e-posta adresin ve şifrenle devam et.
      </AppText>

      <View style={styles.tabs}>
        <View style={{ flex: 1 }}>
          <SecondaryButton label="Giriş yap" selected={isLogin} onPress={() => setMode('login')} />
        </View>
        <View style={{ flex: 1 }}>
          <SecondaryButton
            label="Kayıt ol"
            selected={!isLogin}
            onPress={() => setMode('register')}
          />
        </View>
      </View>

      <Surface style={styles.card}>
        <Field
          label="E-posta"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="emailAddress"
          placeholder="ornek@mail.com"
          returnKeyType="next"
        />
        <Field
          label="Şifre"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          textContentType={isLogin ? 'password' : 'newPassword'}
          placeholder={`En az ${MIN_PASSWORD_LENGTH} karakter`}
          returnKeyType={isLogin ? 'done' : 'next'}
          onSubmitEditing={isLogin ? onSubmit : undefined}
        />
        {!isLogin ? (
          <Field
            label="Şifre (tekrar)"
            value={passwordAgain}
            onChangeText={setPasswordAgain}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="newPassword"
            placeholder="Şifreni tekrar gir"
            returnKeyType="done"
            onSubmitEditing={onSubmit}
          />
        ) : null}
        <PrimaryButton
          label={
            busy
              ? isLogin
                ? 'Giriş yapılıyor…'
                : 'Hesap oluşturuluyor…'
              : isLogin
                ? 'Giriş yap'
                : 'Hesap oluştur'
          }
          onPress={onSubmit}
          disabled={busy}
          tone="live"
        />
      </Surface>

      <AppText variant="caption" style={styles.switchHint}>
        {isLogin ? 'Hesabın yok mu? Yukarıdan "Kayıt ol" seç.' : 'Zaten hesabın var mı? "Giriş yap" seç.'}
      </AppText>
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
  tabs: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  card: { gap: spacing.md },
  switchHint: { marginTop: spacing.md, textAlign: 'center', color: colors.mutedSoft },
});
