'use client';

import * as React from 'react';
import { useAuth } from '@/components/providers/auth-provider';
import { apiClient } from '@/lib/api-client';
import { Habit, HabitCompletion } from '@/types/database';
import { calculateAnalytics, calculateHabitStreak } from '@/lib/streaks';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { HabitIcon } from '@/components/habits/habit-icon';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  TrendingUp,
  Flame,
  Trophy,
  CheckCircle2,
  PieChart as PieIcon,
  BarChart3,
  Award,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

export default function AnalyticsPage() {
  const { user } = useAuth();

  const [habits, setHabits] = React.useState<Habit[]>([]);
  const [completions, setCompletions] = React.useState<HabitCompletion[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [timeRange, setTimeRange] = React.useState<7 | 30 | 90 | 365>(30);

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
      console.error('Error fetching analytics data:', err);
      toast.error('Failed to load analytics data.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const analytics = React.useMemo(() => {
    return calculateAnalytics(habits, completions, timeRange);
  }, [habits, completions, timeRange]);

  // Habit rankings
  const habitRankings = React.useMemo(() => {
    return habits
      .filter((h) => !h.archived)
      .map((h) => {
        const stats = calculateHabitStreak(h, completions);
        return {
          id: h.id,
          name: h.name,
          icon: h.icon,
          color: h.color,
          category: h.category,
          stats,
        };
      })
      .sort((a, b) => b.stats.completion_rate - a.stats.completion_rate);
  }, [habits, completions]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-44" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
        </div>
        <Skeleton className="h-72 rounded-3xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-64 rounded-3xl" />
          <Skeleton className="h-64 rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300 pb-12">
      {/* Top Header & Range Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Performance Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Gain deep insights into your habit trends, consistency streaks, and progress over time.
          </p>
        </div>

        {/* Time range pill selector */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl self-start sm:self-auto">
          {[
            { label: '7 Days', value: 7 },
            { label: '30 Days', value: 30 },
            { label: '3 Months', value: 90 },
            { label: '1 Year', value: 365 },
          ].map((t) => (
            <button
              key={t.value}
              onClick={() => setTimeRange(t.value as any)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
                timeRange === t.value
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-slate-200/80 bg-white/90 shadow-xs dark:border-slate-800/80 dark:bg-slate-900/90">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Avg. Completion Rate
              </p>
              <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">
                {analytics.completion_rate_overall}%
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">Over selected period</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400">
              <TrendingUp className="h-5 w-5" />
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
                {analytics.total_completions}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">All-time checkmarks</p>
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
                Longest Streak
              </p>
              <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
                {analytics.longest_all_time_streak} {analytics.longest_all_time_streak === 1 ? 'day' : 'days'}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">All-time best run</p>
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
                Most Consistent Day
              </p>
              <p className="text-2xl font-bold text-violet-600 dark:text-violet-400 mt-1">
                {analytics.best_day}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">Highest success rate</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/50 dark:text-violet-400">
              <Trophy className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Trend Area Chart */}
      <Card className="border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/90">
        <CardHeader>
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-indigo-500" />
            <span>Habit Completion Rate Over Time</span>
          </CardTitle>
          <CardDescription>
            Daily percentage of scheduled habits completed over the last {timeRange} days.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={analytics.trend_data}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="rateGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: '#888888' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 11, fill: '#888888' }}
                  tickFormatter={(val) => `${val}%`}
                  tickLine={false}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="rounded-xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                            {label}
                          </p>
                          <p className="text-sm font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
                            {data.rate}% completed
                          </p>
                          <p className="text-xs text-slate-400">
                            {data.completed} of {data.total} habits
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="rate"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#rateGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* 2-Column: Day-of-Week Bar Chart & Category Donut */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Weekly Breakdown Bar Chart */}
        <Card className="border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/90">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-indigo-500" />
              <span>Day-of-Week Consistency</span>
            </CardTitle>
            <CardDescription>
              Which days of the week are you most consistent?
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.weekly_breakdown}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 11, fill: '#888888' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 11, fill: '#888888' }}
                    tickFormatter={(val) => `${val}%`}
                    tickLine={false}
                  />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        const d = payload[0].payload;
                        return (
                          <div className="rounded-xl border border-slate-200 bg-white/95 p-2.5 shadow-md dark:border-slate-800 dark:bg-slate-900">
                            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                              {label}
                            </p>
                            <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                              {d.rate}% average rate
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {d.completed}/{d.total} completed
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar
                    dataKey="rate"
                    fill="#6366f1"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Category Breakdown */}
        <Card className="border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/90">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <PieIcon className="h-4 w-4 text-indigo-500" />
              <span>Category Distribution</span>
            </CardTitle>
            <CardDescription>
              Habit distribution across life categories.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            {analytics.category_breakdown.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-12">
                No categories to display yet.
              </p>
            ) : (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 h-60">
                <div className="h-48 w-48 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={analytics.category_breakdown}
                        dataKey="count"
                        nameKey="category"
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={75}
                        paddingAngle={3}
                      >
                        {analytics.category_breakdown.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={entry.color || '#6366f1'}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Legend labels */}
                <div className="flex flex-col gap-1.5 w-full max-h-48 overflow-y-auto pr-2">
                  {analytics.category_breakdown.map((item) => (
                    <div
                      key={item.category}
                      className="flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {item.category}
                        </span>
                      </div>
                      <span className="text-slate-400 font-bold">
                        {item.count} habits
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Habit Consistency Rankings Table */}
      <Card className="border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/90">
        <CardHeader>
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Award className="h-4 w-4 text-indigo-500" />
            <span>Habit Consistency Leaderboard</span>
          </CardTitle>
          <CardDescription>
            Ranking of your habits by completion rate and active streak.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          {habitRankings.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">
              No habits created yet.
            </p>
          ) : (
            <div className="space-y-3">
              {habitRankings.map((h, index) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-100 bg-slate-50/50 dark:border-slate-800/60 dark:bg-slate-800/20"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-slate-400 w-4 text-center">
                      #{index + 1}
                    </span>
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor: `${h.color}20`,
                        color: h.color,
                      }}
                    >
                      <HabitIcon name={h.icon} className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-slate-800 dark:text-slate-200">
                        {h.name}
                      </p>
                      <span className="text-[11px] text-slate-400">
                        {h.category} • {h.stats.total_completions} total completions
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400">
                      <Flame className="h-3.5 w-3.5 fill-amber-500" />
                      <span>{h.stats.current_streak}d</span>
                    </div>

                    <div className="w-16 text-right">
                      <span className="text-sm font-extrabold text-indigo-600 dark:text-indigo-400">
                        {h.stats.completion_rate}%
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
