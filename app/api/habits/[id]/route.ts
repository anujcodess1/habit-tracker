import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/jwt';
import { getDb } from '@/lib/db';
import type { Habit } from '@/types/database';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const db = getDb();

  const row = db.prepare('SELECT * FROM habits WHERE id = ? AND user_id = ?').get(id, session.userId) as any;
  if (!row) {
    return NextResponse.json({ error: 'Habit not found' }, { status: 404 });
  }

  const habit: Habit = {
    ...row,
    schedule: typeof row.schedule === 'string' ? JSON.parse(row.schedule) : row.schedule,
    reminder_enabled: Boolean(row.reminder_enabled),
    archived: Boolean(row.archived),
  };

  return NextResponse.json({ habit });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const db = getDb();

  const existing = db.prepare('SELECT * FROM habits WHERE id = ? AND user_id = ?').get(id, session.userId) as any;
  if (!existing) {
    return NextResponse.json({ error: 'Habit not found' }, { status: 404 });
  }

  const {
    name = existing.name,
    description = existing.description,
    icon = existing.icon,
    color = existing.color,
    category = existing.category,
    habit_type = existing.habit_type,
    target_value = existing.target_value,
    target_unit = existing.target_unit,
    frequency = existing.frequency,
    schedule = existing.schedule,
    target_days_per_week = existing.target_days_per_week,
    start_date = existing.start_date,
    end_date = existing.end_date,
    target_completions = existing.target_completions,
    reminder_enabled = existing.reminder_enabled,
    reminder_time = existing.reminder_time,
    archived = existing.archived,
    position = existing.position,
  } = body;

  const scheduleStr = typeof schedule === 'string' ? schedule : JSON.stringify(schedule);

  db.prepare(`
    UPDATE habits SET
      name = ?, description = ?, icon = ?, color = ?, category = ?, habit_type = ?,
      target_value = ?, target_unit = ?, frequency = ?, schedule = ?, target_days_per_week = ?,
      start_date = ?, end_date = ?, target_completions = ?, reminder_enabled = ?, reminder_time = ?,
      archived = ?, position = ?, updated_at = datetime('now')
    WHERE id = ? AND user_id = ?
  `).run(
    name,
    description,
    icon,
    color,
    category,
    habit_type,
    target_value,
    target_unit,
    frequency,
    scheduleStr,
    target_days_per_week,
    start_date,
    end_date,
    target_completions,
    reminder_enabled ? 1 : 0,
    reminder_time,
    archived ? 1 : 0,
    position,
    id,
    session.userId
  );

  const updatedRow = db.prepare('SELECT * FROM habits WHERE id = ?').get(id) as any;

  const habit: Habit = {
    ...updatedRow,
    schedule: typeof updatedRow.schedule === 'string' ? JSON.parse(updatedRow.schedule) : updatedRow.schedule,
    reminder_enabled: Boolean(updatedRow.reminder_enabled),
    archived: Boolean(updatedRow.archived),
  };

  return NextResponse.json({ habit });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const db = getDb();

  db.prepare('DELETE FROM habits WHERE id = ? AND user_id = ?').run(id, session.userId);
  return NextResponse.json({ success: true, message: 'Habit deleted successfully.' });
}
