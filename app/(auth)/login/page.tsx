'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { apiClient } from '@/lib/api-client';
import { useAuth } from '@/components/providers/auth-provider';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Sparkles, Lock, Mail, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/dashboard';
  const { setUserSession } = useAuth();

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setErrorMessage('Please enter both email and password.');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      const data = await apiClient.auth.login({
        email: email.trim(),
        password,
      });

      if (data.user) {
        setUserSession(
          {
            id: data.user.id,
            email: data.user.email,
            user_metadata: {
              full_name: data.profile?.full_name || undefined,
              username: data.profile?.username || undefined,
            },
          },
          data.profile
        );

        toast.success('Welcome back to HabitFlow! 🌱');
        router.push(redirect);
        router.refresh();
      }
    } catch (err: any) {
      console.error('Login error:', err);
      setErrorMessage(err.message || 'Invalid email or password.');
      toast.error('Authentication failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="border-slate-200/80 bg-white/95 backdrop-blur-md shadow-xl dark:border-slate-800/80 dark:bg-slate-900/95 rounded-3xl">
      <CardHeader className="space-y-1 pb-4">
        <CardTitle className="text-xl font-bold text-center">Welcome Back</CardTitle>
        <CardDescription className="text-center">
          Enter your account credentials to access your dashboard.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleLogin} className="space-y-4">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700 dark:bg-rose-950/40 dark:border-rose-900 dark:text-rose-300 leading-relaxed">
              {errorMessage}
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Email Address
            </label>
            <div className="relative mt-1">
              <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <Input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="pl-10 rounded-xl"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Password
              </label>
            </div>
            <div className="relative mt-1">
              <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="pl-10 pr-10 rounded-xl"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            isLoading={isLoading}
            className="w-full rounded-xl py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold shadow-md hover:from-indigo-700 hover:to-violet-700"
          >
            <span>Sign In</span>
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </form>
      </CardContent>
      <CardFooter className="flex flex-col space-y-2 border-t border-slate-100 pt-4 text-center dark:border-slate-800/80">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Don't have an account yet?{' '}
          <Link
            href="/signup"
            className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
          >
            Create an account
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50/40 dark:from-[#090d16] dark:via-indigo-950/20 dark:to-[#0b0f19]">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 text-white shadow-md shadow-indigo-500/25 transition-transform group-hover:scale-105">
              <Sparkles className="h-5 w-5" />
            </div>
            <span className="font-extrabold text-2xl tracking-tight text-slate-900 dark:text-white">
              Habit<span className="text-indigo-600 dark:text-indigo-400">Flow</span>
            </span>
          </Link>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Sign in to track your streaks and daily progress
          </p>
        </div>

        <React.Suspense fallback={<div className="h-96 rounded-3xl bg-white/50 dark:bg-slate-900/50 animate-pulse" />}>
          <LoginForm />
        </React.Suspense>
      </div>
    </div>
  );
}
