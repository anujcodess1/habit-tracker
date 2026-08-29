'use client';

import * as React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/auth-provider';
import { apiClient } from '@/lib/api-client';
import { Habit } from '@/types/database';
import { HabitForm } from '@/components/habits/habit-form';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

export default function EditHabitPage() {
  const params = useParams();
  const router = useRouter();
  const habitId = params.id as string;
  const { user } = useAuth();

  const [habit, setHabit] = React.useState<Habit | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    async function loadHabit() {
      if (!user || !habitId) return;
      try {
        const res = await apiClient.habits.get(habitId);
        if (!res.habit) {
          toast.error('Habit not found.');
          router.push('/habits');
          return;
        }

        setHabit(res.habit);
      } catch (err) {
        console.error('Error loading habit:', err);
        toast.error('Failed to load habit details.');
        router.push('/habits');
      } finally {
        setLoading(false);
      }
    }

    loadHabit();
  }, [user, habitId, router]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (!habit) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href={`/habits/${habit.id}`}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
          aria-label="Back to habit details"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Edit Habit: {habit.name}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Update your targets, schedule, reminders, or category.
          </p>
        </div>
      </div>

      <HabitForm initialData={habit} isEdit={true} />
    </div>
  );
}
