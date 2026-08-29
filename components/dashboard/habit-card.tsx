'use client';

import * as React from 'react';
import Link from 'next/link';
import { HabitWithCompletion } from '@/types/database';
import { HabitIcon } from '@/components/habits/habit-icon';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Check,
  Flame,
  MoreVertical,
  Plus,
  Minus,
  ExternalLink,
  Edit2,
  Archive,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface HabitCardProps {
  habit: HabitWithCompletion;
  dateStr: string;
  onToggleComplete: (habitId: string, completed: boolean, value?: number) => Promise<void>;
  onArchive?: (habitId: string) => Promise<void>;
  onDelete?: (habitId: string) => Promise<void>;
}

export function HabitCard({
  habit,
  dateStr,
  onToggleComplete,
  onArchive,
  onDelete,
}: HabitCardProps) {
  const [isUpdating, setIsUpdating] = React.useState(false);
  const isBoolean = habit.habit_type === 'boolean';
  const currentValue = Number(habit.today_value || 0);
  const targetValue = Number(habit.target_value || 1);
  const isCompleted = isBoolean ? Boolean(habit.completed_today) : currentValue >= targetValue;

  // Toggle boolean or instant full complete for quantity
  const handleToggleClick = async (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (isUpdating) return;
    setIsUpdating(true);

    const willComplete = !isCompleted;
    const targetVal = willComplete ? (isBoolean ? 1 : targetValue) : 0;

    try {
      if (willComplete) {
        toast.success(`"${habit.name}" completed!`);
      } else {
        toast.info(`"${habit.name}" marked incomplete.`);
      }
      await onToggleComplete(habit.id, willComplete, targetVal);
    } catch {
      toast.error('Failed to update habit status.');
    } finally {
      setIsUpdating(false);
    }
  };

  // Quantity incremental progress (+ / -)
  const handleQuantityChange = async (increment: boolean, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (isUpdating) return;
    setIsUpdating(true);

    const newValue = increment ? currentValue + 1 : Math.max(0, currentValue - 1);
    const newCompleted = newValue >= targetValue;

    try {
      if (newCompleted && !isCompleted) {
        toast.success(`"${habit.name}" goal reached! (${newValue}/${targetValue} ${habit.target_unit})`);
      } else if (!newCompleted && isCompleted) {
        toast.info(`"${habit.name}" updated (${newValue}/${targetValue} ${habit.target_unit})`);
      } else {
        toast.info(`Logged ${newValue} of ${targetValue} ${habit.target_unit}`);
      }
      await onToggleComplete(habit.id, newCompleted, newValue);
    } catch {
      toast.error('Failed to update progress.');
    } finally {
      setIsUpdating(false);
    }
  };

  const progressPercentage = Math.min(
    100,
    Math.round((currentValue / targetValue) * 100)
  );

  return (
    <div
      onClick={() => isBoolean && handleToggleClick()}
      className={cn(
        'group relative flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 rounded-2xl border p-4 transition-all duration-200 shadow-xs cursor-pointer select-none',
        isCompleted
          ? 'border-emerald-500/40 bg-emerald-50/50 dark:border-emerald-900/50 dark:bg-emerald-950/25 shadow-emerald-500/5'
          : 'border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-900/90 hover:border-indigo-300 dark:hover:border-slate-700 hover:shadow-md'
      )}
    >
      {/* Left side: Icon, Name (with clean strikethrough when completed), Category, Streak */}
      <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
        {/* Habit Icon Pill */}
        <div
          className={cn(
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-all',
            isCompleted
              ? 'opacity-80 scale-95'
              : 'group-hover:scale-105 shadow-xs'
          )}
          style={{
            backgroundColor: `${habit.color}20`,
            color: habit.color,
          }}
        >
          <HabitIcon name={habit.icon} className="h-5 w-5" />
        </div>

        {/* Text Info */}
        <div className="flex flex-col min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            {/* Habit Name with Strikethrough when Completed */}
            <span
              className={cn(
                'font-semibold text-base tracking-tight transition-all duration-200',
                isCompleted
                  ? 'line-through decoration-emerald-500/90 dark:decoration-emerald-400 decoration-[2.5px] text-slate-400 dark:text-slate-500 font-medium'
                  : 'text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400'
              )}
            >
              {habit.name}
            </span>

            {/* Completed Tick Badge */}
            {isCompleted && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 dark:bg-emerald-950/70 dark:text-emerald-300 px-2 py-0.5 rounded-full shadow-2xs animate-in fade-in zoom-in-95 duration-150">
                <Check className="h-3 w-3 stroke-[3]" />
                <span>Done</span>
              </span>
            )}

            <Badge
              variant="secondary"
              className={cn(
                'text-[10px] font-medium py-0 px-2 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 transition-opacity',
                isCompleted && 'opacity-60'
              )}
            >
              {habit.category}
            </Badge>

            {(habit.current_streak ?? 0) > 0 && (
              <Badge
                variant="default"
                className="text-[10px] font-bold py-0 px-1.5 rounded-md gap-1 bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20"
              >
                <Flame className="h-3 w-3 fill-amber-500 text-amber-500" />
                <span>{habit.current_streak}d</span>
              </Badge>
            )}
          </div>

          {habit.description && (
            <p
              className={cn(
                'text-xs truncate mt-0.5 max-w-md transition-all',
                isCompleted
                  ? 'line-through decoration-slate-300 dark:decoration-slate-600 text-slate-400 dark:text-slate-600'
                  : 'text-slate-500 dark:text-slate-400'
              )}
            >
              {habit.description}
            </p>
          )}

          {/* Quantity Progress Bar */}
          {!isBoolean && (
            <div className="mt-2 w-full max-w-xs space-y-1">
              <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <span className={cn(isCompleted && 'line-through text-slate-400')}>
                  {currentValue} / {targetValue} {habit.target_unit}
                </span>
                <span>{progressPercentage}%</span>
              </div>
              <Progress
                value={progressPercentage}
                className="h-1.5"
                indicatorColor={
                  isCompleted
                    ? 'bg-emerald-500'
                    : 'bg-indigo-600 dark:bg-indigo-500'
                }
              />
            </div>
          )}
        </div>
      </div>

      {/* Right side: Controls & Prominent Tick Checkbox */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800/60"
      >
        {/* Quantity Increment Controls */}
        {!isBoolean ? (
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800/90 rounded-xl p-1">
            <button
              onClick={(e) => handleQuantityChange(false, e)}
              disabled={isUpdating || currentValue <= 0}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-700 shadow-2xs hover:bg-slate-50 active:scale-95 disabled:opacity-40 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600 transition-all"
              aria-label="Decrease quantity"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>

            <span className="min-w-[3rem] text-center text-xs font-bold text-slate-800 dark:text-slate-200">
              {currentValue} / {targetValue}
            </span>

            <button
              onClick={(e) => handleQuantityChange(true, e)}
              disabled={isUpdating}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-700 shadow-2xs hover:bg-slate-50 active:scale-95 disabled:opacity-40 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600 transition-all"
              aria-label="Increase quantity"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null}

        {/* Big Check Tick Button */}
        <button
          onClick={handleToggleClick}
          disabled={isUpdating}
          className={cn(
            'flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl font-bold transition-all duration-200 active:scale-90',
            isCompleted
              ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30 ring-2 ring-emerald-400/40 hover:bg-emerald-600'
              : 'border-2 border-slate-200 bg-white text-transparent hover:border-indigo-400 hover:text-indigo-400 dark:border-slate-700 dark:bg-slate-800/80 dark:hover:border-indigo-500'
          )}
          aria-label={isCompleted ? 'Mark incomplete' : 'Mark complete'}
        >
          <Check
            className={cn(
              'h-5 w-5 stroke-[3.5] transition-transform duration-200',
              isCompleted ? 'scale-100 text-white' : 'scale-75'
            )}
          />
        </button>

        {/* Habit Card Options Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="iconSm"
              className="rounded-lg text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200"
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem asChild className="cursor-pointer">
              <Link href={`/habits/${habit.id}`} className="flex items-center gap-2">
                <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
                <span>View Details</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className="cursor-pointer">
              <Link href={`/habits/${habit.id}/edit`} className="flex items-center gap-2">
                <Edit2 className="h-3.5 w-3.5 text-slate-500" />
                <span>Edit Habit</span>
              </Link>
            </DropdownMenuItem>
            {onArchive && (
              <DropdownMenuItem
                onClick={() => onArchive(habit.id)}
                className="flex items-center gap-2 cursor-pointer"
              >
                <Archive className="h-3.5 w-3.5 text-slate-500" />
                <span>Archive</span>
              </DropdownMenuItem>
            )}
            {onDelete && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => onDelete(habit.id)}
                  className="flex items-center gap-2 text-rose-600 focus:text-rose-600 dark:text-rose-400 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete Habit</span>
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
