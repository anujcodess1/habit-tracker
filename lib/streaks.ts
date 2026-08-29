import {
  Habit,
  HabitCompletion,
  StreakStats,
  DailySummary,
  AnalyticsData,
  DayOfWeek,
} from '@/types/database';
import {
  parseISO,
  format,
  subDays,
  isBefore,
  isAfter,
  startOfDay,
  eachDayOfInterval,
} from 'date-fns';

const DAY_MAP: Record<number, DayOfWeek> = {
  0: 'sun',
  1: 'mon',
  2: 'tue',
  3: 'wed',
  4: 'thu',
  5: 'fri',
  6: 'sat',
};

export function isHabitScheduledForDate(habit: Habit, date: Date | string): boolean {
  const targetDate = typeof date === 'string' ? parseISO(date) : date;
  const targetStartOfDay = startOfDay(targetDate);

  if (habit.start_date) {
    const startDate = startOfDay(parseISO(habit.start_date));
    if (isBefore(targetStartOfDay, startDate)) {
      return false;
    }
  }

  if (habit.end_date) {
    const endDate = startOfDay(parseISO(habit.end_date));
    if (isAfter(targetStartOfDay, endDate)) {
      return false;
    }
  }

  const dayOfWeek = DAY_MAP[targetDate.getDay()];

  switch (habit.frequency) {
    case 'daily':
      return true;
    case 'weekdays':
      return ['mon', 'tue', 'wed', 'thu', 'fri'].includes(dayOfWeek);
    case 'weekends':
      return ['sat', 'sun'].includes(dayOfWeek);
    case 'custom':
    case 'weekly_x':
    case 'monthly_x':
    default:
      return Array.isArray(habit.schedule) && habit.schedule.includes(dayOfWeek);
  }
}

export function isCompletionFulfilled(habit: Habit, completion?: HabitCompletion): boolean {
  if (!completion) return false;
  if (habit.habit_type === 'boolean') {
    return completion.value >= 1;
  }
  return completion.value >= habit.target_value;
}

export function calculateHabitStreak(
  habit: Habit,
  completions: HabitCompletion[] = []
): StreakStats {
  const completionMap = new Map<string, HabitCompletion>();
  completions.forEach((c) => {
    if (c.habit_id === habit.id) {
      completionMap.set(c.completed_date, c);
    }
  });

  const today = startOfDay(new Date());
  const todayStr = format(today, 'yyyy-MM-dd');
  const habitStart = habit.start_date ? startOfDay(parseISO(habit.start_date)) : today;

  let totalCompletions = 0;
  completionMap.forEach((comp) => {
    if (isCompletionFulfilled(habit, comp)) {
      totalCompletions += 1;
    }
  });

  let totalScheduledDays = 0;
  let scheduledCompletedDays = 0;

  if (!isAfter(habitStart, today)) {
    const daysInterval = eachDayOfInterval({ start: habitStart, end: today });
    daysInterval.forEach((d) => {
      const dStr = format(d, 'yyyy-MM-dd');
      if (isHabitScheduledForDate(habit, d)) {
        totalScheduledDays += 1;
        const comp = completionMap.get(dStr);
        if (isCompletionFulfilled(habit, comp)) {
          scheduledCompletedDays += 1;
        }
      }
    });
  }

  const completionRate =
    totalScheduledDays > 0 ? Math.round((scheduledCompletedDays / totalScheduledDays) * 100) : 0;

  let currentStreak = 0;
  const todayComp = completionMap.get(todayStr);
  if (isCompletionFulfilled(habit, todayComp)) {
    currentStreak += 1;
  }

  let cursor = subDays(today, 1);
  const maxLookbackDays = 365 * 2;

  for (let i = 0; i < maxLookbackDays; i++) {
    if (isBefore(cursor, habitStart)) {
      break;
    }

    if (isHabitScheduledForDate(habit, cursor)) {
      const cStr = format(cursor, 'yyyy-MM-dd');
      const comp = completionMap.get(cStr);

      if (isCompletionFulfilled(habit, comp)) {
        currentStreak += 1;
      } else {
        break;
      }
    }

    cursor = subDays(cursor, 1);
  }

  let longestStreak = 0;
  let runningStreak = 0;

  if (!isAfter(habitStart, today)) {
    const allDays = eachDayOfInterval({ start: habitStart, end: today });
    allDays.forEach((d) => {
      if (isHabitScheduledForDate(habit, d)) {
        const dStr = format(d, 'yyyy-MM-dd');
        const comp = completionMap.get(dStr);

        if (isCompletionFulfilled(habit, comp)) {
          runningStreak += 1;
          if (runningStreak > longestStreak) {
            longestStreak = runningStreak;
          }
        } else {
          runningStreak = 0;
        }
      }
    });
  }

  if (currentStreak > longestStreak) {
    longestStreak = currentStreak;
  }

  return {
    current_streak: currentStreak,
    longest_streak: longestStreak,
    total_completions: totalCompletions,
    completion_rate: completionRate,
  };
}

export function calculateDailySummary(
  habits: Habit[],
  completions: HabitCompletion[],
  date: Date | string
): DailySummary {
  const targetDate = typeof date === 'string' ? parseISO(date) : date;
  const dateStr = format(targetDate, 'yyyy-MM-dd');

  const scheduledHabits = habits.filter((h) => !h.archived && isHabitScheduledForDate(h, targetDate));

  if (scheduledHabits.length === 0) {
    return {
      date: dateStr,
      total_habits: 0,
      completed_habits: 0,
      percentage: 0,
      is_perfect: false,
    };
  }

  let completedCount = 0;
  scheduledHabits.forEach((habit) => {
    const comp = completions.find(
      (c) => c.habit_id === habit.id && c.completed_date === dateStr
    );
    if (isCompletionFulfilled(habit, comp)) {
      completedCount += 1;
    }
  });

  const percentage = Math.round((completedCount / scheduledHabits.length) * 100);

  return {
    date: dateStr,
    total_habits: scheduledHabits.length,
    completed_habits: completedCount,
    percentage,
    is_perfect: completedCount === scheduledHabits.length && scheduledHabits.length > 0,
  };
}

export function calculateAnalytics(
  habits: Habit[],
  completions: HabitCompletion[],
  daysCount: number = 30
): AnalyticsData {
  const activeHabits = habits.filter((h) => !h.archived);
  const today = startOfDay(new Date());

  const startDate = subDays(today, daysCount - 1);
  const dateInterval = eachDayOfInterval({ start: startDate, end: today });

  const trendData = dateInterval.map((d) => {
    const summary = calculateDailySummary(activeHabits, completions, d);
    return {
      date: format(d, 'MMM dd'),
      rate: summary.percentage,
      completed: summary.completed_habits,
      total: summary.total_habits,
    };
  });

  const dayStats: Record<string, { completed: number; total: number }> = {
    Mon: { completed: 0, total: 0 },
    Tue: { completed: 0, total: 0 },
    Wed: { completed: 0, total: 0 },
    Thu: { completed: 0, total: 0 },
    Fri: { completed: 0, total: 0 },
    Sat: { completed: 0, total: 0 },
    Sun: { completed: 0, total: 0 },
  };

  const lookback90 = eachDayOfInterval({ start: subDays(today, 89), end: today });
  lookback90.forEach((d) => {
    const dayLabel = format(d, 'EEE');
    const summary = calculateDailySummary(activeHabits, completions, d);
    if (dayStats[dayLabel] && summary.total_habits > 0) {
      dayStats[dayLabel].total += summary.total_habits;
      dayStats[dayLabel].completed += summary.completed_habits;
    }
  });

  const weeklyBreakdown = Object.entries(dayStats).map(([day, stat]) => ({
    day,
    completed: stat.completed,
    total: stat.total,
    rate: stat.total > 0 ? Math.round((stat.completed / stat.total) * 100) : 0,
  }));

  let bestDay = 'Monday';
  let bestDayRate = -1;
  weeklyBreakdown.forEach((w) => {
    if (w.rate > bestDayRate && w.total > 0) {
      bestDayRate = w.rate;
      bestDay = w.day;
    }
  });

  const catMap: Record<string, { count: number; completions: number; color: string }> = {};
  activeHabits.forEach((h) => {
    const cat = h.category || 'General';
    if (!catMap[cat]) {
      catMap[cat] = { count: 0, completions: 0, color: h.color || '#6366f1' };
    }
    catMap[cat].count += 1;
    const hComps = completions.filter((c) => c.habit_id === h.id && isCompletionFulfilled(h, c));
    catMap[cat].completions += hComps.length;
  });

  const categoryBreakdown = Object.entries(catMap).map(([category, val]) => ({
    category,
    count: val.count,
    completions: val.completions,
    color: val.color,
  }));

  let overallBestStreak = 0;
  let longestAllTime = 0;
  let totalCompsAll = 0;
  let mostConsistent: AnalyticsData['most_consistent_habit'] = null;
  let leastConsistent: AnalyticsData['least_consistent_habit'] = null;

  let maxRate = -1;
  let minRate = 101;

  activeHabits.forEach((h) => {
    const stats = calculateHabitStreak(h, completions);
    if (stats.current_streak > overallBestStreak) {
      overallBestStreak = stats.current_streak;
    }
    if (stats.longest_streak > longestAllTime) {
      longestAllTime = stats.longest_streak;
    }
    totalCompsAll += stats.total_completions;

    if (stats.completion_rate > maxRate) {
      maxRate = stats.completion_rate;
      mostConsistent = {
        id: h.id,
        name: h.name,
        rate: stats.completion_rate,
        icon: h.icon,
        color: h.color,
      };
    }

    if (stats.completion_rate < minRate && stats.completion_rate >= 0) {
      minRate = stats.completion_rate;
      leastConsistent = {
        id: h.id,
        name: h.name,
        rate: stats.completion_rate,
        icon: h.icon,
        color: h.color,
      };
    }
  });

  const last7Days = trendData.slice(-7);
  const last7Rate =
    last7Days.length > 0
      ? Math.round(last7Days.reduce((acc, curr) => acc + curr.rate, 0) / last7Days.length)
      : 0;

  const monthRate =
    trendData.length > 0
      ? Math.round(trendData.reduce((acc, curr) => acc + curr.rate, 0) / trendData.length)
      : 0;

  return {
    completion_rate_overall: monthRate,
    completion_rate_week: last7Rate,
    completion_rate_month: monthRate,
    total_completions: totalCompsAll,
    current_best_streak: overallBestStreak,
    longest_all_time_streak: longestAllTime,
    average_daily_completion: monthRate,
    most_consistent_habit: mostConsistent,
    least_consistent_habit: leastConsistent,
    best_day: bestDay,
    best_month: format(new Date(), 'MMMM'),
    trend_data: trendData,
    weekly_breakdown: weeklyBreakdown,
    category_breakdown: categoryBreakdown,
  };
}
