"use client";

import { useEffect } from "react";
import { checkSession, getMe } from "@/lib/api/clientApi";
import { useAuthStore } from "@/lib/store/authStore";

interface AuthProviderProps {
  children: React.ReactNode;
}

export default function AuthProvider({ children }: AuthProviderProps) {
  const setUser = useAuthStore((state) => state.setUser);
  const clearIsAuthenticated = useAuthStore(
    (state) => state.clearIsAuthenticated,
  );

  useEffect(() => {
    let isMounted = true;

    const initAuth = async () => {
      try {
        const sessionUser = await checkSession();
        if (!sessionUser) {
          if (isMounted) {
            clearIsAuthenticated();
          }
          return;
        }

        const currentUser = await getMe();
        if (isMounted) {
          setUser(currentUser);
        }
      } catch {
        if (isMounted) {
          clearIsAuthenticated();
        }
      }
    };

    void initAuth();

    return () => {
      isMounted = false;
    };
  }, [setUser, clearIsAuthenticated]);

  return <>{children}</>;
}
