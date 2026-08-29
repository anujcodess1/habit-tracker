'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/auth-provider';
import { apiClient } from '@/lib/api-client';
import {
  Habit,
  DayOfWeek,
  FrequencyType,
  HabitCategory,
  HabitType,
} from '@/types/database';
import {
  HABIT_CATEGORIES,
  HABIT_COLORS,
  HABIT_ICONS,
  DAYS_OF_WEEK,
} from '@/lib/constants';
import { HabitIcon } from '@/components/habits/habit-icon';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Sparkles, Calendar, Bell, Target } from 'lucide-react';

interface HabitFormProps {
  initialData?: Habit;
  isEdit?: boolean;
}

export function HabitForm({ initialData, isEdit = false }: HabitFormProps) {
  const { user } = useAuth();
  const router = useRouter();

  const [name, setName] = React.useState(initialData?.name || '');
  const [description, setDescription] = React.useState(initialData?.description || '');
  const [category, setCategory] = React.useState<HabitCategory | string>(
    initialData?.category || 'Health'
  );
  const [icon, setIcon] = React.useState(initialData?.icon || 'Sparkles');
  const [color, setColor] = React.useState(initialData?.color || '#6366f1');
  const [habitType, setHabitType] = React.useState<HabitType>(
    initialData?.habit_type || 'boolean'
  );
  const [targetValue, setTargetValue] = React.useState<number>(
    initialData?.target_value || 1
  );
  const [targetUnit, setTargetUnit] = React.useState(
    initialData?.target_unit || 'times'
  );
  const [frequency, setFrequency] = React.useState<FrequencyType>(
    initialData?.frequency || 'daily'
  );
  const [schedule, setSchedule] = React.useState<DayOfWeek[]>(
    initialData?.schedule || ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']
  );
  const [startDate, setStartDate] = React.useState(
    initialData?.start_date || format(new Date(), 'yyyy-MM-dd')
  );
  const [endDate, setEndDate] = React.useState(initialData?.end_date || '');
  const [hasEndDate, setHasEndDate] = React.useState(Boolean(initialData?.end_date));
  const [reminderEnabled, setReminderEnabled] = React.useState(
    initialData?.reminder_enabled || false
  );
  const [reminderTime, setReminderTime] = React.useState(
    initialData?.reminder_time || '08:00'
  );
  const [targetCompletions, setTargetCompletions] = React.useState<string>(
    initialData?.target_completions ? String(initialData.target_completions) : ''
  );

  const [isLoading, setIsLoading] = React.useState(false);
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const handleToggleDay = (dayKey: DayOfWeek) => {
    if (schedule.includes(dayKey)) {
      if (schedule.length === 1) {
        toast.warning('A habit must be scheduled for at least 1 day per week.');
        return;
      }
      setSchedule(schedule.filter((d) => d !== dayKey));
    } else {
      setSchedule([...schedule, dayKey]);
    }
  };

  const handleFrequencyChange = (val: FrequencyType) => {
    setFrequency(val);
    if (val === 'daily') {
      setSchedule(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']);
    } else if (val === 'weekdays') {
      setSchedule(['mon', 'tue', 'wed', 'thu', 'fri']);
    } else if (val === 'weekends') {
      setSchedule(['sat', 'sun']);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const newErrors: Record<string, string> = {};
    if (!name.trim()) {
      newErrors.name = 'Habit name is required';
    }
    if (habitType === 'quantity' && (!targetValue || targetValue <= 0)) {
      newErrors.targetValue = 'Target value must be greater than 0';
    }
    if (schedule.length === 0) {
      newErrors.schedule = 'Please select at least one day';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Please fix the form errors.');
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      const payload: Partial<Habit> = {
        name: name.trim(),
        description: description.trim() || null,
        category,
        icon,
        color,
        habit_type: habitType,
        target_value: habitType === 'quantity' ? Number(targetValue) : 1,
        target_unit: habitType === 'quantity' ? targetUnit.trim() || 'times' : 'times',
        frequency,
        schedule,
        start_date: startDate,
        end_date: hasEndDate && endDate ? endDate : null,
        target_completions: targetCompletions ? parseInt(targetCompletions, 10) : null,
        reminder_enabled: reminderEnabled,
        reminder_time: reminderEnabled && reminderTime ? reminderTime : null,
      };

      if (isEdit && initialData) {
        await apiClient.habits.update(initialData.id, payload);
        toast.success(`"${name}" updated successfully!`);
        router.push(`/habits/${initialData.id}`);
        router.refresh();
      } else {
        await apiClient.habits.create(payload);
        toast.success(`"${name}" habit created!`);
        router.push('/dashboard');
        router.refresh();
      }
    } catch (err: any) {
      console.error('Error saving habit:', err);
      toast.error(err.message || 'Failed to save habit.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl mx-auto pb-12">
      <Card className="border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/90">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-indigo-500" />
            <span>Habit Details</span>
          </CardTitle>
          <CardDescription>
            Give your habit a name, category, and visual identity.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Habit Name *
            </label>
            <Input
              placeholder="e.g. Read 20 pages, Morning Run, Meditate"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={errors.name}
              className="mt-1.5"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Description (Optional)
            </label>
            <Textarea
              placeholder="Why is this habit important to you? What is your routine?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="mt-1.5"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Category
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mt-1.5">
              {HABIT_CATEGORIES.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={cn(
                    'rounded-xl py-2 px-2.5 text-xs font-medium border transition-all text-center',
                    category === cat
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-300 font-semibold shadow-2xs'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400'
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Color Theme
            </label>
            <div className="flex items-center gap-2.5 flex-wrap mt-1.5">
              {HABIT_COLORS.map((c) => (
                <button
                  type="button"
                  key={c.value}
                  onClick={() => setColor(c.value)}
                  className={cn(
                    'h-8 w-8 rounded-xl transition-all duration-150 flex items-center justify-center',
                    color === c.value
                      ? 'ring-2 ring-offset-2 ring-indigo-500 scale-110 shadow-sm'
                      : 'hover:scale-105 opacity-80 hover:opacity-100'
                  )}
                  style={{ backgroundColor: c.value }}
                  aria-label={c.name}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Icon
            </label>
            <div className="grid grid-cols-6 sm:grid-cols-11 gap-2 mt-1.5 max-h-48 overflow-y-auto p-1 border rounded-xl border-slate-100 dark:border-slate-800">
              {HABIT_ICONS.map((item) => (
                <button
                  type="button"
                  key={item.name}
                  onClick={() => setIcon(item.name)}
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-xl transition-all',
                    icon === item.name
                      ? 'bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-400'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
                  )}
                  title={item.label}
                >
                  <HabitIcon name={item.name} className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/90">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Target className="h-5 w-5 text-indigo-500" />
            <span>Habit Type & Daily Goal</span>
          </CardTitle>
          <CardDescription>
            Choose whether to track a simple checkmark or a numeric quantity.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setHabitType('boolean')}
              className={cn(
                'flex flex-col items-start p-4 rounded-xl border text-left transition-all',
                habitType === 'boolean'
                  ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 dark:border-indigo-500 dark:bg-indigo-950/40 dark:text-indigo-200 shadow-xs'
                  : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60'
              )}
            >
              <span className="text-sm font-bold">Yes / No Habit</span>
              <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Completed with a single checkmark (e.g. Meditate, Journal, Walk).
              </span>
            </button>

            <button
              type="button"
              onClick={() => setHabitType('quantity')}
              className={cn(
                'flex flex-col items-start p-4 rounded-xl border text-left transition-all',
                habitType === 'quantity'
                  ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 dark:border-indigo-500 dark:bg-indigo-950/40 dark:text-indigo-200 shadow-xs'
                  : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60'
              )}
            >
              <span className="text-sm font-bold">Quantity Goal</span>
              <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Track numeric progress (e.g. 8 glasses of water, 10,000 steps).
              </span>
            </button>
          </div>

          {habitType === 'quantity' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Target Value *
                </label>
                <Input
                  type="number"
                  min="1"
                  step="any"
                  value={targetValue}
                  onChange={(e) => setTargetValue(Number(e.target.value))}
                  error={errors.targetValue}
                  className="mt-1.5"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Unit of Measurement
                </label>
                <Input
                  placeholder="e.g. glasses, pages, minutes, steps, km"
                  value={targetUnit}
                  onChange={(e) => setTargetUnit(e.target.value)}
                  className="mt-1.5"
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/90">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Calendar className="h-5 w-5 text-indigo-500" />
            <span>Schedule & Frequency</span>
          </CardTitle>
          <CardDescription>
            Specify which days this habit should be performed.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Frequency
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-1.5">
              {[
                { label: 'Every Day', value: 'daily' },
                { label: 'Weekdays', value: 'weekdays' },
                { label: 'Weekends', value: 'weekends' },
                { label: 'Custom Days', value: 'custom' },
              ].map((f) => (
                <button
                  type="button"
                  key={f.value}
                  onClick={() => handleFrequencyChange(f.value as FrequencyType)}
                  className={cn(
                    'rounded-xl py-2 px-3 text-xs font-medium border transition-all text-center',
                    frequency === f.value
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-300 font-semibold'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400'
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Active Days
            </label>
            <div className="grid grid-cols-7 gap-1.5 mt-1.5">
              {DAYS_OF_WEEK.map((d) => {
                const isSelected = schedule.includes(d.key);
                return (
                  <button
                    type="button"
                    key={d.key}
                    onClick={() => handleToggleDay(d.key)}
                    className={cn(
                      'flex flex-col items-center justify-center rounded-xl p-2.5 text-xs font-bold transition-all border',
                      isSelected
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs dark:border-indigo-500 dark:bg-indigo-500'
                        : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400'
                    )}
                  >
                    <span>{d.short}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Start Date
              </label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1.5"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  End Date (Optional)
                </label>
                <button
                  type="button"
                  onClick={() => setHasEndDate(!hasEndDate)}
                  className="text-xs text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  {hasEndDate ? 'Remove End Date' : 'Set End Date'}
                </button>
              </div>
              {hasEndDate ? (
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="mt-1.5"
                />
              ) : (
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-3">
                  No end date (ongoing habit)
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/90">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <Bell className="h-5 w-5 text-indigo-500" />
                <span>Daily Reminder</span>
              </CardTitle>
              <CardDescription>
                Get a reminder notification when it's time to build your habit.
              </CardDescription>
            </div>
            <Switch
              checked={reminderEnabled}
              onCheckedChange={setReminderEnabled}
            />
          </div>
        </CardHeader>
        {reminderEnabled && (
          <CardContent className="pt-0">
            <div className="max-w-xs">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Reminder Time
              </label>
              <Input
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className="mt-1.5"
              />
            </div>
          </CardContent>
        )}
      </Card>

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isLoading}
          className="rounded-xl px-5"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          isLoading={isLoading}
          className="rounded-xl px-7 bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md hover:from-indigo-700 hover:to-violet-700 font-semibold"
        >
          {isEdit ? 'Save Changes' : 'Create Habit'}
        </Button>
      </div>
    </form>
  );
}
