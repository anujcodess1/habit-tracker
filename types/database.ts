export type HabitType = 'boolean' | 'quantity';

export type FrequencyType = 'daily' | 'weekdays' | 'weekends' | 'custom' | 'weekly_x' | 'monthly_x';

export type DayOfWeek = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type HabitCategory =
  | 'Health'
  | 'Fitness'
  | 'Study'
  | 'Productivity'
  | 'Personal'
  | 'Finance'
  | 'Mindfulness'
  | 'Nutrition'
  | 'Social'
  | 'Other';

export interface Profile {
  id: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  timezone: string;
  date_of_birth: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserSettings {
  user_id: string;
  theme: 'light' | 'dark' | 'system';
  timezone: string;
  week_start: 'monday' | 'sunday';
  date_format: 'YYYY-MM-DD' | 'MM/DD/YYYY' | 'DD/MM/YYYY';
  email_notifications: boolean;
  habit_reminders: boolean;
  weekly_summary: boolean;
  streak_reminders: boolean;
  created_at: string;
  updated_at: string;
}

export interface Habit {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  icon: string;
  color: string;
  category: HabitCategory | string;
  habit_type: HabitType;
  target_value: number;
  target_unit: string;
  frequency: FrequencyType;
  schedule: DayOfWeek[];
  target_days_per_week?: number;
  start_date: string;
  end_date: string | null;
  target_completions: number | null;
  reminder_enabled: boolean;
  reminder_time: string | null;
  archived: boolean;
  position: number;
  created_at: string;
  updated_at: string;
}

export interface HabitCompletion {
  id: string;
  habit_id: string;
  user_id: string;
  completed_date: string; // YYYY-MM-DD
  value: number;
  notes: string | null;
  completed_at: string;
}

export interface HabitWithCompletion extends Habit {
  completed_today?: boolean;
  today_value?: number;
  current_streak?: number;
  longest_streak?: number;
  total_completions?: number;
  completion_rate?: number;
  completions?: HabitCompletion[];
}

export interface StreakStats {
  current_streak: number;
  longest_streak: number;
  total_completions: number;
  completion_rate: number;
  best_day_of_week?: string;
}

export interface DailySummary {
  date: string;
  total_habits: number;
  completed_habits: number;
  percentage: number;
  is_perfect: boolean;
}

export interface AnalyticsData {
  completion_rate_overall: number;
  completion_rate_week: number;
  completion_rate_month: number;
  total_completions: number;
  current_best_streak: number;
  longest_all_time_streak: number;
  average_daily_completion: number;
  most_consistent_habit: { id: string; name: string; rate: number; icon: string; color: string } | null;
  least_consistent_habit: { id: string; name: string; rate: number; icon: string; color: string } | null;
  best_day: string;
  best_month: string;
  trend_data: { date: string; rate: number; completed: number; total: number }[];
  weekly_breakdown: { day: string; rate: number; completed: number; total: number }[];
  category_breakdown: { category: string; count: number; completions: number; color: string }[];
}

export interface CreateHabitInput {
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  category?: HabitCategory | string;
  habit_type?: HabitType;
  target_value?: number;
  target_unit?: string;
  frequency?: FrequencyType;
  schedule?: DayOfWeek[];
  target_days_per_week?: number;
  start_date?: string;
  end_date?: string | null;
  target_completions?: number | null;
  reminder_enabled?: boolean;
  reminder_time?: string | null;
}

export interface UpdateHabitInput extends Partial<CreateHabitInput> {
  archived?: boolean;
}
