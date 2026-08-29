'use client';

import * as React from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/providers/auth-provider';
import { apiClient } from '@/lib/api-client';
import { Habit, HabitCompletion } from '@/types/database';
import { calculateHabitStreak } from '@/lib/streaks';
import { HABIT_CATEGORIES } from '@/lib/constants';
import { HabitIcon } from '@/components/habits/habit-icon';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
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
  Search,
  Plus,
  Flame,
  ArrowUpDown,
  Archive,
  ArchiveRestore,
  Trash2,
  Edit2,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

export default function HabitsPage() {
  const { user } = useAuth();

  const [habits, setHabits] = React.useState<Habit[]>([]);
  const [completions, setCompletions] = React.useState<HabitCompletion[]>([]);
  const [loading, setLoading] = React.useState(true);

  // Search & Filters state
  const [searchQuery, setSearchQuery] = React.useState('');
  const [categoryFilter, setCategoryFilter] = React.useState('All');
  const [viewTab, setViewTab] = React.useState<'active' | 'archived'>('active');
  const [frequencyFilter, setFrequencyFilter] = React.useState('all');
  const [sortBy, setSortBy] = React.useState<'streak' | 'rate' | 'name' | 'recent' | 'completions'>('streak');

  // Deletion/Archive Dialog state
  const [habitToDelete, setHabitToDelete] = React.useState<Habit | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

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
      console.error('Error fetching habits:', err);
      toast.error('Failed to load habits.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle Archive / Restore
  const handleToggleArchive = async (habit: Habit) => {
    const nextArchived = !habit.archived;
    try {
      await apiClient.habits.update(habit.id, { archived: nextArchived });

      setHabits((prev) =>
        prev.map((h) => (h.id === habit.id ? { ...h, archived: nextArchived } : h))
      );

      toast.success(
        nextArchived
          ? `Archived "${habit.name}".`
          : `Restored "${habit.name}" to active habits.`
      );
    } catch (err) {
      console.error('Error updating habit archive status:', err);
      toast.error('Failed to update habit.');
    }
  };

  // Handle Confirm Delete
  const handleConfirmDelete = async () => {
    if (!habitToDelete || !user) return;
    setIsDeleting(true);
    try {
      await apiClient.habits.delete(habitToDelete.id);

      setHabits((prev) => prev.filter((h) => h.id !== habitToDelete.id));
      setCompletions((prev) => prev.filter((c) => c.habit_id !== habitToDelete.id));
      toast.success(`"${habitToDelete.name}" permanently deleted.`);
      setHabitToDelete(null);
    } catch (err) {
      console.error('Error deleting habit:', err);
      toast.error('Failed to delete habit.');
    } finally {
      setIsDeleting(false);
    }
  };

  // Filter & Sort Habits
  const processedHabits = React.useMemo(() => {
    return habits
      .filter((h) => {
        // Tab
        if (viewTab === 'active' && h.archived) return false;
        if (viewTab === 'archived' && !h.archived) return false;

        // Search
        if (
          searchQuery.trim() &&
          !h.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !h.description?.toLowerCase().includes(searchQuery.toLowerCase())
        ) {
          return false;
        }

        // Category
        if (categoryFilter !== 'All' && h.category !== categoryFilter) return false;

        // Frequency
        if (frequencyFilter !== 'all' && h.frequency !== frequencyFilter) return false;

        return true;
      })
      .map((h) => {
        const stats = calculateHabitStreak(h, completions);
        return {
          ...h,
          stats,
        };
      })
      .sort((a, b) => {
        if (sortBy === 'streak') {
          return b.stats.current_streak - a.stats.current_streak;
        }
        if (sortBy === 'rate') {
          return b.stats.completion_rate - a.stats.completion_rate;
        }
        if (sortBy === 'completions') {
          return b.stats.total_completions - a.stats.total_completions;
        }
        if (sortBy === 'name') {
          return a.name.localeCompare(b.name);
        }
        // recent
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
  }, [habits, completions, viewTab, searchQuery, categoryFilter, frequencyFilter, sortBy]);

  const activeCount = habits.filter((h) => !h.archived).length;
  const archivedCount = habits.filter((h) => h.archived).length;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            All Habits
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage, organize, and inspect your full collection of habits.
          </p>
        </div>

        <Button
          asChild
          className="rounded-xl gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm hover:from-indigo-700 hover:to-violet-700 font-medium self-start sm:self-auto"
        >
          <Link href="/habits/new">
            <Plus className="h-4 w-4" />
            <span>Create Habit</span>
          </Link>
        </Button>
      </div>

      {/* Tabs: Active vs Archived */}
      <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setViewTab('active')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            viewTab === 'active'
              ? 'bg-indigo-600 text-white shadow-xs dark:bg-indigo-500'
              : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          Active Habits ({activeCount})
        </button>
        <button
          onClick={() => setViewTab('archived')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            viewTab === 'archived'
              ? 'bg-indigo-600 text-white shadow-xs dark:bg-indigo-500'
              : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          Archived ({archivedCount})
        </button>
      </div>

      {/* Search and Filters Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search habits..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Category */}
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Categories</SelectItem>
            {HABIT_CATEGORIES.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Frequency */}
        <Select value={frequencyFilter} onValueChange={setFrequencyFilter}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Frequency" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Frequencies</SelectItem>
            <SelectItem value="daily">Every Day</SelectItem>
            <SelectItem value="weekdays">Weekdays</SelectItem>
            <SelectItem value="weekends">Weekends</SelectItem>
            <SelectItem value="custom">Custom Days</SelectItem>
          </SelectContent>
        </Select>

        {/* Sort */}
        <Select value={sortBy} onValueChange={(val: any) => setSortBy(val)}>
          <SelectTrigger className="w-full">
            <div className="flex items-center gap-2">
              <ArrowUpDown className="h-3.5 w-3.5 text-slate-500" />
              <SelectValue placeholder="Sort By" />
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="streak">Highest Streak</SelectItem>
            <SelectItem value="rate">Completion Rate</SelectItem>
            <SelectItem value="completions">Most Completed</SelectItem>
            <SelectItem value="name">Name (A-Z)</SelectItem>
            <SelectItem value="recent">Recently Created</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Habit Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      ) : processedHabits.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/50 p-12 text-center dark:border-slate-800 dark:bg-slate-900/40">
          <Sparkles className="h-10 w-10 text-indigo-500 mb-3" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {viewTab === 'archived'
              ? 'No archived habits found'
              : 'No matching habits found'}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            {viewTab === 'archived'
              ? 'Archived habits will appear here for historical reference or restoration.'
              : 'Try changing your search query or filters, or create a new habit.'}
          </p>
          {viewTab === 'active' && (
            <Button
              asChild
              className="mt-5 rounded-xl gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white"
            >
              <Link href="/habits/new">
                <Plus className="h-4 w-4" />
                <span>Create New Habit</span>
              </Link>
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {processedHabits.map((habit) => (
            <Card
              key={habit.id}
              className="group relative border-slate-200/80 bg-white/90 shadow-xs transition-all duration-200 hover:shadow-md dark:border-slate-800/80 dark:bg-slate-900/90 flex flex-col justify-between"
            >
              <CardContent className="p-5 space-y-4">
                {/* Top: Icon, Name, Category */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-transform group-hover:scale-105"
                      style={{
                        backgroundColor: `${habit.color}20`,
                        color: habit.color,
                      }}
                    >
                      <HabitIcon name={habit.icon} className="h-6 w-6" />
                    </div>
                    <div>
                      <Link
                        href={`/habits/${habit.id}`}
                        className="font-bold text-base text-slate-900 hover:underline dark:text-white leading-tight block line-clamp-1"
                      >
                        {habit.name}
                      </Link>
                      <div className="flex items-center gap-1.5 mt-1">
                        <Badge
                          variant="secondary"
                          className="text-[10px] py-0 px-2 rounded-md font-medium"
                        >
                          {habit.category}
                        </Badge>
                        <span className="text-[11px] text-slate-400 capitalize">
                          {habit.frequency}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {habit.description && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    {habit.description}
                  </p>
                )}

                {/* Middle: Stats pill */}
                <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60 text-center">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Streak</span>
                    <span className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center justify-center gap-0.5">
                      <Flame className="h-3 w-3 fill-amber-500" />
                      {habit.stats.current_streak}d
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Best</span>
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      {habit.stats.longest_streak}d
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Rate</span>
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      {habit.stats.completion_rate}%
                    </span>
                  </div>
                </div>

                {/* Bottom: Actions */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80">
                  <Button
                    asChild
                    variant="ghost"
                    size="sm"
                    className="text-xs text-slate-600 dark:text-slate-300 gap-1.5"
                  >
                    <Link href={`/habits/${habit.id}`}>
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Details</span>
                    </Link>
                  </Button>

                  <div className="flex items-center gap-1">
                    <Button
                      asChild
                      variant="ghost"
                      size="iconSm"
                      className="rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
                    >
                      <Link href={`/habits/${habit.id}/edit`}>
                        <Edit2 className="h-3.5 w-3.5" />
                      </Link>
                    </Button>

                    <Button
                      variant="ghost"
                      size="iconSm"
                      onClick={() => handleToggleArchive(habit)}
                      className="rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
                      title={habit.archived ? 'Restore' : 'Archive'}
                    >
                      {habit.archived ? (
                        <ArchiveRestore className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                      ) : (
                        <Archive className="h-3.5 w-3.5" />
                      )}
                    </Button>

                    <Button
                      variant="ghost"
                      size="iconSm"
                      onClick={() => setHabitToDelete(habit)}
                      className="rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(habitToDelete)}
        onOpenChange={(open) => !open && setHabitToDelete(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-rose-600 dark:text-rose-400 flex items-center gap-2">
              <Trash2 className="h-5 w-5" />
              <span>Delete this habit?</span>
            </DialogTitle>
            <DialogDescription className="pt-2 text-slate-600 dark:text-slate-400">
              Are you sure you want to delete{' '}
              <strong className="text-slate-900 dark:text-white">
                "{habitToDelete?.name}"
              </strong>
              ? All your completion history for this habit will also be permanently removed.
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0 mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setHabitToDelete(null)}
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
