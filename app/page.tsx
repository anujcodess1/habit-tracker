import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';
import { LandingNavAuth } from '@/components/landing/landing-nav-auth';
import {
  Sparkles,
  Flame,
  BarChart3,
  Calendar,
  Bell,
  Shield,
  ArrowRight,
  Target,
  Check,
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#090d16] dark:text-slate-100 selection:bg-indigo-500 selection:text-white">
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/80 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#090d16]/80">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 text-white shadow-md shadow-indigo-500/25 transition-transform group-hover:scale-105">
              <Sparkles className="h-5 w-5" />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white">
              Habit<span className="text-indigo-600 dark:text-indigo-400">Flow</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#features" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              How It Works
            </a>
            <a href="#features" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Analytics
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <LandingNavAuth />
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden pt-16 pb-20 sm:pt-24 sm:pb-32">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-indigo-500/15 dark:bg-indigo-600/20 blur-[130px] rounded-full pointer-events-none" />
        <div className="absolute top-1/4 right-1/4 w-[400px] h-[250px] bg-violet-500/15 dark:bg-violet-600/20 blur-[110px] rounded-full pointer-events-none" />

        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 text-center space-y-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50/80 px-4 py-1.5 text-xs font-semibold text-indigo-700 dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-indigo-300 shadow-2xs backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
            <span>Habit Tracking SaaS</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
            Build better habits. <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-500 bg-clip-text text-transparent dark:from-indigo-400 dark:via-violet-400 dark:to-indigo-300">
              One day at a time.
            </span>
          </h1>

          <p className="mx-auto max-w-2xl text-base sm:text-xl text-slate-600 dark:text-slate-400 leading-relaxed">
            The habit tracker with streaks, precision scheduling,
            in-depth analytics, and effortless daily completion. Transform your routine today.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
            <Button
              asChild
              size="lg"
              className="w-full sm:w-auto rounded-2xl px-8 h-13 bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 text-white font-bold shadow-lg shadow-indigo-500/25 hover:from-indigo-700 hover:to-violet-700 hover:shadow-xl transition-all"
            >
              <Link href="/signup">
                <span>Start Tracking Free</span>
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>

            <Button
              asChild
              size="lg"
              variant="outline"
              className="w-full sm:w-auto rounded-2xl px-8 h-13 border-slate-300 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-semibold"
            >
              <Link href="/login">View Live Demo</Link>
            </Button>
          </div>

          <div className="pt-10 sm:pt-14">
            <div className="rounded-3xl border border-slate-200/80 bg-white/70 p-3 sm:p-5 shadow-2xl backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-900/70 max-w-4xl mx-auto">
              <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4 sm:p-6 text-left dark:border-slate-800/60 dark:bg-[#0e1424]/90 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200/60 dark:border-slate-800 pb-4">
                  <div>
                    <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase">
                      Today's Routine
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      Good morning, Alex 🌱
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-600 dark:text-amber-400 border border-amber-500/20">
                      <Flame className="h-3.5 w-3.5 fill-amber-500" /> 14 Day Streak
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-50/30 dark:bg-emerald-950/20">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                        <Check className="h-5 w-5 stroke-[3]" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm line-through text-slate-500 dark:text-slate-400">
                          Drink 8 glasses of water
                        </p>
                        <span className="text-[11px] text-slate-400">Health • 8/8 glasses completed</span>
                      </div>
                    </div>
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-white font-bold">
                      <Check className="h-4 w-4 stroke-[3]" />
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-600 dark:text-indigo-400">
                        <Sparkles className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-slate-900 dark:text-white">
                          Morning meditation (10 min)
                        </p>
                        <span className="text-[11px] text-slate-400">Mindfulness • Scheduled daily</span>
                      </div>
                    </div>
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-slate-300 dark:border-slate-700 text-slate-400">
                      <Check className="h-4 w-4" />
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/20 text-violet-600 dark:text-violet-400">
                        <Target className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-slate-900 dark:text-white">
                          Read 20 pages
                        </p>
                        <span className="text-[11px] text-slate-400">Study • 15/20 pages (75%)</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
                      <span className="px-2 text-xs font-bold">15 / 20</span>
                      <div className="h-6 w-6 rounded bg-indigo-600 text-white flex items-center justify-center text-xs">
                        +
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="py-20 border-t border-slate-200/80 dark:border-slate-800/80 bg-white/50 dark:bg-slate-900/30">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-12">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Features
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Everything you need to stay consistent
            </h2>
            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400">
              Designed to help you form long-term daily routines.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-3xl border border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-900 shadow-xs space-y-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                <Flame className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Intelligent Streaks
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Streaks adapt to custom schedules and off-days without penalizing you. Track active streaks, longest streaks, and milestone records.
              </p>
            </div>

            <div className="p-6 rounded-3xl border border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-900 shadow-xs space-y-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400">
                <BarChart3 className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Visual Analytics & Charts
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Uncover your consistency with completion trend area charts, day-of-week heatmaps, and category breakdowns.
              </p>
            </div>

            <div className="p-6 rounded-3xl border border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-900 shadow-xs space-y-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                <Calendar className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Monthly Interactive Calendar
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Inspect your history by date, view perfect 100% days, and log retroactive completions directly from the calendar inspector.
              </p>
            </div>

            <div className="p-6 rounded-3xl border border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-900 shadow-xs space-y-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-600 dark:bg-cyan-950/60 dark:text-cyan-400">
                <Target className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Yes/No & Quantity Targets
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Whether checking off meditation or logging 8 glasses of water, 10,000 steps, or 30 book pages, HabitFlow handles both seamlessly.
              </p>
            </div>

            <div className="p-6 rounded-3xl border border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-900 shadow-xs space-y-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                <Bell className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Reminders & Timezones
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Configure reminder notifications per habit and set your local timezone for accurate daily schedule calculation.
              </p>
            </div>

            <div className="p-6 rounded-3xl border border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-900 shadow-xs space-y-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
                <Shield className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Secure & Fast
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Your private habit data is protected with secure password hashing and authenticated session cookies.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-12">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Workflow
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              How It Works
            </h2>
            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400">
              Four simple steps to turn aspirations into lifelong rituals.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Create a Habit',
                desc: 'Define your habit name, icon, custom color, category, and weekly schedule.',
              },
              {
                step: '02',
                title: 'Complete Daily',
                desc: 'Check off habits or increment numerical counts with one click from your dashboard.',
              },
              {
                step: '03',
                title: 'Build Your Streak',
                desc: 'Watch your fire streak grow as you show up consistently every scheduled day.',
              },
              {
                step: '04',
                title: 'Analyze Progress',
                desc: 'Review monthly charts and leaderboard stats to optimize your consistency.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="relative p-6 rounded-3xl border border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-900 shadow-xs space-y-2"
              >
                <span className="text-3xl font-black text-indigo-600/30 dark:text-indigo-400/20">
                  {item.step}
                </span>
                <h4 className="text-base font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 border-t border-slate-200/80 dark:border-slate-800/80">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="relative rounded-3xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-800 p-8 sm:p-14 text-center text-white shadow-2xl overflow-hidden">
            <div className="relative space-y-6 max-w-xl mx-auto">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                Ready to take control of your daily routines?
              </h2>
              <p className="text-sm sm:text-base text-indigo-100 leading-relaxed">
                Join HabitFlow today and build unbreakable habits.
              </p>
              <Button
                asChild
                size="lg"
                className="rounded-2xl px-9 h-13 bg-white text-indigo-700 font-bold shadow-lg hover:bg-indigo-50 hover:text-indigo-800 text-base"
              >
                <Link href="/signup">
                  <span>Get Started for Free</span>
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 dark:border-slate-800 py-12 bg-white dark:bg-slate-900/60 text-xs text-slate-500 dark:text-slate-400">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-tr from-indigo-600 to-violet-500 text-white shadow-xs">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="font-bold text-sm text-slate-900 dark:text-white">
              HabitFlow
            </span>
          </div>

          <div className="flex items-center gap-6">
            <a href="#features" className="hover:underline">
              Features
            </a>
            <a href="#how-it-works" className="hover:underline">
              How it works
            </a>
            <Link href="/login" className="hover:underline">
              Log In
            </Link>
            <Link href="/signup" className="hover:underline">
              Sign Up
            </Link>
          </div>

          <p className="text-slate-400">
            © 2026 HabitFlow.
          </p>
        </div>
      </footer>
    </div>
  );
}
