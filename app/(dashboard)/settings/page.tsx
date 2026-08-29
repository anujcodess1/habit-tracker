'use client';

import * as React from 'react';
import { useAuth } from '@/components/providers/auth-provider';
import { apiClient } from '@/lib/api-client';
import { useTheme } from 'next-themes';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Sun,
  Moon,
  Monitor,
  Bell,
  Globe,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export default function SettingsPage() {
  const { user, settings, updateSettingsState, signOut } = useAuth();
  const { theme, setTheme } = useTheme();

  // Settings states
  const [selectedTheme, setSelectedTheme] = React.useState<'light' | 'dark' | 'system'>(
    settings?.theme || 'system'
  );
  const [timezone, setTimezone] = React.useState(
    settings?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  );
  const [weekStart, setWeekStart] = React.useState<'monday' | 'sunday'>(
    settings?.week_start || 'monday'
  );
  const [dateFormat, setDateFormat] = React.useState<'YYYY-MM-DD' | 'MM/DD/YYYY' | 'DD/MM/YYYY'>(
    settings?.date_format || 'YYYY-MM-DD'
  );
  const [emailNotifs, setEmailNotifs] = React.useState(
    settings?.email_notifications ?? true
  );
  const [habitReminders, setHabitReminders] = React.useState(
    settings?.habit_reminders ?? true
  );
  const [weeklySummary, setWeeklySummary] = React.useState(
    settings?.weekly_summary ?? true
  );
  const [streakReminders, setStreakReminders] = React.useState(
    settings?.streak_reminders ?? true
  );

  const [isSaving, setIsSaving] = React.useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);

  React.useEffect(() => {
    if (settings) {
      setSelectedTheme(settings.theme || 'system');
      setTimezone(settings.timezone || 'UTC');
      setWeekStart(settings.week_start || 'monday');
      setDateFormat(settings.date_format || 'YYYY-MM-DD');
      setEmailNotifs(settings.email_notifications);
      setHabitReminders(settings.habit_reminders);
      setWeeklySummary(settings.weekly_summary);
      setStreakReminders(settings.streak_reminders);
    }
  }, [settings]);

  // Handle Save Preferences
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSaving(true);
    try {
      const res = await apiClient.settings.update({
        theme: selectedTheme,
        timezone,
        week_start: weekStart,
        date_format: dateFormat,
        email_notifications: emailNotifs,
        habit_reminders: habitReminders,
        weekly_summary: weeklySummary,
        streak_reminders: streakReminders,
      });

      if (res.settings) {
        updateSettingsState(res.settings);
        setTheme(selectedTheme);
        toast.success('Settings saved successfully!');
      }
    } catch (err: any) {
      console.error('Error saving settings:', err);
      toast.error(err.message || 'Failed to save settings.');
    } finally {
      setIsSaving(false);
    }
  };

  // Handle Theme Change immediately
  const handleThemeSwitch = (t: 'light' | 'dark' | 'system') => {
    setSelectedTheme(t);
    setTheme(t);
  };

  // Account deletion
  const handleDeleteAccount = async () => {
    if (!user) return;
    setIsDeleting(true);
    try {
      await apiClient.profile.delete();
      toast.success('Account deleted.');
      await signOut();
    } catch (err: any) {
      console.error('Error deleting account:', err);
      toast.error(err.message || 'Failed to delete account.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 max-w-4xl mx-auto pb-16">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Customize your interface, regional preferences, and notification triggers.
        </p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        <Card className="border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/90">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Sun className="h-4 w-4 text-indigo-500" />
              <span>Appearance</span>
            </CardTitle>
            <CardDescription>
              Select how HabitFlow looks on your device.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3 max-w-md">
              <button
                type="button"
                onClick={() => handleThemeSwitch('light')}
                className={cn(
                  'flex flex-col items-center justify-center p-4 rounded-2xl border transition-all gap-2',
                  selectedTheme === 'light'
                    ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 dark:border-indigo-500 dark:bg-indigo-950/40 dark:text-indigo-200 ring-2 ring-indigo-500'
                    : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60'
                )}
              >
                <Sun className="h-6 w-6 text-amber-500" />
                <span className="text-xs font-bold">Light</span>
              </button>

              <button
                type="button"
                onClick={() => handleThemeSwitch('dark')}
                className={cn(
                  'flex flex-col items-center justify-center p-4 rounded-2xl border transition-all gap-2',
                  selectedTheme === 'dark'
                    ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 dark:border-indigo-500 dark:bg-indigo-950/40 dark:text-indigo-200 ring-2 ring-indigo-500'
                    : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60'
                )}
              >
                <Moon className="h-6 w-6 text-indigo-400" />
                <span className="text-xs font-bold">Dark</span>
              </button>

              <button
                type="button"
                onClick={() => handleThemeSwitch('system')}
                className={cn(
                  'flex flex-col items-center justify-center p-4 rounded-2xl border transition-all gap-2',
                  selectedTheme === 'system'
                    ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 dark:border-indigo-500 dark:bg-indigo-950/40 dark:text-indigo-200 ring-2 ring-indigo-500'
                    : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60'
                )}
              >
                <Monitor className="h-6 w-6 text-slate-500" />
                <span className="text-xs font-bold">System</span>
              </button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/90">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Globe className="h-4 w-4 text-indigo-500" />
              <span>Regional & Calendar Preferences</span>
            </CardTitle>
            <CardDescription>
              Configure how calendars and dates are displayed.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Timezone
                </label>
                <Input
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  placeholder="e.g. America/New_York"
                  className="mt-1.5"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Week Starts On
                </label>
                <Select
                  value={weekStart}
                  onValueChange={(val: 'monday' | 'sunday') => setWeekStart(val)}
                >
                  <SelectTrigger className="mt-1.5 w-full">
                    <SelectValue placeholder="Week starts on" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monday">Monday</SelectItem>
                    <SelectItem value="sunday">Sunday</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Date Format
              </label>
              <Select
                value={dateFormat}
                onValueChange={(val: any) => setDateFormat(val)}
              >
                <SelectTrigger className="mt-1.5 max-w-sm">
                  <SelectValue placeholder="Date format" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="YYYY-MM-DD">YYYY-MM-DD (2026-08-29)</SelectItem>
                  <SelectItem value="MM/DD/YYYY">MM/DD/YYYY (08/29/2026)</SelectItem>
                  <SelectItem value="DD/MM/YYYY">DD/MM/YYYY (29/08/2026)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/90">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Bell className="h-4 w-4 text-indigo-500" />
              <span>Notifications & Reminders</span>
            </CardTitle>
            <CardDescription>
              Choose which notifications you wish to receive.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 divide-y divide-slate-100 dark:divide-slate-800">
            <div className="flex items-center justify-between pt-1">
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Habit Reminders
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Receive daily alerts for your scheduled habits.
                </p>
              </div>
              <Switch
                checked={habitReminders}
                onCheckedChange={setHabitReminders}
              />
            </div>

            <div className="flex items-center justify-between pt-3">
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Streak Protection Alerts
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Get notified before the day ends if an active streak is at risk.
                </p>
              </div>
              <Switch
                checked={streakReminders}
                onCheckedChange={setStreakReminders}
              />
            </div>

            <div className="flex items-center justify-between pt-3">
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Weekly Summary Digest
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Receive an email report with your weekly completion rate and achievements.
                </p>
              </div>
              <Switch
                checked={weeklySummary}
                onCheckedChange={setWeeklySummary}
              />
            </div>

            <div className="flex items-center justify-between pt-3">
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Product Updates & Tips
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Occasional feature announcements and habit formation science tips.
                </p>
              </div>
              <Switch
                checked={emailNotifs}
                onCheckedChange={setEmailNotifs}
              />
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            isLoading={isSaving}
            className="rounded-xl px-7 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-md"
          >
            Save All Preferences
          </Button>
        </div>
      </form>

      {/* Danger Zone */}
      <Card className="border-rose-200 bg-rose-50/40 dark:border-rose-950 dark:bg-rose-950/20 shadow-sm mt-8">
        <CardHeader>
          <CardTitle className="text-base text-rose-600 dark:text-rose-400 flex items-center gap-2">
            <Trash2 className="h-4 w-4" />
            <span>Danger Zone</span>
          </CardTitle>
          <CardDescription>
            Account deletion will immediately remove all habits and streaks.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          <p className="text-xs text-rose-700 dark:text-rose-400">
            This action cannot be undone.
          </p>
          <Button
            variant="destructive"
            onClick={() => setShowDeleteDialog(true)}
            className="rounded-xl"
          >
            Delete Account
          </Button>
        </CardContent>
      </Card>

      {/* Delete Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-rose-600 flex items-center gap-2">
              <Trash2 className="h-5 w-5" />
              <span>Delete your account?</span>
            </DialogTitle>
            <DialogDescription className="pt-2 text-slate-600 dark:text-slate-400">
              All your habit tracking records, streaks, and personal settings will be permanently erased.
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
              onClick={handleDeleteAccount}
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
