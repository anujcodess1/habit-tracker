import { NextResponse } from 'next/server';
import { SESSION_COOKIE_NAME } from '@/lib/auth/jwt';
import { cookies } from 'next/headers';

export async function POST() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  return NextResponse.json({ message: 'Logged out successfully.' });
}
