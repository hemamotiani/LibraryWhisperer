import type { Session } from '@supabase/supabase-js';
import { createContext, PropsWithChildren, useContext, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

type AuthContextValue = {
  isLoading: boolean;
  isProfileLoading: boolean;
  refreshProfile: () => Promise<void>;
  session: Session | null;
  tasteProfile: string | null;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [tasteProfile, setTasteProfile] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setIsLoading(false);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setIsLoading(false);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  async function refreshProfile() {
    if (!session) {
      setTasteProfile(null);
      setIsProfileLoading(false);
      return;
    }

    setIsProfileLoading(true);
    const { data, error } = await supabase
      .from('profiles')
      .select('taste_profile')
      .eq('id', session.user.id)
      .maybeSingle();

    if (error) {
      console.error('Could not load profile:', error.message);
      setTasteProfile(null);
    } else {
      setTasteProfile(data?.taste_profile ?? null);
    }
    setIsProfileLoading(false);
  }

  useEffect(() => {
    void refreshProfile();
    // Reload whenever the signed-in user changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user.id]);

  return (
    <AuthContext.Provider
      value={{ isLoading, isProfileLoading, refreshProfile, session, tasteProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);

  if (!value) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return value;
}
