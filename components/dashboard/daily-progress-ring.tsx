'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Sparkles, Trophy, Flame } from 'lucide-react';

interface DailyProgressRingProps {
  completed: number;
  total: number;
}

export function DailyProgressRing({ completed, total }: DailyProgressRingProps) {
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  const isAllDone = total > 0 && completed >= total;

  return (
    <Card className="border-slate-200/80 bg-gradient-to-br from-white via-indigo-50/20 to-violet-50/30 dark:from-slate-900 dark:via-indigo-950/20 dark:to-slate-900 shadow-sm dark:border-slate-800/80">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <span>Daily Goal Progress</span>
            {isAllDone && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <Trophy className="h-3.5 w-3.5" /> Perfect Day
              </span>
            )}
          </CardTitle>
          <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
            {percentage}%
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 pt-0">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>
            {completed} of {total} habits completed
          </span>
          <span>{total - completed > 0 ? `${total - completed} left` : 'All done'}</span>
        </div>

        <Progress
          value={percentage}
          className="h-3"
          indicatorColor={
            isAllDone
              ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
              : 'bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-600'
          }
        />

        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          {total === 0
            ? 'No habits scheduled for today. Create your first habit to begin.'
            : isAllDone
            ? '🔥 Outstanding! You completed all scheduled habits for today.'
            : `${total - completed} more to complete your perfect day streak!`}
        </p>
      </CardContent>
    </Card>
  );
}
