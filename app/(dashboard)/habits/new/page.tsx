import * as React from 'react';
import { HabitForm } from '@/components/habits/habit-form';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function NewHabitPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
          aria-label="Back to dashboard"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Create a New Habit
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Define your routine, set targets, and start tracking your consistency.
          </p>
        </div>
      </div>

      <HabitForm />
    </div>
  );
}
