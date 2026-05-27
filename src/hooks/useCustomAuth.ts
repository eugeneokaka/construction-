"use client";

import { useState, useEffect, useMemo, useCallback } from "react";

export function useCustomAuth() {
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // In a real application, you might fetch this from an HTTP-only cookie,
    // or validate it against your custom auth server before setting it.
    // For now, we look for it in localStorage.
    const storedToken = localStorage.getItem("custom_jwt_token");
    if (storedToken) {
      setToken(storedToken);
    }
    setIsLoading(false);
  }, []);

  const fetchAccessToken = useCallback(
    async ({ forceRefreshToken }: { forceRefreshToken: boolean }) => {
      // If forceRefreshToken is true, you would typically call your auth server
      // to get a new token. For now, we return the cached token.
      return token;
    },
    [token]
  );

  return useMemo(
    () => ({
      isLoading,
      isAuthenticated: !!token,
      fetchAccessToken,
    }),
    [isLoading, token, fetchAccessToken]
  );
}
