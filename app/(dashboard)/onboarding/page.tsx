'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/auth-provider';
import { apiClient } from '@/lib/api-client';
import { HABIT_CATEGORIES, ONBOARDING_STARTER_HABITS } from '@/lib/constants';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { HabitIcon } from '@/components/habits/habit-icon';
import { Sparkles, Check, ArrowRight, ArrowLeft, Flame, Target } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { triggerConfetti } from '@/lib/confetti';

export default function OnboardingPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [step, setStep] = React.useState<1 | 2 | 3>(1);
  const [selectedCategories, setSelectedCategories] = React.useState<string[]>([
    'Health',
    'Productivity',
    'Mindfulness',
  ]);
  const [selectedHabits, setSelectedHabits] = React.useState<any[]>([
    ONBOARDING_STARTER_HABITS[0],
    ONBOARDING_STARTER_HABITS[1],
  ]);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Toggle Category
  const handleToggleCategory = (cat: string) => {
    if (selectedCategories.includes(cat)) {
      if (selectedCategories.length > 1) {
        setSelectedCategories(selectedCategories.filter((c) => c !== cat));
      }
    } else {
      setSelectedCategories([...selectedCategories, cat]);
    }
  };

  // Toggle Starter Habit
  const handleToggleStarterHabit = (habit: any) => {
    if (selectedHabits.some((h) => h.name === habit.name)) {
      setSelectedHabits(selectedHabits.filter((h) => h.name !== habit.name));
    } else {
      setSelectedHabits([...selectedHabits, habit]);
    }
  };

  // Finish Onboarding & Insert Habits into DB
  const handleFinishOnboarding = async () => {
    if (!user) return;
    setIsSubmitting(true);

    try {
      if (selectedHabits.length > 0) {
        const rowsToInsert = selectedHabits.map((h, i) => ({
          name: h.name,
          category: h.category,
          icon: h.icon,
          color: h.color,
          habit_type: h.habit_type,
          target_value: h.target_value,
          target_unit: h.target_unit,
          frequency: h.frequency,
          schedule: h.schedule,
          start_date: new Date().toISOString().split('T')[0],
          archived: false,
          position: i,
        }));

        await apiClient.habits.create(rowsToInsert);
      }

      toast.success('Your habits are ready! Welcome to HabitFlow! 🌱');
      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      console.error('Error saving onboarding habits:', err);
      toast.error('Failed to create habits. Proceeding to dashboard.');
      router.push('/dashboard');
    } finally {
      setIsSubmitting(false);
    }
  };

  const progressPercentage = step === 1 ? 33 : step === 2 ? 66 : 100;

  return (
    <div className="min-h-[85vh] flex flex-col justify-center max-w-2xl mx-auto py-8">
      {/* Progress & Skip */}
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="flex-1 space-y-1">
          <div className="flex justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Step {step} of 3</span>
            <span>{progressPercentage}% Completed</span>
          </div>
          <Progress value={progressPercentage} className="h-2" />
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push('/dashboard')}
          className="text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400"
        >
          Skip
        </Button>
      </div>

      {/* Step 1: Categories */}
      {step === 1 && (
        <Card className="border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/90 animate-in fade-in slide-in-from-right-4 duration-300">
          <CardHeader>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400 mb-2">
              <Target className="h-5 w-5" />
            </div>
            <CardTitle className="text-xl">What areas do you want to improve?</CardTitle>
            <CardDescription>
              Select the categories that matter most to you right now.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {HABIT_CATEGORIES.map((cat) => {
                const isSelected = selectedCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleToggleCategory(cat)}
                    className={cn(
                      'flex items-center justify-between p-3.5 rounded-2xl border text-sm font-semibold transition-all',
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/50 dark:text-indigo-300 ring-2 ring-indigo-500/20'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                    )}
                  >
                    <span>{cat}</span>
                    {isSelected && (
                      <div className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white dark:bg-indigo-500">
                        <Check className="h-3 w-3 stroke-[3]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </CardContent>
          <CardFooter className="flex justify-end pt-4">
            <Button
              onClick={() => setStep(2)}
              className="rounded-xl px-6 bg-gradient-to-r from-indigo-600 to-violet-600 text-white gap-2 font-semibold shadow-sm"
            >
              <span>Continue</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* Step 2: Select Starter Habits */}
      {step === 2 && (
        <Card className="border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/90 animate-in fade-in slide-in-from-right-4 duration-300">
          <CardHeader>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400 mb-2">
              <Sparkles className="h-5 w-5" />
            </div>
            <CardTitle className="text-xl">Pick your starter habits</CardTitle>
            <CardDescription>
              We’ve selected popular habits based on behavioral science. Pick at least one to start your journey.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {ONBOARDING_STARTER_HABITS.map((habit) => {
              const isSelected = selectedHabits.some((h) => h.name === habit.name);
              return (
                <button
                  key={habit.name}
                  type="button"
                  onClick={() => handleToggleStarterHabit(habit)}
                  className={cn(
                    'flex items-center justify-between w-full p-4 rounded-2xl border text-left transition-all',
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/70 text-slate-900 dark:border-indigo-500 dark:bg-indigo-950/40 dark:text-white ring-2 ring-indigo-500/20'
                      : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/60'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor: `${habit.color}20`,
                        color: habit.color,
                      }}
                    >
                      <HabitIcon name={habit.icon} className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{habit.name}</p>
                      <p className="text-xs text-slate-400 capitalize">
                        {habit.category} • {habit.frequency}
                      </p>
                    </div>
                  </div>

                  <div
                    className={cn(
                      'flex h-6 w-6 items-center justify-center rounded-lg border transition-all',
                      isSelected
                        ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
                        : 'border-slate-300 dark:border-slate-700'
                    )}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </div>
                </button>
              );
            })}
          </CardContent>
          <CardFooter className="flex justify-between pt-4">
            <Button
              variant="outline"
              onClick={() => setStep(1)}
              className="rounded-xl px-5 gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </Button>
            <Button
              onClick={() => setStep(3)}
              disabled={selectedHabits.length === 0}
              className="rounded-xl px-6 bg-gradient-to-r from-indigo-600 to-violet-600 text-white gap-2 font-semibold shadow-sm"
            >
              <span>Continue ({selectedHabits.length} selected)</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* Step 3: Review & Launch */}
      {step === 3 && (
        <Card className="border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/90 animate-in fade-in slide-in-from-right-4 duration-300">
          <CardHeader>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 mb-2">
              <Flame className="h-5 w-5 fill-emerald-500" />
            </div>
            <CardTitle className="text-xl">You are ready to begin!</CardTitle>
            <CardDescription>
              We will set up your personalized daily habit dashboard. You can always add, edit, or customize habits anytime.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Habits to add:
              </p>
              <div className="space-y-2">
                {selectedHabits.map((h) => (
                  <div
                    key={h.name}
                    className="flex items-center gap-2.5 text-sm font-semibold text-slate-800 dark:text-slate-200"
                  >
                    <div
                      className="flex h-6 w-6 items-center justify-center rounded-lg"
                      style={{
                        backgroundColor: `${h.color}20`,
                        color: h.color,
                      }}
                    >
                      <HabitIcon name={h.icon} className="h-3.5 w-3.5" />
                    </div>
                    <span>{h.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 text-xs text-indigo-950 dark:text-indigo-200 leading-relaxed">
              💡 <strong>HabitFlow Tip:</strong> Completing just 1 small habit every day builds irresistible momentum. Don't worry about perfection; focus on showing up daily!
            </div>
          </CardContent>
          <CardFooter className="flex justify-between pt-4">
            <Button
              variant="outline"
              onClick={() => setStep(2)}
              disabled={isSubmitting}
              className="rounded-xl px-5 gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </Button>
            <Button
              onClick={handleFinishOnboarding}
              isLoading={isSubmitting}
              className="rounded-xl px-8 bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 text-white font-bold shadow-lg hover:from-indigo-700 hover:to-violet-700"
            >
              🚀 Launch My Dashboard
            </Button>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
