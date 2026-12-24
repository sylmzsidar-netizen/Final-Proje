import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { AppText, Field, PrimaryButton, SecondaryButton, Surface } from '../src/components/ui';
import {
  MIN_PASSWORD_LENGTH,
  isValidEmail,
  normalizeEmail,
  signInWithEmail,
  signUpWithEmail,
} from '../src/lib/auth';
import { updateSession } from '../src/lib/session';
import {
  generateOtpCode,
  isAlparslanEmail,
  isPhoneRegisteredLocally,
  normalizeTurkishPhone,
  registerVerifiedPhone,
} from '../src/lib/trustSafety';
import { findOrCreateByContact, needsOnboarding } from '../src/repository/usersRepo';
import { colors, spacing } from '../src/theme';

type Mode = 'login' | 'register';

export default function AuthScreen() {
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordAgain, setPasswordAgain] = useState('');
  const [phone, setPhone] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [sentOtp, setSentOtp] = useState<string | null>(null);
  const [otpExpiresAt, setOtpExpiresAt] = useState<number>(0);
  const [otpAttempts, setOtpAttempts] = useState(0);
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [verifiedPhone, setVerifiedPhone] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function resetOtpState() {
    setSentOtp(null);
    setOtpInput('');
    setOtpAttempts(0);
    setOtpExpiresAt(0);
    setPhoneVerified(false);
    setVerifiedPhone(null);
  }

  async function onSendOtp() {
    const normalized = normalizeEmail(email);
    if (!isAlparslanEmail(normalized)) {
      Alert.alert(
        'Kurumsal e-posta gerekli',
        'Kayıt olmak için yalnızca @alparslan.edu.tr veya @ogr.alparslan.edu.tr uzantılı üniversite e-posta adresi kullanılabilir.',
      );
      return;
    }
    const normPhone = normalizeTurkishPhone(phone);
    if (!normPhone) {
      Alert.alert(
        'Geçersiz telefon',
        'Lütfen 05XX XXX XX XX biçiminde geçerli bir Türkiye cep telefonu numarası girin.',
      );
      return;
    }
    const duplicate = await isPhoneRegisteredLocally(normPhone, normalized);
    if (duplicate) {
      Alert.alert(
        'Mükerrer hesap engellendi',
        'Bu telefon numarası zaten başka bir hesapta doğrulanmış. Tek kişi = tek hesap kuralı gereği yeni hesap açılamaz.',
      );
      return;
    }

    const code = generateOtpCode();
    setSentOtp(code);
    setOtpExpiresAt(Date.now() + 180 * 1000);
    setOtpAttempts(0);
    setOtpInput('');
    setPhoneVerified(false);
    setVerifiedPhone(null);

    Alert.alert(
      'OTP doğrulama kodu gönderildi',
      `Uygulama içi doğrulama kodunuz: ${code}\n\n(Geçerlilik: 180 saniye · Demo SMS simülasyonu)`,
    );
  }

  function onVerifyOtp() {
    if (!sentOtp) {
      Alert.alert('Kod gerekli', 'Önce "OTP kodu gönder" butonuna basın.');
      return;
    }
    if (Date.now() > otpExpiresAt) {
      resetOtpState();
      Alert.alert('Süre doldu', 'OTP kodunun süresi doldu. Lütfen yeni kod isteyin.');
      return;
    }
    if (otpAttempts >= 3) {
      resetOtpState();
      Alert.alert('Çok fazla deneme', '3 yanlış deneme yapıldı. Lütfen yeni kod isteyin.');
      return;
    }
    if (otpInput.trim() !== sentOtp) {
      setOtpAttempts((prev) => prev + 1);
      Alert.alert('Hatalı kod', `Doğrulama kodu eşleşmedi. Kalan deneme: ${2 - otpAttempts}`);
      return;
    }
    const normPhone = normalizeTurkishPhone(phone);
    setPhoneVerified(true);
    setVerifiedPhone(normPhone);
    Alert.alert('Telefon doğrulandı', `${normPhone} numarası başarıyla doğrulandı.`);
  }

  async function onSubmit() {
    const normalized = normalizeEmail(email);
    if (!isValidEmail(normalized)) {
      Alert.alert('Geçersiz e-posta', 'Geçerli bir e-posta adresi girin.');
      return;
    }
    if (mode === 'register' && !isAlparslanEmail(normalized)) {
      Alert.alert(
        'Kurumsal e-posta gerekli',
        'Yeni kayıtlar yalnızca @alparslan.edu.tr veya @ogr.alparslan.edu.tr adresi ile açılabilir.',
      );
      return;
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      Alert.alert('Şifre çok kısa', `Şifre en az ${MIN_PASSWORD_LENGTH} karakter olmalı.`);
      return;
    }
    if (mode === 'register') {
      if (password !== passwordAgain) {
        Alert.alert('Şifreler eşleşmiyor', 'Lütfen iki şifreyi de aynı girin.');
        return;
      }
      if (!phoneVerified || !verifiedPhone) {
        Alert.alert(
          'Telefon OTP doğrulaması gerekli',
          'Sahte ve mükerrer hesapları önlemek için lütfen cep telefonunuzu 6 haneli OTP kodu ile doğrulayın.',
        );
        return;
      }
      const duplicate = await isPhoneRegisteredLocally(verifiedPhone, normalized);
      if (duplicate) {
        Alert.alert(
          'Mükerrer hesap engellendi',
          'Bu telefon numarası başka bir hesapta zaten kayıtlı (tek kişi = tek hesap).',
        );
        return;
      }
    }

    setBusy(true);
    try {
      const authUser =
        mode === 'login'
          ? await signInWithEmail(normalized, password)
          : await signUpWithEmail(normalized, password);
      if (!authUser) throw new Error('Kullanıcı doğrulanamadı');

      const user = await findOrCreateByContact({
        contact: normalized,
        isEmail: true,
        phone: mode === 'register' ? verifiedPhone : undefined,
        verificationLevel: mode === 'register' ? 2 : 1,
      });
      if (mode === 'register' && verifiedPhone) {
        await registerVerifiedPhone(verifiedPhone, normalized);
      }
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
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.wrap}
      keyboardShouldPersistTaps="handled"
    >
      <AppText variant="title" style={{ marginBottom: spacing.sm }}>
        {isLogin ? 'Giriş yap' : 'Doğrulanmış hesap oluştur'}
      </AppText>
      <AppText variant="caption" style={styles.lead}>
        {isLogin
          ? 'Teklif vermek ve müzayede açmak için e-posta adresin ve şifrenle devam et.'
          : 'Müzayede güvenliği için yeni kayıtlarda @alparslan.edu.tr e-postası ve telefon OTP doğrulaması zorunludur.'}
      </AppText>

      <View style={styles.tabs}>
        <View style={{ flex: 1 }}>
          <SecondaryButton
            label="Giriş yap"
            selected={isLogin}
            onPress={() => {
              setMode('login');
              resetOtpState();
            }}
          />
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
          label={isLogin ? 'E-posta' : 'Üniversite e-postası (@alparslan.edu.tr)'}
          value={email}
          onChangeText={(t) => {
            setEmail(t);
            if (!isLogin) resetOtpState();
          }}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="emailAddress"
          placeholder={isLogin ? 'ornek@mail.com' : 'ad.soyad@alparslan.edu.tr'}
          returnKeyType="next"
        />

        {!isLogin ? (
          <View style={{ gap: spacing.sm }}>
            <Field
              label="Cep telefonu (OTP doğrulama)"
              value={phone}
              onChangeText={(t) => {
                setPhone(t);
                if (phoneVerified || sentOtp) resetOtpState();
              }}
              keyboardType="phone-pad"
              placeholder="05XX XXX XX XX"
            />
            {phoneVerified ? (
              <AppText variant="caption" style={{ color: colors.live }}>
                ● Telefon doğrulandı: {verifiedPhone} (Seviye 2)
              </AppText>
            ) : (
              <SecondaryButton
                label={sentOtp ? 'OTP kodunu yenile' : 'OTP kodu gönder'}
                onPress={onSendOtp}
                disabled={busy}
              />
            )}
            {sentOtp && !phoneVerified ? (
              <View style={{ gap: spacing.sm }}>
                <Field
                  label="Doğrulama kodu (6 hane)"
                  value={otpInput}
                  onChangeText={setOtpInput}
                  keyboardType="number-pad"
                  maxLength={6}
                  placeholder="123456"
                />
                <SecondaryButton label="Telefonu doğrula" onPress={onVerifyOtp} disabled={busy} />
              </View>
            ) : null}
          </View>
        ) : null}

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

      {!isLogin ? (
        <AppText variant="caption" style={styles.securityNote}>
          Tek kişi = tek hesap: @alparslan.edu.tr e-postası ve telefon OTP doğrulaması sahte hesap ve yapay fiyat şişirmeyi (shill bidding) engeller.
        </AppText>
      ) : null}

      <AppText variant="caption" style={styles.switchHint}>
        {isLogin ? 'Hesabın yok mu? Yukarıdan "Kayıt ol" seç.' : 'Zaten hesabın var mı? "Giriş yap" seç.'}
      </AppText>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.canvas },
  wrap: {
    padding: spacing.lg,
    paddingBottom: 48,
  },
  lead: { marginBottom: spacing.lg, color: colors.muted },
  tabs: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  card: { gap: spacing.md },
  securityNote: { marginTop: spacing.md, textAlign: 'center', color: colors.muted },
  switchHint: { marginTop: spacing.sm, textAlign: 'center', color: colors.mutedSoft },
});
