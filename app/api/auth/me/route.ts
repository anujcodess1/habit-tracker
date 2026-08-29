import { NextResponse } from 'next/server';
import { getCurrentUserWithProfile } from '@/lib/auth/jwt';

export async function GET() {
  const data = await getCurrentUserWithProfile();
  if (!data) {
    return NextResponse.json({ user: null, profile: null, settings: null });
  }

  return NextResponse.json(data);
}
