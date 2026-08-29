import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/jwt';
import { getDb } from '@/lib/db';
import crypto from 'node:crypto';
import type { Habit } from '@/types/database';

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const includeArchived = searchParams.get('include_archived') === 'true';

  const db = getDb();
  let query = 'SELECT * FROM habits WHERE user_id = ?';
  if (!includeArchived) {
    query += ' AND archived = 0';
  }
  query += ' ORDER BY position ASC, created_at DESC';

  const rows = db.prepare(query).all(session.userId) as any[];

  const habits: Habit[] = rows.map((r) => ({
    ...r,
    schedule: typeof r.schedule === 'string' ? JSON.parse(r.schedule) : r.schedule,
    reminder_enabled: Boolean(r.reminder_enabled),
    archived: Boolean(r.archived),
  }));

  return NextResponse.json({ habits });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const db = getDb();

    // Check if body is an array (batch creation for onboarding starter habits)
    if (Array.isArray(body)) {
      const createdHabits: Habit[] = [];
      const stmt = db.prepare(`
        INSERT INTO habits (
          id, user_id, name, description, icon, color, category, habit_type,
          target_value, target_unit, frequency, schedule, target_days_per_week,
          start_date, end_date, target_completions, reminder_enabled, reminder_time,
          archived, position
        ) VALUES (
          ?, ?, ?, ?, ?, ?, ?, ?,
          ?, ?, ?, ?, ?,
          ?, ?, ?, ?, ?,
          ?, ?
        )
      `);

      for (let i = 0; i < body.length; i++) {
        const item = body[i];
        const id = crypto.randomUUID();
        const scheduleStr = JSON.stringify(item.schedule || ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']);
        const startDate = item.start_date || new Date().toISOString().split('T')[0];

        stmt.run(
          id,
          session.userId,
          item.name,
          item.description || null,
          item.icon || 'Sparkles',
          item.color || '#6366f1',
          item.category || 'Personal',
          item.habit_type || 'boolean',
          item.target_value ?? 1,
          item.target_unit || 'times',
          item.frequency || 'daily',
          scheduleStr,
          item.target_days_per_week ?? 7,
          startDate,
          item.end_date || null,
          item.target_completions || null,
          item.reminder_enabled ? 1 : 0,
          item.reminder_time || null,
          0,
          item.position ?? i
        );

        createdHabits.push({
          id,
          user_id: session.userId,
          name: item.name,
          description: item.description || null,
          icon: item.icon || 'Sparkles',
          color: item.color || '#6366f1',
          category: item.category || 'Personal',
          habit_type: item.habit_type || 'boolean',
          target_value: item.target_value ?? 1,
          target_unit: item.target_unit || 'times',
          frequency: item.frequency || 'daily',
          schedule: item.schedule || ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'],
          target_days_per_week: item.target_days_per_week ?? 7,
          start_date: startDate,
          end_date: item.end_date || null,
          target_completions: item.target_completions || null,
          reminder_enabled: Boolean(item.reminder_enabled),
          reminder_time: item.reminder_time || null,
          archived: false,
          position: item.position ?? i,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
      }

      return NextResponse.json({ habits: createdHabits });
    }

    // Single habit creation
    const {
      name,
      description,
      icon = 'Sparkles',
      color = '#6366f1',
      category = 'Personal',
      habit_type = 'boolean',
      target_value = 1,
      target_unit = 'times',
      frequency = 'daily',
      schedule = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'],
      target_days_per_week = 7,
      start_date = new Date().toISOString().split('T')[0],
      end_date = null,
      target_completions = null,
      reminder_enabled = false,
      reminder_time = null,
      position = 0,
    } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Habit name is required.' }, { status: 400 });
    }

    const id = crypto.randomUUID();
    const scheduleStr = JSON.stringify(schedule);

    db.prepare(`
      INSERT INTO habits (
        id, user_id, name, description, icon, color, category, habit_type,
        target_value, target_unit, frequency, schedule, target_days_per_week,
        start_date, end_date, target_completions, reminder_enabled, reminder_time,
        archived, position
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?
      )
    `).run(
      id,
      session.userId,
      name.trim(),
      description?.trim() || null,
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
      0,
      position
    );

    const habit: Habit = {
      id,
      user_id: session.userId,
      name: name.trim(),
      description: description?.trim() || null,
      icon,
      color,
      category,
      habit_type,
      target_value,
      target_unit,
      frequency,
      schedule,
      target_days_per_week,
      start_date,
      end_date,
      target_completions,
      reminder_enabled: Boolean(reminder_enabled),
      reminder_time,
      archived: false,
      position,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    return NextResponse.json({ habit });
  } catch (error: any) {
    console.error('Error creating habit:', error);
    return NextResponse.json({ error: error.message || 'Failed to create habit.' }, { status: 500 });
  }
}
