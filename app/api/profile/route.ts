import { NextResponse } from 'next/server';
import { getSession, hashPassword, comparePassword } from '@/lib/auth/jwt';
import { getDb } from '@/lib/db';
import type { Profile } from '@/types/database';

export async function PUT(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { full_name, username, bio, avatar_url, timezone, currentPassword, newPassword } = body;
    const db = getDb();

    // Password change check
    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json({ error: 'Current password is required to set a new password.' }, { status: 400 });
      }
      const userRow = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(session.userId) as any;
      const isMatch = await comparePassword(currentPassword, userRow.password_hash);
      if (!isMatch) {
        return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 400 });
      }
      const newHash = await hashPassword(newPassword);
      db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, session.userId);
    }

    // Profile check
    const existing = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(session.userId) as any;
    if (!existing) {
      return NextResponse.json({ error: 'Profile not found.' }, { status: 404 });
    }

    // Check unique username if changing
    if (username && username !== existing.username) {
      const usernameExists = db
        .prepare('SELECT id FROM profiles WHERE username = ? AND user_id != ?')
        .get(username, session.userId);
      if (usernameExists) {
        return NextResponse.json({ error: 'This username is already taken.' }, { status: 400 });
      }
    }

    db.prepare(`
      UPDATE profiles SET
        full_name = ?,
        username = ?,
        bio = ?,
        avatar_url = ?,
        timezone = ?,
        updated_at = datetime('now')
      WHERE user_id = ?
    `).run(
      full_name ?? existing.full_name,
      username ?? existing.username,
      bio ?? existing.bio,
      avatar_url ?? existing.avatar_url,
      timezone ?? existing.timezone,
      session.userId
    );

    const updated = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(session.userId) as any;
    const profile: Profile = updated;

    return NextResponse.json({ profile, message: 'Profile updated successfully.' });
  } catch (error: any) {
    console.error('Profile update error:', error);
    return NextResponse.json({ error: error.message || 'Failed to update profile.' }, { status: 500 });
  }
}

export async function DELETE() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = getDb();
  db.prepare('DELETE FROM users WHERE id = ?').run(session.userId);

  return NextResponse.json({ success: true, message: 'Account deleted.' });
}
