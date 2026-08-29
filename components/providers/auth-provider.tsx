'use client';

import * as React from 'react';
import { apiClient } from '@/lib/api-client';
import { Profile, UserSettings } from '@/types/database';
import { useRouter } from 'next/navigation';

export interface AuthUser {
  id: string;
  email: string;
  user_metadata?: {
    full_name?: string;
    username?: string;
    avatar_url?: string;
  };
}

interface AuthContextType {
  user: AuthUser | null;
  profile: Profile | null;
  settings: UserSettings | null;
  isLoading: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  setUserSession: (user: AuthUser, profile: Profile | null) => void;
  updateProfileState: (updated: Partial<Profile>) => void;
  updateSettingsState: (updated: Partial<UserSettings>) => void;
}

const AuthContext = React.createContext<AuthContextType>({
  user: null,
  profile: null,
  settings: null,
  isLoading: true,
  signOut: async () => {},
  refreshProfile: async () => {},
  setUserSession: () => {},
  updateProfileState: () => {},
  updateSettingsState: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [profile, setProfile] = React.useState<Profile | null>(null);
  const [settings, setSettings] = React.useState<UserSettings | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const router = useRouter();

  const fetchSession = React.useCallback(async () => {
    try {
      const data = await apiClient.auth.me();
      if (data.user) {
        setUser({
          id: data.user.id,
          email: data.user.email,
          user_metadata: {
            full_name: data.profile?.full_name || '',
            username: data.profile?.username || '',
            avatar_url: data.profile?.avatar_url || '',
          },
        });
        setProfile(data.profile);
        setSettings(data.settings);
      } else {
        setUser(null);
        setProfile(null);
        setSettings(null);
      }
    } catch {
      setUser(null);
      setProfile(null);
      setSettings(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  const signOut = async () => {
    try {
      await apiClient.auth.logout();
      setUser(null);
      setProfile(null);
      setSettings(null);
      router.push('/login');
      router.refresh();
    } catch (err) {
      console.error('Error signing out:', err);
    }
  };

  const refreshProfile = async () => {
    await fetchSession();
  };

  const setUserSession = (newUser: AuthUser, newProfile: Profile | null) => {
    setUser(newUser);
    setProfile(newProfile);
  };

  const updateProfileState = (updated: Partial<Profile>) => {
    setProfile((prev) => (prev ? { ...prev, ...updated } : null));
  };

  const updateSettingsState = (updated: Partial<UserSettings>) => {
    setSettings((prev) => (prev ? { ...prev, ...updated } : null));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        settings,
        isLoading,
        signOut,
        refreshProfile,
        setUserSession,
        updateProfileState,
        updateSettingsState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
