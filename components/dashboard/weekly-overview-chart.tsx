'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Habit, HabitCompletion } from '@/types/database';
import { calculateDailySummary } from '@/lib/streaks';
import { format, subDays, startOfDay, isSameDay } from 'date-fns';
import { cn } from '@/lib/utils';
import { Check, Calendar } from 'lucide-react';

interface WeeklyOverviewProps {
  habits: Habit[];
  completions: HabitCompletion[];
}

export function WeeklyOverviewChart({ habits, completions }: WeeklyOverviewProps) {
  const today = startOfDay(new Date());

  // Last 7 days
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(today, 6 - i);
    const summary = calculateDailySummary(habits, completions, d);
    return {
      date: d,
      dateStr: format(d, 'yyyy-MM-dd'),
      dayName: format(d, 'EEE'),
      dayNum: format(d, 'd'),
      isToday: isSameDay(d, today),
      summary,
    };
  });

  return (
    <Card className="border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/90">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Calendar className="h-4 w-4 text-indigo-500" />
            <span>Weekly Overview</span>
          </CardTitle>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Last 7 Days
          </span>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {days.map((day) => {
            const { percentage, is_perfect, total_habits, completed_habits } = day.summary;
            const hasActivity = total_habits > 0;

            return (
              <div
                key={day.dateStr}
                className={cn(
                  'flex flex-col items-center justify-between rounded-xl p-2 sm:p-2.5 transition-all text-center border',
                  day.isToday
                    ? 'border-indigo-500/50 bg-indigo-50/50 dark:border-indigo-500/50 dark:bg-indigo-950/40 shadow-xs'
                    : 'border-slate-100 bg-slate-50/50 dark:border-slate-800/60 dark:bg-slate-800/30'
                )}
              >
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase">
                  {day.dayName}
                </span>
                <span
                  className={cn(
                    'text-xs sm:text-sm font-bold my-1',
                    day.isToday ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-700 dark:text-slate-300'
                  )}
                >
                  {day.dayNum}
                </span>

                <div className="flex flex-col items-center mt-1">
                  <div
                    className={cn(
                      'flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold transition-all',
                      !hasActivity
                        ? 'bg-slate-200/60 text-slate-400 dark:bg-slate-800 dark:text-slate-600'
                        : is_perfect
                        ? 'bg-emerald-500 text-white shadow-xs shadow-emerald-500/30'
                        : percentage > 0
                        ? 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-300'
                        : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                    )}
                  >
                    {is_perfect ? (
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    ) : (
                      <span>{hasActivity ? `${percentage}%` : '-'}</span>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                    {completed_habits}/{total_habits}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
