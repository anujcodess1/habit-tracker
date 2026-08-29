import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/jwt';
import { getDb } from '@/lib/db';
import crypto from 'node:crypto';
import type { HabitCompletion } from '@/types/database';

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const habitId = searchParams.get('habit_id');
  const startDate = searchParams.get('start_date');
  const endDate = searchParams.get('end_date');

  const db = getDb();
  let query = 'SELECT * FROM habit_completions WHERE user_id = ?';
  const params: any[] = [session.userId];

  if (habitId) {
    query += ' AND habit_id = ?';
    params.push(habitId);
  }
  if (startDate) {
    query += ' AND completed_date >= ?';
    params.push(startDate);
  }
  if (endDate) {
    query += ' AND completed_date <= ?';
    params.push(endDate);
  }

  query += ' ORDER BY completed_date DESC';

  const rows = db.prepare(query).all(...params) as any[];
  const completions: HabitCompletion[] = rows.map((r) => ({
    id: r.id,
    habit_id: r.habit_id,
    user_id: r.user_id,
    completed_date: r.completed_date,
    value: r.value,
    notes: r.notes,
    completed_at: r.completed_at,
  }));

  return NextResponse.json({ completions });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { habit_id, completed_date, value = 1, notes = null } = body;

    if (!habit_id || !completed_date) {
      return NextResponse.json(
        { error: 'habit_id and completed_date are required.' },
        { status: 400 }
      );
    }

    const db = getDb();

    // Check if habit belongs to user
    const habit = db.prepare('SELECT id FROM habits WHERE id = ? AND user_id = ?').get(habit_id, session.userId);
    if (!habit) {
      return NextResponse.json({ error: 'Habit not found.' }, { status: 404 });
    }

    const existing = db
      .prepare('SELECT id FROM habit_completions WHERE habit_id = ? AND completed_date = ?')
      .get(habit_id, completed_date) as any;

    let completionId = existing?.id;

    if (existing) {
      // If value is 0 on update, delete completion
      if (value <= 0) {
        db.prepare('DELETE FROM habit_completions WHERE id = ?').run(existing.id);
        return NextResponse.json({ completion: null, action: 'deleted' });
      }

      // Update existing completion
      db.prepare(
        'UPDATE habit_completions SET value = ?, notes = ?, completed_at = datetime(\'now\') WHERE id = ?'
      ).run(value, notes, existing.id);
    } else {
      if (value <= 0) {
        return NextResponse.json({ completion: null, action: 'none' });
      }

      completionId = crypto.randomUUID();
      db.prepare(`
        INSERT INTO habit_completions (id, habit_id, user_id, completed_date, value, notes, completed_at)
        VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
      `).run(completionId, habit_id, session.userId, completed_date, value, notes);
    }

    const row = db.prepare('SELECT * FROM habit_completions WHERE id = ?').get(completionId) as any;
    const completion: HabitCompletion = {
      id: row.id,
      habit_id: row.habit_id,
      user_id: row.user_id,
      completed_date: row.completed_date,
      value: row.value,
      notes: row.notes,
      completed_at: row.completed_at,
    };

    return NextResponse.json({ completion, action: existing ? 'updated' : 'created' });
  } catch (error: any) {
    console.error('Error recording completion:', error);
    return NextResponse.json({ error: error.message || 'Failed to record completion.' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const habitId = searchParams.get('habit_id');
  const date = searchParams.get('date');

  if (!habitId || !date) {
    return NextResponse.json({ error: 'habit_id and date are required.' }, { status: 400 });
  }

  const db = getDb();
  db.prepare('DELETE FROM habit_completions WHERE habit_id = ? AND user_id = ? AND completed_date = ?').run(
    habitId,
    session.userId,
    date
  );

  return NextResponse.json({ success: true });
}
