import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/jwt';
import { getDb } from '@/lib/db';
import type { UserSettings } from '@/types/database';

export async function PUT(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const db = getDb();

    const existing = db.prepare('SELECT * FROM user_settings WHERE user_id = ?').get(session.userId) as any;

    const {
      theme = existing?.theme || 'system',
      timezone = existing?.timezone || 'UTC',
      week_start = existing?.week_start || 'monday',
      date_format = existing?.date_format || 'YYYY-MM-DD',
      email_notifications = existing ? Boolean(existing.email_notifications) : true,
      habit_reminders = existing ? Boolean(existing.habit_reminders) : true,
      weekly_summary = existing ? Boolean(existing.weekly_summary) : true,
      streak_reminders = existing ? Boolean(existing.streak_reminders) : true,
    } = body;

    if (!existing) {
      db.prepare(`
        INSERT INTO user_settings (
          user_id, theme, timezone, week_start, date_format,
          email_notifications, habit_reminders, weekly_summary, streak_reminders
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        session.userId,
        theme,
        timezone,
        week_start,
        date_format,
        email_notifications ? 1 : 0,
        habit_reminders ? 1 : 0,
        weekly_summary ? 1 : 0,
        streak_reminders ? 1 : 0
      );
    } else {
      db.prepare(`
        UPDATE user_settings SET
          theme = ?,
          timezone = ?,
          week_start = ?,
          date_format = ?,
          email_notifications = ?,
          habit_reminders = ?,
          weekly_summary = ?,
          streak_reminders = ?,
          updated_at = datetime('now')
        WHERE user_id = ?
      `).run(
        theme,
        timezone,
        week_start,
        date_format,
        email_notifications ? 1 : 0,
        habit_reminders ? 1 : 0,
        weekly_summary ? 1 : 0,
        streak_reminders ? 1 : 0,
        session.userId
      );
    }

    const row = db.prepare('SELECT * FROM user_settings WHERE user_id = ?').get(session.userId) as any;
    const settings: UserSettings = {
      ...row,
      email_notifications: Boolean(row.email_notifications),
      habit_reminders: Boolean(row.habit_reminders),
      weekly_summary: Boolean(row.weekly_summary),
      streak_reminders: Boolean(row.streak_reminders),
    };

    return NextResponse.json({ settings, message: 'Settings saved.' });
  } catch (error: any) {
    console.error('Settings update error:', error);
    return NextResponse.json({ error: error.message || 'Failed to update settings.' }, { status: 500 });
  }
}
