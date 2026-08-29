'use client';

import * as React from 'react';
import { useAuth } from '@/components/providers/auth-provider';
import { apiClient } from '@/lib/api-client';
import { Habit, HabitCompletion } from '@/types/database';
import {
  calculateDailySummary,
  isHabitScheduledForDate,
  isCompletionFulfilled,
} from '@/lib/streaks';
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isAfter,
} from 'date-fns';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { HabitIcon } from '@/components/habits/habit-icon';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Check,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { triggerConfetti } from '@/lib/confetti';
import { Skeleton } from '@/components/ui/skeleton';

export default function CalendarPage() {
  const { user } = useAuth();

  const [currentMonth, setCurrentMonth] = React.useState(new Date());
  const [habits, setHabits] = React.useState<Habit[]>([]);
  const [completions, setCompletions] = React.useState<HabitCompletion[]>([]);
  const [loading, setLoading] = React.useState(true);

  // Selected Day for inspection modal
  const [selectedDate, setSelectedDate] = React.useState<Date | null>(null);

  const today = new Date();

  // Load user habits & completions
  const loadData = React.useCallback(async () => {
    if (!user) return;
    try {
      const [habitsRes, completionsRes] = await Promise.all([
        apiClient.habits.list(true),
        apiClient.completions.list(),
      ]);

      setHabits(habitsRes.habits || []);
      setCompletions(completionsRes.completions || []);
    } catch (err) {
      console.error('Error fetching calendar data:', err);
      toast.error('Failed to load calendar data.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  // Calendar Grid Days
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 }); // Monday start
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  // Handle Day Habit Toggle
  const handleToggleHabitForDate = async (habit: Habit, dateStr: string) => {
    if (!user) return;
    const existing = completions.find(
      (c) => c.habit_id === habit.id && c.completed_date === dateStr
    );
    const isCompleted = isCompletionFulfilled(habit, existing);

    try {
      if (isCompleted) {
        await apiClient.completions.delete(habit.id, dateStr);
        setCompletions((prev) =>
          prev.filter(
            (c) => !(c.habit_id === habit.id && c.completed_date === dateStr)
          )
        );
        toast.info(`Marked "${habit.name}" incomplete for ${dateStr}.`);
      } else {
        const val = habit.habit_type === 'quantity' ? habit.target_value : 1;
        const res = await apiClient.completions.record({
          habit_id: habit.id,
          completed_date: dateStr,
          value: val,
        });

        if (res.completion) {
          setCompletions((prev) => [
            res.completion!,
            ...prev.filter(
              (c) => !(c.habit_id === habit.id && c.completed_date === dateStr)
            ),
          ]);
          toast.success(`Completed "${habit.name}" for ${dateStr}!`);
        }
      }
    } catch (err) {
      console.error('Error toggling completion in calendar:', err);
      toast.error('Failed to update habit completion.');
    }
  };

  // Inspect selected day habits
  const selectedDayHabits = React.useMemo(() => {
    if (!selectedDate) return [];
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    return habits
      .filter((h) => !h.archived && isHabitScheduledForDate(h, selectedDate))
      .map((h) => {
        const comp = completions.find(
          (c) => c.habit_id === h.id && c.completed_date === dateStr
        );
        return {
          ...h,
          isCompleted: isCompletionFulfilled(h, comp),
          currentValue: comp ? comp.value : 0,
        };
      });
  }, [habits, completions, selectedDate]);

  return (
    <div className="space-y-6 animate-in fade-in duration-300 pb-12">
      {/* Header & Month Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Habit Calendar
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track daily consistency, perfect streaks, and monthly completion history.
          </p>
        </div>

        {/* Navigation buttons */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentMonth(new Date())}
            className="rounded-xl font-medium"
          >
            Today
          </Button>

          <div className="flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-1 shadow-2xs">
            <Button
              variant="ghost"
              size="iconSm"
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              className="rounded-lg"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            <span className="min-w-[7.5rem] text-center text-sm font-bold text-slate-800 dark:text-slate-200">
              {format(currentMonth, 'MMMM yyyy')}
            </span>

            <Button
              variant="ghost"
              size="iconSm"
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              className="rounded-lg"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500 dark:text-slate-400 bg-white/70 dark:bg-slate-900/60 p-3 rounded-2xl border border-slate-200/70 dark:border-slate-800/70">
        <span className="font-semibold text-slate-700 dark:text-slate-300">Legend:</span>
        <div className="flex items-center gap-1.5">
          <div className="h-3.5 w-3.5 rounded-md bg-emerald-500 text-white flex items-center justify-center text-[8px] font-bold">
            ✓
          </div>
          <span>100% Perfect Day</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-3.5 w-3.5 rounded-md bg-indigo-500/25 border border-indigo-500/50" />
          <span>Partial Completion</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-3.5 w-3.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
          <span>0% Missed</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-3.5 w-3.5 rounded-md bg-slate-50 dark:bg-slate-900/30 opacity-40 border border-dashed border-slate-300 dark:border-slate-700" />
          <span>Future / Off Day</span>
        </div>
      </div>

      {/* Calendar Grid */}
      <Card className="border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/90 overflow-hidden">
        <CardContent className="p-4 sm:p-6">
          {/* Day Headers (Mon - Sun) */}
          <div className="grid grid-cols-7 gap-2 mb-2 text-center text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
            <span>Sun</span>
          </div>

          {/* Day Cells */}
          {loading ? (
            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: 35 }).map((_, i) => (
                <Skeleton key={i} className="h-20 sm:h-24 rounded-2xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
              {calendarDays.map((day) => {
                const dateStr = format(day, 'yyyy-MM-dd');
                const isCurrentMonthDay = isSameMonth(day, currentMonth);
                const isTodayDate = isSameDay(day, today);
                const isFutureDate = isAfter(day, today);

                const summary = calculateDailySummary(habits, completions, day);
                const { total_habits, completed_habits, percentage, is_perfect } = summary;
                const hasHabits = total_habits > 0;

                return (
                  <button
                    key={dateStr}
                    type="button"
                    onClick={() => isCurrentMonthDay && setSelectedDate(day)}
                    disabled={!isCurrentMonthDay}
                    className={cn(
                      'group relative flex flex-col justify-between rounded-2xl p-2 sm:p-3 text-left transition-all border min-h-[5rem] sm:min-h-[6.5rem]',
                      !isCurrentMonthDay && 'opacity-25 pointer-events-none border-transparent',
                      isCurrentMonthDay && isTodayDate && 'ring-2 ring-indigo-500 shadow-sm',
                      isCurrentMonthDay &&
                        !isFutureDate &&
                        hasHabits &&
                        (is_perfect
                          ? 'border-emerald-500/40 bg-emerald-50/50 dark:border-emerald-900/50 dark:bg-emerald-950/25 hover:bg-emerald-100/50'
                          : percentage > 0
                          ? 'border-indigo-500/30 bg-indigo-50/40 dark:border-indigo-900/40 dark:bg-indigo-950/20 hover:bg-indigo-100/40'
                          : 'border-slate-200/80 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-800/20 hover:bg-slate-100/60'),
                      isCurrentMonthDay &&
                        (isFutureDate || !hasHabits) &&
                        'border-slate-100 bg-white dark:border-slate-800/60 dark:bg-slate-900/40 hover:bg-slate-50'
                    )}
                  >
                    {/* Top Row: Date number & Today dot */}
                    <div className="flex items-center justify-between w-full">
                      <span
                        className={cn(
                          'text-xs sm:text-sm font-bold',
                          isTodayDate
                            ? 'text-indigo-600 dark:text-indigo-400'
                            : 'text-slate-800 dark:text-slate-200'
                        )}
                      >
                        {format(day, 'd')}
                      </span>
                      {isTodayDate && (
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                      )}
                    </div>

                    {/* Bottom Content: Completion status indicator */}
                    <div className="mt-2 w-full">
                      {hasHabits && !isFutureDate ? (
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span
                              className={cn(
                                'text-[10px] font-bold',
                                is_perfect
                                   ? 'text-emerald-600 dark:text-emerald-400'
                                  : percentage > 0
                                  ? 'text-indigo-600 dark:text-indigo-400'
                                  : 'text-slate-400'
                              )}
                            >
                              {is_perfect ? '100%' : `${percentage}%`}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {completed_habits}/{total_habits}
                            </span>
                          </div>

                          <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className={cn(
                                'h-full transition-all duration-300',
                                is_perfect
                                  ? 'bg-emerald-500'
                                  : percentage > 0
                                  ? 'bg-indigo-500'
                                  : 'bg-transparent'
                              )}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      ) : isFutureDate && hasHabits ? (
                        <span className="text-[10px] text-slate-400 dark:text-slate-600 italic">
                          {total_habits} planned
                        </span>
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Day Inspector Modal */}
      <Dialog
        open={Boolean(selectedDate)}
        onOpenChange={(open) => !open && setSelectedDate(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5 text-indigo-500" />
              <span>
                {selectedDate ? format(selectedDate, 'EEEE, MMMM d, yyyy') : ''}
              </span>
            </DialogTitle>
            <DialogDescription>
              Scheduled habits and completions for this day. Click to toggle status.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2 max-h-96 overflow-y-auto pr-1">
            {selectedDayHabits.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-6">
                No habits were scheduled for this day.
              </p>
            ) : (
              selectedDayHabits.map((habit) => (
                <div
                  key={habit.id}
                  className={cn(
                    'flex items-center justify-between p-3 rounded-2xl border transition-all',
                    habit.isCompleted
                      ? 'border-emerald-500/40 bg-emerald-50/40 dark:border-emerald-900/40 dark:bg-emerald-950/20'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor: `${habit.color}20`,
                        color: habit.color,
                      }}
                    >
                      <HabitIcon name={habit.icon} className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p
                          className={cn(
                            'font-semibold text-sm transition-all',
                            habit.isCompleted
                              ? 'line-through decoration-emerald-500/90 dark:decoration-emerald-400 decoration-[2px] text-slate-400 dark:text-slate-500'
                              : 'text-slate-800 dark:text-slate-200'
                          )}
                        >
                          {habit.name}
                        </p>
                        {habit.isCompleted && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700 bg-emerald-100 dark:bg-emerald-950/70 dark:text-emerald-300 px-1.5 py-0.2 rounded-full">
                            <Check className="h-2.5 w-2.5 stroke-[3]" />
                            <span>Done</span>
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400 capitalize">
                        {habit.category}
                      </span>
                    </div>
                  </div>

                  {selectedDate && (
                    <button
                      onClick={() =>
                        handleToggleHabitForDate(
                          habit,
                          format(selectedDate, 'yyyy-MM-dd')
                        )
                      }
                      className={cn(
                        'flex h-9 w-9 items-center justify-center rounded-xl transition-all',
                        habit.isCompleted
                          ? 'bg-emerald-500 text-white shadow-xs ring-2 ring-emerald-400/30'
                          : 'border-2 border-slate-300 dark:border-slate-700 text-transparent hover:border-indigo-400'
                      )}
                    >
                      <Check className="h-4 w-4 stroke-[3]" />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
