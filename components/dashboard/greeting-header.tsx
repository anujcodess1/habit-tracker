'use client';

import * as React from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/providers/auth-provider';
import { getGreeting } from '@/lib/utils';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Plus, Calendar as CalendarIcon } from 'lucide-react';

export function GreetingHeader() {
  const { profile, user } = useAuth();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const name = profile?.full_name || user?.user_metadata?.full_name || 'Champion';
  const greeting = mounted ? getGreeting(name) : 'Welcome to HabitFlow 🌱';
  const todayFormatted = mounted ? format(new Date(), 'EEEE, MMMM d, yyyy') : '';

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 tracking-wide uppercase min-h-[1.25rem]">
          {todayFormatted && (
            <>
              <CalendarIcon className="h-3.5 w-3.5" />
              <span>{todayFormatted}</span>
            </>
          )}
        </div>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          {greeting}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Small steps lead to massive transformations. Let's make today count.
        </p>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <Button
          asChild
          variant="outline"
          className="hidden sm:inline-flex rounded-xl gap-2 border-slate-200 dark:border-slate-800"
        >
          <Link href="/calendar">
            <CalendarIcon className="h-4 w-4 text-slate-500" />
            <span>Calendar</span>
          </Link>
        </Button>
        <Button
          asChild
          className="rounded-xl gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white shadow-sm"
        >
          <Link href="/habits/new">
            <Plus className="h-4 w-4" />
            <span>New Habit</span>
          </Link>
        </Button>
      </div>
    </div>
  );
}
