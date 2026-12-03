import { supabase } from './supabase';

export function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

export function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(value));
}

export const MIN_PASSWORD_LENGTH = 6;

/** Supabase hata mesajlarını Türkçeye çevir */
function toTurkishError(error: { message?: string } | null): Error {
  const msg = (error?.message ?? '').toLowerCase();
  if (msg.includes('invalid login credentials')) {
    return new Error('E-posta veya şifre hatalı.');
  }
  if (msg.includes('already registered') || msg.includes('already exists')) {
    return new Error('Bu e-posta ile zaten bir hesap var. Giriş yap sekmesini kullanın.');
  }
  if (msg.includes('password') && (msg.includes('at least') || msg.includes('short'))) {
    return new Error(`Şifre en az ${MIN_PASSWORD_LENGTH} karakter olmalı.`);
  }
  if (msg.includes('email not confirmed')) {
    return new Error('E-posta adresi henüz onaylanmamış.');
  }
  if (msg.includes('rate limit')) {
    return new Error('Çok fazla deneme yapıldı. Biraz bekleyip tekrar deneyin.');
  }
  if (msg.includes('network') || msg.includes('fetch')) {
    return new Error('Sunucuya bağlanılamadı. İnternet bağlantınızı kontrol edin.');
  }
  return new Error(error?.message || 'Bir hata oluştu. Lütfen tekrar deneyin.');
}

/** E-posta ve şifre ile giriş yap */
export async function signInWithEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: normalizeEmail(email),
    password,
  });
  if (error) throw toTurkishError(error);
  return data.user;
}

/** E-posta ve şifre ile yeni hesap oluştur */
export async function signUpWithEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({
    email: normalizeEmail(email),
    password,
  });
  if (error) throw toTurkishError(error);
  if (!data.session) {
    // Supabase'de "Confirm email" açıksa oturum hemen açılmaz
    throw new Error(
      'Hesap oluşturuldu ama oturum açılamadı. Supabase ayarlarında e-posta onayı kapalı olmalı.',
    );
  }
  return data.user;
}

/** Mevcut oturumu kapat */
export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

/** Giriş yapmış kullanıcıyı al */
export async function getCurrentUser() {
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}
