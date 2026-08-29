'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  CheckSquare,
  Calendar,
  BarChart3,
  User,
  Plus,
  Sparkles,
} from 'lucide-react';
import { UserMenu } from './user-menu';
import { ThemeToggle } from '@/components/theme-toggle';

export function MobileNav() {
  const pathname = usePathname();

  const navItems = [
    {
      label: 'Today',
      href: '/dashboard',
      icon: LayoutDashboard,
    },
    {
      label: 'Habits',
      href: '/habits',
      icon: CheckSquare,
    },
    {
      label: 'Calendar',
      href: '/calendar',
      icon: Calendar,
    },
    {
      label: 'Analytics',
      href: '/analytics',
      icon: BarChart3,
    },
    {
      label: 'Profile',
      href: '/profile',
      icon: User,
    },
  ];

  return (
    <>
      {/* Mobile Top Header */}
      <header className="md:hidden sticky top-0 z-40 flex h-14 w-full items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/95">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-tr from-indigo-600 to-violet-500 text-white shadow-xs">
            <Sparkles className="h-4 w-4" />
          </div>
          <span className="font-bold text-base text-slate-900 dark:text-white">
            Habit<span className="text-indigo-600 dark:text-indigo-400">Flow</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/habits/new"
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs hover:bg-indigo-700"
            aria-label="Create new habit"
          >
            <Plus className="h-4 w-4" />
          </Link>
          <UserMenu />
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex h-16 w-full items-center justify-around border-t border-slate-200/80 bg-white/95 px-2 pb-safe backdrop-blur-lg dark:border-slate-800/80 dark:bg-slate-900/95">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== '/dashboard' && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center gap-1 rounded-xl px-3 py-1.5 transition-colors',
                isActive
                  ? 'text-indigo-600 dark:text-indigo-400 font-medium'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              )}
            >
              <div
                className={cn(
                  'flex h-7 w-7 items-center justify-center rounded-lg transition-transform',
                  isActive && 'bg-indigo-50 dark:bg-indigo-950/60 scale-110'
                )}
              >
                <Icon className="h-4 w-4" />
              </div>
              <span className="text-[10px] leading-none">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
