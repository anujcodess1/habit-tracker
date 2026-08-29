'use client';

import * as React from 'react';
import { useAuth } from '@/components/providers/auth-provider';
import { apiClient } from '@/lib/api-client';
import { Habit, HabitCompletion, HabitWithCompletion } from '@/types/database';
import {
  isHabitScheduledForDate,
  calculateHabitStreak,
  calculateAnalytics,
  isCompletionFulfilled,
} from '@/lib/streaks';
import { format, startOfDay } from 'date-fns';
import { GreetingHeader } from '@/components/dashboard/greeting-header';
import { StatCards } from '@/components/dashboard/stat-cards';
import { DailyProgressRing } from '@/components/dashboard/daily-progress-ring';
import { WeeklyOverviewChart } from '@/components/dashboard/weekly-overview-chart';
import { TodayHabitsList } from '@/components/dashboard/today-habits-list';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';

export default function DashboardPage() {
  const { user } = useAuth();
  const [habits, setHabits] = React.useState<Habit[]>([]);
  const [completions, setCompletions] = React.useState<HabitCompletion[]>([]);
  const [loading, setLoading] = React.useState(true);

  const today = startOfDay(new Date());
  const todayStr = format(today, 'yyyy-MM-dd');

  // Load habits and completions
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
      console.error('Error fetching habits data:', err);
      toast.error('Failed to load habits data');
    } finally {
      setLoading(false);
    }
  }, [user]);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  // Compute Today's Habits with streak and completion status
  const todayHabitsWithStatus: HabitWithCompletion[] = React.useMemo(() => {
    return habits
      .filter((h) => !h.archived && isHabitScheduledForDate(h, today))
      .map((h) => {
        const todayComp = completions.find(
          (c) => c.habit_id === h.id && c.completed_date === todayStr
        );
        const streakStats = calculateHabitStreak(h, completions);

        return {
          ...h,
          completed_today: isCompletionFulfilled(h, todayComp),
          today_value: todayComp ? todayComp.value : 0,
          current_streak: streakStats.current_streak,
          longest_streak: streakStats.longest_streak,
          total_completions: streakStats.total_completions,
          completion_rate: streakStats.completion_rate,
        };
      });
  }, [habits, completions, today, todayStr]);

  // Handle completion toggle
  const handleToggleComplete = async (
    habitId: string,
    completed: boolean,
    value: number = 1
  ) => {
    if (!user) return;

    // Optimistic UI Update
    const previousCompletions = [...completions];
    const existingIndex = completions.findIndex(
      (c) => c.habit_id === habitId && c.completed_date === todayStr
    );

    let updatedCompletions: HabitCompletion[];
    if (existingIndex >= 0) {
      if (value === 0 && !completed) {
        // Remove completion
        updatedCompletions = completions.filter((_, idx) => idx !== existingIndex);
      } else {
        // Update existing completion
        updatedCompletions = completions.map((c, idx) =>
          idx === existingIndex ? { ...c, value, completed_at: new Date().toISOString() } : c
        );
      }
    } else {
      // Add new completion
      const newComp: HabitCompletion = {
        id: `temp-${Date.now()}`,
        habit_id: habitId,
        user_id: user.id,
        completed_date: todayStr,
        value,
        notes: null,
        completed_at: new Date().toISOString(),
      };
      updatedCompletions = [...completions, newComp];
    }

    setCompletions(updatedCompletions);

    try {
      if (value === 0 && !completed) {
        await apiClient.completions.delete(habitId, todayStr);
      } else {
        const res = await apiClient.completions.record({
          habit_id: habitId,
          completed_date: todayStr,
          value,
        });

        if (res.completion) {
          setCompletions((prev) =>
            prev.map((c) =>
              c.habit_id === habitId && c.completed_date === todayStr ? res.completion! : c
            )
          );
        }
      }
    } catch (err) {
      console.error('Error toggling completion in DB:', err);
      // Revert optimistic update
      setCompletions(previousCompletions);
      toast.error('Failed to sync completion with database.');
    }
  };

  // Handle Archive Habit
  const handleArchiveHabit = async (habitId: string) => {
    try {
      await apiClient.habits.update(habitId, { archived: true });
      setHabits((prev) =>
        prev.map((h) => (h.id === habitId ? { ...h, archived: true } : h))
      );
      toast.success('Habit moved to archive.');
    } catch (err) {
      console.error('Error archiving habit:', err);
      toast.error('Could not archive habit.');
    }
  };

  // Handle Delete Habit
  const handleDeleteHabit = async (habitId: string) => {
    try {
      await apiClient.habits.delete(habitId);
      setHabits((prev) => prev.filter((h) => h.id !== habitId));
      setCompletions((prev) => prev.filter((c) => c.habit_id !== habitId));
      toast.success('Habit deleted.');
    } catch (err) {
      console.error('Error deleting habit:', err);
      toast.error('Could not delete habit.');
    }
  };

  // Calculate high-level stats
  const completedTodayCount = todayHabitsWithStatus.filter((h) =>
    h.habit_type === 'boolean'
      ? h.completed_today
      : (h.today_value || 0) >= (h.target_value || 1)
  ).length;

  const totalTodayCount = todayHabitsWithStatus.length;

  const bestActiveStreak = Math.max(
    0,
    ...todayHabitsWithStatus.map((h) => h.current_streak || 0)
  );

  const analytics = calculateAnalytics(habits, completions, 30);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-10 w-80" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-44 md:col-span-2 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
        </div>
        <div className="space-y-3">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-20 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Greeting and Action */}
      <GreetingHeader />

      {/* Primary Statistics Cards */}
      <StatCards
        completedToday={completedTodayCount}
        totalToday={totalTodayCount}
        bestStreak={bestActiveStreak}
        overallRate={analytics.completion_rate_overall}
      />

      {/* Progress Ring & Weekly Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-1">
          <DailyProgressRing
            completed={completedTodayCount}
            total={totalTodayCount}
          />
        </div>
        <div className="lg:col-span-2">
          <WeeklyOverviewChart habits={habits} completions={completions} />
        </div>
      </div>

      {/* Today's Habits List */}
      <TodayHabitsList
        habits={todayHabitsWithStatus}
        dateStr={todayStr}
        onToggleComplete={handleToggleComplete}
        onArchive={handleArchiveHabit}
        onDelete={handleDeleteHabit}
      />
    </div>
  );
}
