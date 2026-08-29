import * as React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle2, Flame, TrendingUp, Target } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardsProps {
  completedToday: number;
  totalToday: number;
  bestStreak: number;
  overallRate: number;
}

export function StatCards({
  completedToday,
  totalToday,
  bestStreak,
  overallRate,
}: StatCardsProps) {
  const todayPercentage = totalToday > 0 ? Math.round((completedToday / totalToday) * 100) : 0;

  const stats = [
    {
      label: 'Completed Today',
      value: `${completedToday} / ${totalToday}`,
      subtext: totalToday === 0 ? 'No habits scheduled' : `${todayPercentage}% finished`,
      icon: CheckCircle2,
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-50 dark:bg-emerald-950/40',
      borderColor: 'border-emerald-500/20',
    },
    {
      label: "Today's Rate",
      value: `${todayPercentage}%`,
      subtext: todayPercentage === 100 ? 'All done! 🎉' : `${totalToday - completedToday} remaining`,
      icon: Target,
      color: 'text-indigo-600 dark:text-indigo-400',
      bg: 'bg-indigo-50 dark:bg-indigo-950/40',
      borderColor: 'border-indigo-500/20',
    },
    {
      label: 'Best Active Streak',
      value: `${bestStreak} ${bestStreak === 1 ? 'day' : 'days'}`,
      subtext: bestStreak > 0 ? 'Keep the fire burning! 🔥' : 'Start your streak today',
      icon: Flame,
      color: 'text-amber-600 dark:text-amber-400',
      bg: 'bg-amber-50 dark:bg-amber-950/40',
      borderColor: 'border-amber-500/20',
    },
    {
      label: 'Overall Consistency',
      value: `${overallRate}%`,
      subtext: 'Average completion rate',
      icon: TrendingUp,
      color: 'text-violet-600 dark:text-violet-400',
      bg: 'bg-violet-50 dark:bg-violet-950/40',
      borderColor: 'border-violet-500/20',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        return (
          <Card
            key={i}
            className="border-slate-200/80 bg-white/90 shadow-xs backdrop-blur-sm transition-all hover:shadow-md dark:border-slate-800/80 dark:bg-slate-900/90"
          >
            <CardContent className="p-4 sm:p-5 flex flex-col justify-between h-full">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {stat.label}
                </span>
                <div
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-xl',
                    stat.bg,
                    stat.color
                  )}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {stat.value}
                </div>
                <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
                  {stat.subtext}
                </p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
