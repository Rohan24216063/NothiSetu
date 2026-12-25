"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  createInitialDatabase,
  type DemoDatabase,
} from "@/lib/mock-store";
import type { AuthChallenge, AuthSession } from "@/lib/types";

const DB_KEY = "nothisetu_demo_db_v1";
const SESSION_KEY = "nothisetu_demo_session_v1";
const CHALLENGE_KEY = "nothisetu_demo_challenge_v1";

interface PortalContextValue {
  db: DemoDatabase;
  hydrated: boolean;
  session: AuthSession | null;
  challenge: AuthChallenge | null;
  updateDb: (updater: (prev: DemoDatabase) => DemoDatabase) => void;
  setSession: (session: AuthSession | null) => void;
  setChallenge: (challenge: AuthChallenge | null) => void;
  logout: () => void;
  resetDemoData: () => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export function PortalProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DemoDatabase>(() => createInitialDatabase());
  const [session, setSessionState] = useState<AuthSession | null>(null);
  const [challenge, setChallengeState] = useState<AuthChallenge | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const savedDb = window.localStorage.getItem(DB_KEY);
        if (savedDb) {
          setDb(JSON.parse(savedDb) as DemoDatabase);
        }
        const savedSession = window.localStorage.getItem(SESSION_KEY);
        if (savedSession) {
          setSessionState(JSON.parse(savedSession) as AuthSession);
        }
        const savedChallenge = window.sessionStorage.getItem(CHALLENGE_KEY);
        if (savedChallenge) {
          setChallengeState(JSON.parse(savedChallenge) as AuthChallenge);
        }
      } catch {
        // ignore storage errors
      } finally {
        setHydrated(true);
      }
    });
  }, []);

  const updateDb = useCallback((updater: (prev: DemoDatabase) => DemoDatabase) => {
    setDb((prev) => {
      const next = updater(prev);
      try {
        window.localStorage.setItem(DB_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const setSession = useCallback((next: AuthSession | null) => {
    setSessionState(next);
    try {
      if (next) {
        window.localStorage.setItem(SESSION_KEY, JSON.stringify(next));
      } else {
        window.localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // ignore
    }
  }, []);

  const setChallenge = useCallback((next: AuthChallenge | null) => {
    setChallengeState(next);
    try {
      if (next) {
        window.sessionStorage.setItem(CHALLENGE_KEY, JSON.stringify(next));
      } else {
        window.sessionStorage.removeItem(CHALLENGE_KEY);
      }
    } catch {
      // ignore
    }
  }, []);

  const logout = useCallback(() => {
    setSession(null);
    setChallenge(null);
  }, [setSession, setChallenge]);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialDatabase();
    setDb(fresh);
    try {
      window.localStorage.setItem(DB_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
  }, []);

  const value = useMemo(
    () => ({
      db,
      hydrated,
      session,
      challenge,
      updateDb,
      setSession,
      setChallenge,
      logout,
      resetDemoData,
    }),
    [db, hydrated, session, challenge, updateDb, setSession, setChallenge, logout, resetDemoData],
  );

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) {
    throw new Error("usePortal must be used within PortalProvider");
  }
  return ctx;
}
