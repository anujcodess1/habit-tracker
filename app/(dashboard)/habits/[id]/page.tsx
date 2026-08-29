'use client';

import * as React from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/components/providers/auth-provider';
import { apiClient } from '@/lib/api-client';
import { Habit, HabitCompletion } from '@/types/database';
import {
  calculateHabitStreak,
  isHabitScheduledForDate,
  isCompletionFulfilled,
} from '@/lib/streaks';
import { HabitIcon } from '@/components/habits/habit-icon';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  ArrowLeft,
  Flame,
  Trophy,
  CheckCircle2,
  Calendar,
  Clock,
  Edit2,
  Archive,
  ArchiveRestore,
  Trash2,
  Check,
  TrendingUp,
  Target,
} from 'lucide-react';
import {
  format,
  subDays,
  startOfDay,
  eachDayOfInterval,
  isSameDay,
  parseISO,
} from 'date-fns';
import { formatTime, cn } from '@/lib/utils';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';
import { triggerConfetti } from '@/lib/confetti';

export default function HabitDetailPage() {
  const params = useParams();
  const router = useRouter();
  const habitId = params.id as string;
  const { user } = useAuth();

  const [habit, setHabit] = React.useState<Habit | null>(null);
  const [completions, setCompletions] = React.useState<HabitCompletion[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const today = startOfDay(new Date());
  const todayStr = format(today, 'yyyy-MM-dd');

  // Load Habit & Completions
  const loadData = React.useCallback(async () => {
    if (!user || !habitId) return;
    try {
      const [habitRes, completionsRes] = await Promise.all([
        apiClient.habits.get(habitId),
        apiClient.completions.list({ habitId }),
      ]);

      if (!habitRes.habit) {
        toast.error('Habit not found.');
        router.push('/habits');
        return;
      }

      setHabit(habitRes.habit);
      setCompletions(completionsRes.completions || []);
    } catch (err) {
      console.error('Error loading habit details:', err);
      toast.error('Failed to load habit details.');
    } finally {
      setLoading(false);
    }
  }, [user, habitId, router]);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  // Toggle Completion for a Specific Date
  const handleToggleDateCompletion = async (dateStr: string) => {
    if (!user || !habit) return;

    const existing = completions.find((c) => c.completed_date === dateStr);
    const willComplete = !isCompletionFulfilled(habit, existing);

    try {
      if (willComplete) {
        const val = habit.habit_type === 'quantity' ? habit.target_value : 1;
        const res = await apiClient.completions.record({
          habit_id: habit.id,
          completed_date: dateStr,
          value: val,
        });

        if (res.completion) {
          setCompletions((prev) => [res.completion!, ...prev.filter((c) => c.completed_date !== dateStr)]);
          toast.success(`Marked complete for ${dateStr}!`);
        }
      } else {
        await apiClient.completions.delete(habit.id, dateStr);
        setCompletions((prev) => prev.filter((c) => c.completed_date !== dateStr));
        toast.info(`Removed completion for ${dateStr}.`);
      }
    } catch (err) {
      console.error('Error toggling completion:', err);
      toast.error('Failed to update completion.');
    }
  };

  // Toggle Archive
  const handleToggleArchive = async () => {
    if (!habit || !user) return;
    const nextArchived = !habit.archived;
    try {
      await apiClient.habits.update(habit.id, { archived: nextArchived });
      setHabit({ ...habit, archived: nextArchived });
      toast.success(nextArchived ? 'Habit archived.' : 'Habit restored.');
    } catch (err) {
      console.error('Error archiving habit:', err);
      toast.error('Failed to update status.');
    }
  };

  // Confirm Delete
  const handleConfirmDelete = async () => {
    if (!habit || !user) return;
    setIsDeleting(true);
    try {
      await apiClient.habits.delete(habit.id);
      toast.success('Habit permanently deleted.');
      router.push('/habits');
    } catch (err) {
      console.error('Error deleting habit:', err);
      toast.error('Failed to delete habit.');
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-44 rounded-3xl" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!habit) return null;

  const stats = calculateHabitStreak(habit, completions);
  const isTodayCompleted = completions.some(
    (c) => c.completed_date === todayStr && isCompletionFulfilled(habit, c)
  );

  // Generate 90-day heatmap grid
  const lookback90Days = eachDayOfInterval({
    start: subDays(today, 89),
    end: today,
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300 pb-12">
      {/* Top Header & Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/habits"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
            aria-label="Back to habits"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">
                {habit.category}
              </Badge>
              {habit.archived && (
                <Badge variant="warning" className="text-xs">
                  Archived
                </Badge>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-0.5">
              {habit.name}
            </h1>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <Button
            asChild
            variant="outline"
            className="rounded-xl gap-1.5 border-slate-200 dark:border-slate-800"
          >
            <Link href={`/habits/${habit.id}/edit`}>
              <Edit2 className="h-3.5 w-3.5" />
              <span>Edit</span>
            </Link>
          </Button>

          <Button
            variant="outline"
            onClick={handleToggleArchive}
            className="rounded-xl gap-1.5 border-slate-200 dark:border-slate-800"
          >
            {habit.archived ? (
              <>
                <ArchiveRestore className="h-3.5 w-3.5 text-indigo-500" />
                <span>Restore</span>
              </>
            ) : (
              <>
                <Archive className="h-3.5 w-3.5" />
                <span>Archive</span>
              </>
            )}
          </Button>

          <Button
            variant="outline"
            onClick={() => setShowDeleteDialog(true)}
            className="rounded-xl gap-1.5 border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-900/50 dark:hover:bg-rose-950/30"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete</span>
          </Button>
        </div>
      </div>

      {/* Hero Habit Card */}
      <Card
        className="border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/90 overflow-hidden"
        style={{ borderLeft: `6px solid ${habit.color}` }}
      >
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl shadow-sm"
                style={{
                  backgroundColor: `${habit.color}25`,
                  color: habit.color,
                }}
              >
                <HabitIcon name={habit.icon} className="h-7 w-7" />
              </div>
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  {habit.name}
                </h2>
                {habit.description && (
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {habit.description}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 pt-1">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    Frequency: <strong className="capitalize">{habit.frequency}</strong> (
                    {habit.schedule.join(', ')})
                  </span>
                  {habit.reminder_enabled && habit.reminder_time && (
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      Reminder: <strong>{formatTime(habit.reminder_time)}</strong>
                    </span>
                  )}
                  {habit.habit_type === 'quantity' && (
                    <span className="flex items-center gap-1">
                      <Target className="h-3.5 w-3.5 text-slate-400" />
                      Target: <strong>{habit.target_value} {habit.target_unit}</strong>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Complete for Today CTA */}
            <div className="flex items-center gap-3">
              <Button
                onClick={() => handleToggleDateCompletion(todayStr)}
                className={cn(
                  'rounded-xl px-5 py-2.5 font-semibold transition-all gap-2',
                  isTodayCompleted
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md'
                )}
              >
                <Check className="h-4 w-4 stroke-[3]" />
                <span>{isTodayCompleted ? 'Completed Today 🎉' : 'Mark Done for Today'}</span>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 4 Key Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-slate-200/80 bg-white/90 shadow-xs dark:border-slate-800/80 dark:bg-slate-900/90">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Current Streak
              </p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {stats.current_streak} {stats.current_streak === 1 ? 'day' : 'days'}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
              <Flame className="h-5 w-5 fill-amber-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200/80 bg-white/90 shadow-xs dark:border-slate-800/80 dark:bg-slate-900/90">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Longest Streak
              </p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {stats.longest_streak} {stats.longest_streak === 1 ? 'day' : 'days'}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400">
              <Trophy className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200/80 bg-white/90 shadow-xs dark:border-slate-800/80 dark:bg-slate-900/90">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Total Completions
              </p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {stats.total_completions}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200/80 bg-white/90 shadow-xs dark:border-slate-800/80 dark:bg-slate-900/90">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Completion Rate
              </p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {stats.completion_rate}%
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/50 dark:text-violet-400">
              <TrendingUp className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 90-Day Calendar Heatmap */}
      <Card className="border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/90">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Calendar className="h-4 w-4 text-indigo-500" />
                <span>90-Day Activity Heatmap</span>
              </CardTitle>
              <CardDescription>
                Visual history of completed days over the past 3 months. Click any cell to toggle.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span>Less</span>
              <div className="flex items-center gap-1">
                <div className="h-3 w-3 rounded-xs bg-slate-100 dark:bg-slate-800" />
                <div
                  className="h-3 w-3 rounded-xs"
                  style={{ backgroundColor: `${habit.color}50` }}
                />
                <div
                  className="h-3 w-3 rounded-xs"
                  style={{ backgroundColor: habit.color }}
                />
              </div>
              <span>More</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="overflow-x-auto pb-2">
            <div className="flex flex-wrap gap-1.5 max-w-full">
              {lookback90Days.map((day) => {
                const dateStr = format(day, 'yyyy-MM-dd');
                const isScheduled = isHabitScheduledForDate(habit, day);
                const comp = completions.find((c) => c.completed_date === dateStr);
                const isDone = isCompletionFulfilled(habit, comp);
                const isTodayDate = isSameDay(day, today);

                return (
                  <button
                    key={dateStr}
                    type="button"
                    onClick={() => handleToggleDateCompletion(dateStr)}
                    title={`${format(day, 'MMM d, yyyy')} - ${
                      isDone ? 'Completed' : isScheduled ? 'Scheduled (Not completed)' : 'Off day'
                    }`}
                    className={cn(
                      'h-4 w-4 rounded-xs transition-all hover:scale-125 focus:outline-none',
                      isTodayDate && 'ring-2 ring-indigo-500 ring-offset-1',
                      isDone
                        ? ''
                        : isScheduled
                        ? 'bg-slate-200/80 dark:bg-slate-800/80 hover:bg-slate-300'
                        : 'bg-slate-100/50 dark:bg-slate-900/40 opacity-40'
                    )}
                    style={
                      isDone
                        ? {
                            backgroundColor: habit.color,
                            boxShadow: `0 0 6px ${habit.color}60`,
                          }
                        : {}
                    }
                  />
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity Log */}
      <Card className="border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/90">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
          <CardDescription>
            Logs of your recorded completions for this habit.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          {completions.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">
              No completions recorded yet. Complete today's habit to get started!
            </p>
          ) : (
            <div className="space-y-2 divide-y divide-slate-100 dark:divide-slate-800">
              {completions.slice(0, 10).map((comp) => (
                <div
                  key={comp.id}
                  className="flex items-center justify-between pt-2.5 pb-1 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      <Check className="h-4 w-4 stroke-[3]" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-slate-200">
                        {format(parseISO(comp.completed_date), 'EEEE, MMMM d, yyyy')}
                      </p>
                      <p className="text-xs text-slate-400">
                        Logged {comp.value} {habit.target_unit}
                      </p>
                    </div>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleToggleDateCompletion(comp.completed_date)}
                    className="text-xs text-slate-400 hover:text-rose-600"
                  >
                    Undo
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-rose-600 flex items-center gap-2">
              <Trash2 className="h-5 w-5" />
              <span>Delete "{habit.name}"?</span>
            </DialogTitle>
            <DialogDescription className="pt-2 text-slate-600 dark:text-slate-400">
              This will permanently delete this habit and all {completions.length} completion
              records associated with it. This action cannot be reversed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0 mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              disabled={isDeleting}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmDelete}
              isLoading={isDeleting}
              className="rounded-xl"
            >
              Delete Permanently
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
