'use client';

import * as React from 'react';
import { useAuth } from '@/components/providers/auth-provider';
import { apiClient } from '@/lib/api-client';
import { Habit, HabitCompletion } from '@/types/database';
import { calculateHabitStreak } from '@/lib/streaks';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  User,
  Key,
  Trash2,
  Flame,
} from 'lucide-react';
import { toast } from 'sonner';

export default function ProfilePage() {
  const { user, profile, updateProfileState, signOut } = useAuth();

  // Form states
  const [fullName, setFullName] = React.useState(profile?.full_name || '');
  const [username, setUsername] = React.useState(profile?.username || '');
  const [bio, setBio] = React.useState(profile?.bio || '');
  const [avatarUrl, setAvatarUrl] = React.useState(profile?.avatar_url || '');
  const [timezone, setTimezone] = React.useState(
    profile?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  );
  const [dateOfBirth, setDateOfBirth] = React.useState(profile?.date_of_birth || '');

  // Password change states
  const [currentPassword, setCurrentPassword] = React.useState('');
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [isChangingPassword, setIsChangingPassword] = React.useState(false);

  // General profile update loading
  const [isSaving, setIsSaving] = React.useState(false);

  // Account deletion dialog
  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = React.useState(false);

  // User stats summary
  const [habits, setHabits] = React.useState<Habit[]>([]);
  const [completions, setCompletions] = React.useState<HabitCompletion[]>([]);

  React.useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setUsername(profile.username || '');
      setBio(profile.bio || '');
      setAvatarUrl(profile.avatar_url || '');
      setTimezone(profile.timezone || 'UTC');
      setDateOfBirth(profile.date_of_birth || '');
    }
  }, [profile]);

  React.useEffect(() => {
    async function loadStats() {
      if (!user) return;
      try {
        const [habitsRes, completionsRes] = await Promise.all([
          apiClient.habits.list(true),
          apiClient.completions.list(),
        ]);
        setHabits(habitsRes.habits || []);
        setCompletions(completionsRes.completions || []);
      } catch (err) {
        console.error('Error loading profile stats:', err);
      }
    }
    loadStats();
  }, [user]);

  // Calculate profile metrics
  let totalCompletions = completions.length;
  let maxStreak = 0;
  habits.forEach((h) => {
    const s = calculateHabitStreak(h, completions);
    if (s.current_streak > maxStreak) maxStreak = s.current_streak;
  });

  // Handle Save Profile
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!username.trim()) {
      toast.error('Username cannot be empty.');
      return;
    }

    setIsSaving(true);
    try {
      const res = await apiClient.profile.update({
        full_name: fullName.trim(),
        username: username.trim(),
        bio: bio.trim() || null,
        avatar_url: avatarUrl.trim() || null,
        timezone,
        date_of_birth: dateOfBirth || null,
      });

      if (res.profile) {
        updateProfileState(res.profile);
        toast.success('Profile updated successfully!');
      }
    } catch (err: any) {
      console.error('Error saving profile:', err);
      toast.error(err.message || 'Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  // Handle Password Change
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      toast.error('Please enter your current password.');
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      toast.error('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    setIsChangingPassword(true);
    try {
      await apiClient.profile.update({
        currentPassword,
        newPassword,
      });

      toast.success('Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      console.error('Error updating password:', err);
      toast.error(err.message || 'Failed to update password.');
    } finally {
      setIsChangingPassword(false);
    }
  };

  // Handle Account Deletion
  const handleDeleteAccount = async () => {
    if (!user) return;
    setIsDeletingAccount(true);
    try {
      await apiClient.profile.delete();
      toast.success('Account permanently deleted.');
      await signOut();
    } catch (err) {
      console.error('Error deleting account:', err);
      toast.error('Failed to delete account.');
    } finally {
      setIsDeletingAccount(false);
    }
  };

  const initials = fullName
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'HF';

  return (
    <div className="space-y-6 animate-in fade-in duration-300 max-w-4xl mx-auto pb-16">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          User Profile
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your personal details, credentials, and account settings.
        </p>
      </div>

      {/* Profile Header Hero Card */}
      <Card className="border-slate-200/80 bg-gradient-to-r from-indigo-900 via-indigo-800 to-violet-900 text-white shadow-lg overflow-hidden">
        <CardContent className="p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6 text-center sm:text-left">
            <div className="flex flex-col sm:flex-row items-center gap-5">
              <Avatar className="h-24 w-24 ring-4 ring-white/20 shadow-xl">
                <AvatarImage src={avatarUrl || ''} alt={fullName} />
                <AvatarFallback className="text-2xl font-bold bg-indigo-600 text-white">
                  {initials}
                </AvatarFallback>
              </Avatar>

              <div className="space-y-1">
                <h2 className="text-2xl font-extrabold text-white">
                  {fullName || 'Habit Achiever'}
                </h2>
                <p className="text-indigo-200 text-sm font-medium">
                  @{username || 'user'}
                </p>
                <p className="text-indigo-300/80 text-xs">
                  {user?.email}
                </p>
                {bio && (
                  <p className="text-xs text-indigo-100/90 pt-1.5 max-w-md italic">
                    "{bio}"
                  </p>
                )}
              </div>
            </div>

            {/* Quick Stats Pill */}
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/10">
              <div className="text-center px-2">
                <div className="flex items-center justify-center gap-1 text-amber-300 font-extrabold text-lg">
                  <Flame className="h-5 w-5 fill-amber-300" />
                  <span>{maxStreak}d</span>
                </div>
                <span className="text-[10px] text-indigo-200 uppercase font-semibold">
                  Best Streak
                </span>
              </div>
              <div className="h-8 w-px bg-white/20" />
              <div className="text-center px-2">
                <div className="text-white font-extrabold text-lg">
                  {habits.length}
                </div>
                <span className="text-[10px] text-indigo-200 uppercase font-semibold">
                  Habits
                </span>
              </div>
              <div className="h-8 w-px bg-white/20" />
              <div className="text-center px-2">
                <div className="text-emerald-300 font-extrabold text-lg">
                  {totalCompletions}
                </div>
                <span className="text-[10px] text-indigo-200 uppercase font-semibold">
                  Completed
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Edit Profile Form */}
      <Card className="border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/90">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <User className="h-5 w-5 text-indigo-500" />
            <span>Profile Information</span>
          </CardTitle>
          <CardDescription>
            Update your public profile details and timezone preferences.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Full Name
                </label>
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Alex Morgan"
                  className="mt-1.5"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Username (Unique) *
                </label>
                <Input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. alex_habit"
                  className="mt-1.5"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Avatar Image URL
              </label>
              <Input
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://example.com/avatar.jpg"
                className="mt-1.5"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Bio / Personal Motto
              </label>
              <Textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Share your personal growth journey or motivation..."
                rows={2}
                className="mt-1.5"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Timezone
                </label>
                <Input
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  placeholder="e.g. America/New_York, UTC, Asia/Kolkata"
                  className="mt-1.5"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Date of Birth (Optional)
                </label>
                <Input
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="mt-1.5"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button
                type="submit"
                isLoading={isSaving}
                className="rounded-xl px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
              >
                Save Profile
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Security: Change Password */}
      <Card className="border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/90">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Key className="h-5 w-5 text-indigo-500" />
            <span>Change Password</span>
          </CardTitle>
          <CardDescription>
            Update your account password securely.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Current Password
              </label>
              <Input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="mt-1.5"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                New Password
              </label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="mt-1.5"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Confirm New Password
              </label>
              <Input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-type new password"
                className="mt-1.5"
              />
            </div>

            <Button
              type="submit"
              isLoading={isChangingPassword}
              disabled={!currentPassword || !newPassword || !confirmPassword}
              className="rounded-xl px-6 bg-slate-800 hover:bg-slate-900 text-white dark:bg-slate-700 dark:hover:bg-slate-600 font-semibold"
            >
              Update Password
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Danger Zone: Delete Account */}
      <Card className="border-rose-200 bg-rose-50/40 dark:border-rose-950 dark:bg-rose-950/20 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg text-rose-600 dark:text-rose-400 flex items-center gap-2">
            <Trash2 className="h-5 w-5" />
            <span>Danger Zone</span>
          </CardTitle>
          <CardDescription>
            Permanently delete your account and all associated habit tracking data.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          <p className="text-xs text-rose-700 dark:text-rose-400">
            Once deleted, your account and historical streaks cannot be recovered.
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

      {/* Account Deletion Modal */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-rose-600 flex items-center gap-2">
              <Trash2 className="h-5 w-5" />
              <span>Permanently Delete Account?</span>
            </DialogTitle>
            <DialogDescription className="pt-2 text-slate-600 dark:text-slate-400">
              Are you absolutely sure? All your habit definitions, completion records, streaks,
              and profile information will be wiped out immediately.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0 mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              disabled={isDeletingAccount}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDeleteAccount}
              isLoading={isDeletingAccount}
              className="rounded-xl"
            >
              Yes, Delete My Account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
