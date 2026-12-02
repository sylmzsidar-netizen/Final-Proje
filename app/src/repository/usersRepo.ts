import { getDb, newId } from '../lib/db';
import type { User, UserRole } from '../types';

type UserRow = {
  id: string;
  email: string | null;
  phone: string | null;
  full_name: string;
  role: UserRole;
  verification_level: number;
  trust_score: number;
  violation_score: number;
  created_at: number;
};

function mapUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    phone: row.phone,
    fullName: row.full_name,
    role: row.role,
    verificationLevel: row.verification_level as User['verificationLevel'],
    trustScore: row.trust_score,
    violationScore: row.violation_score,
    createdAt: row.created_at,
  };
}

export async function getUserById(id: string): Promise<User | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<UserRow>('SELECT * FROM users WHERE id = ?', [id]);
  return row ? mapUser(row) : null;
}

export async function findOrCreateByContact(input: {
  contact: string;
  isEmail: boolean;
}): Promise<User> {
  const db = await getDb();
  const existing = input.isEmail
    ? await db.getFirstAsync<UserRow>('SELECT * FROM users WHERE email = ?', [input.contact])
    : await db.getFirstAsync<UserRow>('SELECT * FROM users WHERE phone = ?', [input.contact]);

  if (existing) return mapUser(existing);

  const id = newId('usr');
  const now = Date.now();
  await db.runAsync(
    `INSERT INTO users (id, email, phone, full_name, role, verification_level, trust_score, violation_score, created_at)
     VALUES (?, ?, ?, ?, 'buyer', 1, 100, 0, ?)`,
    [
      id,
      input.isEmail ? input.contact : null,
      input.isEmail ? null : input.contact,
      'Kullanıcı',
      now,
    ],
  );
  const created = await getUserById(id);
  if (!created) throw new Error('Kullanıcı oluşturulamadı');
  return created;
}

export function needsOnboarding(user: User) {
  return !user.fullName || user.fullName === 'Kullanıcı';
}

export async function updateProfile(input: {
  userId: string;
  fullName: string;
  role: UserRole;
}) {
  const db = await getDb();
  await db.runAsync('UPDATE users SET full_name = ?, role = ? WHERE id = ?', [
    input.fullName.trim(),
    input.role,
    input.userId,
  ]);
  return getUserById(input.userId);
}
