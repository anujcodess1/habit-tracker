import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { getDb } from '@/lib/db';
import type { Profile, UserSettings } from '@/types/database';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'habitflow_super_secret_jwt_key_928374982374'
);

export const SESSION_COOKIE_NAME = 'habitflow_session';

export interface SessionPayload {
  userId: string;
  email: string;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('30d')
    .sign(JWT_SECRET);
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return {
      userId: payload.userId as string,
      email: payload.email as string,
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getCurrentUserWithProfile(): Promise<{
  user: { id: string; email: string };
  profile: Profile | null;
  settings: UserSettings | null;
} | null> {
  const session = await getSession();
  if (!session) return null;

  const db = getDb();
  const userRow = db.prepare('SELECT id, email FROM users WHERE id = ?').get(session.userId) as any;
  if (!userRow) return null;

  const profileRow = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(session.userId) as any;
  const settingsRow = db.prepare('SELECT * FROM user_settings WHERE user_id = ?').get(session.userId) as any;

  const settings: UserSettings | null = settingsRow
    ? {
        ...settingsRow,
        email_notifications: Boolean(settingsRow.email_notifications),
        habit_reminders: Boolean(settingsRow.habit_reminders),
        weekly_summary: Boolean(settingsRow.weekly_summary),
        streak_reminders: Boolean(settingsRow.streak_reminders),
      }
    : null;

  return {
    user: { id: userRow.id, email: userRow.email },
    profile: profileRow || null,
    settings,
  };
}
