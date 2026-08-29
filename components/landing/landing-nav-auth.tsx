'use client';

import * as React from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/providers/auth-provider';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';
import { ArrowRight } from 'lucide-react';

export function LandingNavAuth() {
  const { user } = useAuth();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="flex items-center gap-2.5">
      <ThemeToggle />
      {mounted && user ? (
        <Button
          asChild
          className="rounded-xl px-5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold shadow-sm hover:from-indigo-700 hover:to-violet-700"
        >
          <Link href="/dashboard">
            <span>Dashboard</span>
            <ArrowRight className="ml-1.5 h-4 w-4" />
          </Link>
        </Button>
      ) : (
        <>
          <Button
            asChild
            variant="ghost"
            className="hidden sm:inline-flex text-sm font-semibold text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
          >
            <Link href="/login">Log In</Link>
          </Button>
          <Button
            asChild
            className="rounded-xl px-5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold shadow-sm hover:from-indigo-700 hover:to-violet-700"
          >
            <Link href="/signup">
              <span>Start Free</span>
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
        </>
      )}
    </div>
  );
}
