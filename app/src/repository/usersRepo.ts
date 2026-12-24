import { supabase } from '../lib/supabase';
import type { User, UserRole } from '../types';

// E-posta ve telefon başka kullanıcılara açık olmasın diye API'den okunmuyor (Supabase sütun izinleri).
const PROFILE_COLUMNS = 'id, full_name, role, verification_level, trust_score, violation_score, created_at';

function mapProfile(row: any): User {
  return {
    id: row.id,
    email: row.email ?? null,
    phone: row.phone ?? null,
    fullName: row.full_name,
    role: row.role as UserRole,
    verificationLevel: row.verification_level as User['verificationLevel'],
    trustScore: row.trust_score,
    violationScore: row.violation_score,
    createdAt: row.created_at,
  };
}

export async function getUserById(id: string): Promise<User | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', id)
    .single();

  if (error || !data) return null;
  return mapProfile(data);
}

export async function findOrCreateByContact(input: {
  contact: string;
  isEmail: boolean;
  phone?: string | null;
  verificationLevel?: 0 | 1 | 2;
}): Promise<User> {
  const { data: authUser } = await supabase.auth.getUser();
  if (!authUser?.user) throw new Error('Oturum bulunamadı');

  const { data: existing } = await supabase
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', authUser.user.id)
    .single();

  if (existing) return mapProfile(existing);

  const insertRow: any = {
    id: authUser.user.id,
    full_name: 'Kullanıcı',
    role: 'buyer',
    verification_level: input.verificationLevel ?? 1,
    trust_score: 100,
    violation_score: 0,
    created_at: Date.now(),
  };

  if (input.isEmail) {
    insertRow.email = input.contact;
  } else {
    insertRow.phone = input.contact;
  }
  if (input.phone) {
    insertRow.phone = input.phone;
  }

  const { data: created, error } = await supabase
    .from('profiles')
    .insert(insertRow)
    .select(PROFILE_COLUMNS)
    .single();

  if (error || !created) {
    if (error?.code === '23505') {
      throw new Error(
        'Bu telefon numarası veya e-posta başka bir hesapta zaten kayıtlı (tek kişi = tek hesap).',
      );
    }
    throw new Error('Kullanıcı profil oluşturulamadı');
  }

  return mapProfile(created);
}

export function needsOnboarding(user: User) {
  return !user.fullName || user.fullName === 'Kullanıcı';
}

export async function updateProfile(input: {
  userId: string;
  fullName: string;
  role: UserRole;
}) {
  const { data, error } = await supabase
    .from('profiles')
    .update({
      full_name: input.fullName.trim(),
      role: input.role,
    })
    .eq('id', input.userId)
    .select(PROFILE_COLUMNS)
    .single();

  if (error || !data) throw new Error('Profil güncellenemedi');

  return mapProfile(data);
}
