import type { Habit, HabitCompletion, Profile, UserSettings } from '@/types/database';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'An error occurred with the request.');
  }

  return data as T;
}

export const apiClient = {
  auth: {
    signup: (payload: { fullName: string; email: string; password: string; username?: string }) =>
      request<{ user: { id: string; email: string }; profile: Profile; message: string }>('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    login: (payload: { email: string; password: string }) =>
      request<{ user: { id: string; email: string }; profile: Profile; message: string }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    logout: () =>
      request<{ message: string }>('/api/auth/logout', {
        method: 'POST',
      }),
    me: () =>
      request<{
        user: { id: string; email: string } | null;
        profile: Profile | null;
        settings: UserSettings | null;
      }>('/api/auth/me'),
  },
  habits: {
    list: (includeArchived = false) =>
      request<{ habits: Habit[] }>(`/api/habits?include_archived=${includeArchived}`),
    get: (id: string) => request<{ habit: Habit }>(`/api/habits/${id}`),
    create: (payload: Partial<Habit> | Partial<Habit>[]) =>
      request<{ habit?: Habit; habits?: Habit[] }>('/api/habits', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    update: (id: string, payload: Partial<Habit>) =>
      request<{ habit: Habit }>(`/api/habits/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    delete: (id: string) =>
      request<{ success: boolean; message: string }>(`/api/habits/${id}`, {
        method: 'DELETE',
      }),
  },
  completions: {
    list: (params?: { habitId?: string; startDate?: string; endDate?: string }) => {
      const query = new URLSearchParams();
      if (params?.habitId) query.set('habit_id', params.habitId);
      if (params?.startDate) query.set('start_date', params.startDate);
      if (params?.endDate) query.set('end_date', params.endDate);
      return request<{ completions: HabitCompletion[] }>(`/api/completions?${query.toString()}`);
    },
    record: (payload: { habit_id: string; completed_date: string; value?: number; notes?: string }) =>
      request<{ completion: HabitCompletion | null; action: string }>('/api/completions', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    delete: (habitId: string, date: string) =>
      request<{ success: boolean }>(`/api/completions?habit_id=${habitId}&date=${date}`, {
        method: 'DELETE',
      }),
  },
  profile: {
    update: (payload: Partial<Profile> & { currentPassword?: string; newPassword?: string }) =>
      request<{ profile: Profile; message: string }>('/api/profile', {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    delete: () =>
      request<{ success: boolean; message: string }>('/api/profile', {
        method: 'DELETE',
      }),
  },
  settings: {
    update: (payload: Partial<UserSettings>) =>
      request<{ settings: UserSettings; message: string }>('/api/settings', {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
  },
};
