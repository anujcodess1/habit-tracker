import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { comparePassword, createSessionToken, SESSION_COOKIE_NAME } from '@/lib/auth/jwt';
import { cookies } from 'next/headers';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    const db = getDb();
    const normalizedEmail = email.toLowerCase().trim();

    const userRow = db.prepare('SELECT id, email, password_hash FROM users WHERE email = ?').get(normalizedEmail) as any;
    if (!userRow) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const isMatch = await comparePassword(password, userRow.password_hash);
    if (!isMatch) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const token = await createSessionToken({ userId: userRow.id, email: userRow.email });

    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60,
      path: '/',
    });

    const profileRow = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(userRow.id) as any;

    return NextResponse.json({
      user: { id: userRow.id, email: userRow.email },
      profile: profileRow || null,
      message: 'Logged in successfully.',
    });
  } catch (error: any) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error during login.' },
      { status: 500 }
    );
  }
}
