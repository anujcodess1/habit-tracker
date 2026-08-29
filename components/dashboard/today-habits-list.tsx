'use client';

import * as React from 'react';
import Link from 'next/link';
import { HabitWithCompletion } from '@/types/database';
import { HabitCard } from '@/components/dashboard/habit-card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Sparkles, Plus, CheckCircle2, ListFilter, Flame } from 'lucide-react';
import { HABIT_CATEGORIES } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface TodayHabitsListProps {
  habits: HabitWithCompletion[];
  dateStr: string;
  onToggleComplete: (habitId: string, completed: boolean, value?: number) => Promise<void>;
  onArchive?: (habitId: string) => Promise<void>;
  onDelete?: (habitId: string) => Promise<void>;
}

export function TodayHabitsList({
  habits,
  dateStr,
  onToggleComplete,
  onArchive,
  onDelete,
}: TodayHabitsListProps) {
  const [filterTab, setFilterTab] = React.useState<'all' | 'remaining' | 'completed'>('all');
  const [selectedCategory, setSelectedCategory] = React.useState<string>('All');

  const filteredHabits = habits.filter((h) => {
    const isCompleted =
      h.habit_type === 'boolean'
        ? h.completed_today
        : (h.today_value || 0) >= (h.target_value || 1);

    if (filterTab === 'remaining' && isCompleted) return false;
    if (filterTab === 'completed' && !isCompleted) return false;
    if (selectedCategory !== 'All' && h.category !== selectedCategory) return false;

    return true;
  });

  const totalCount = habits.length;
  const completedCount = habits.filter((h) =>
    h.habit_type === 'boolean'
      ? h.completed_today
      : (h.today_value || 0) >= (h.target_value || 1)
  ).length;
  const remainingCount = totalCount - completedCount;

  // Empty state: No habits at all
  if (totalCount === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/60 p-8 sm:p-12 text-center dark:border-slate-800 dark:bg-slate-900/40">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400 mb-4 shadow-sm">
          <Sparkles className="h-8 w-8" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          No habits scheduled for today
        </h3>
        <p className="mt-1.5 max-w-sm text-sm text-slate-500 dark:text-slate-400">
          Start with one small habit today. Consistency is the secret behind every great achievement.
        </p>
        <div className="mt-6 flex items-center gap-3">
          <Button
            asChild
            className="rounded-xl gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md hover:from-indigo-700 hover:to-violet-700"
          >
            <Link href="/habits/new">
              <Plus className="h-4 w-4" />
              <span>Create Your First Habit</span>
            </Link>
          </Button>
          <Button asChild variant="outline" className="rounded-xl">
            <Link href="/onboarding">
              <Sparkles className="h-4 w-4 text-amber-500" />
              <span>Explore Suggestions</span>
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Controls & Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            Today's Habits
          </h2>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {completedCount}/{totalCount}
          </span>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80">
            <button
              onClick={() => setFilterTab('all')}
              className={cn(
                'rounded-lg px-3 py-1 text-xs font-medium transition-all',
                filterTab === 'all'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
              )}
            >
              All ({totalCount})
            </button>
            <button
              onClick={() => setFilterTab('remaining')}
              className={cn(
                'rounded-lg px-3 py-1 text-xs font-medium transition-all',
                filterTab === 'remaining'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
              )}
            >
              To-Do ({remainingCount})
            </button>
            <button
              onClick={() => setFilterTab('completed')}
              className={cn(
                'rounded-lg px-3 py-1 text-xs font-medium transition-all',
                filterTab === 'completed'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
              )}
            >
              Done ({completedCount})
            </button>
          </div>
        </div>
      </div>

      {/* Habit List */}
      {filteredHabits.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white/60 p-8 text-center dark:border-slate-800 dark:bg-slate-900/40">
          <CheckCircle2 className="h-10 w-10 text-emerald-500 mb-2" />
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            {filterTab === 'remaining'
              ? 'All habits completed for today! You crushed it! 🎉'
              : 'No habits match your active filter.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filteredHabits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              dateStr={dateStr}
              onToggleComplete={onToggleComplete}
              onArchive={onArchive}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
