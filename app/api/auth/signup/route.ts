import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { hashPassword, createSessionToken, SESSION_COOKIE_NAME } from '@/lib/auth/jwt';
import { cookies } from 'next/headers';
import crypto from 'node:crypto';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, fullName, username } = body;

    if (!email || !password || !email.includes('@') || password.length < 6) {
      return NextResponse.json(
        { error: 'Valid email and password (minimum 6 characters) are required.' },
        { status: 400 }
      );
    }

    const db = getDb();
    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
    if (existingUser) {
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 400 }
      );
    }

    const userId = crypto.randomUUID();
    const profileId = crypto.randomUUID();
    const passwordHash = await hashPassword(password);
    const finalFullName = fullName?.trim() || 'Habit Builder';
    const finalUsername =
      username?.trim() ||
      normalizedEmail.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '') + '_' + Math.floor(1000 + Math.random() * 9000);

    db.prepare('INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)').run(
      userId,
      normalizedEmail,
      passwordHash
    );

    db.prepare(
      'INSERT INTO profiles (id, user_id, email, username, full_name, timezone) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(profileId, userId, normalizedEmail, finalUsername, finalFullName, 'UTC');

    db.prepare(
      'INSERT INTO user_settings (user_id, theme, timezone, week_start, date_format, email_notifications, habit_reminders, weekly_summary, streak_reminders) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(userId, 'system', 'UTC', 'monday', 'YYYY-MM-DD', 1, 1, 1, 1);

    const token = await createSessionToken({ userId, email: normalizedEmail });

    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60,
      path: '/',
    });

    const user = { id: userId, email: normalizedEmail };
    const profile = {
      id: profileId,
      user_id: userId,
      email: normalizedEmail,
      username: finalUsername,
      full_name: finalFullName,
      avatar_url: null,
      bio: null,
      timezone: 'UTC',
      date_of_birth: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    return NextResponse.json({
      user,
      profile,
      message: 'Account created successfully.',
    });
  } catch (error: any) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error during registration.' },
      { status: 500 }
    );
  }
}
