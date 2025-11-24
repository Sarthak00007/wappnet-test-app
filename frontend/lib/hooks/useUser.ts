"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { useEffect, useState, useMemo } from "react";
import { usersApi } from "../api";

// Query keys
export const userKeys = {
  all: ["users"] as const,
  profile: () => [...userKeys.all, "profile"] as const,
};

// Get user profile
export function useUser() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  
  // Track if component is mounted (to avoid SSR issues)
  useEffect(() => {
    setMounted(true);
  }, []);

  // Check if we're on a public route - use useMemo to ensure stable reference
  const isPublicRoute = useMemo(() => {
    if (!pathname) return true; // Don't enable if pathname is not available yet
    return pathname === '/login' || pathname === '/register' || pathname === '/';
  }, [pathname]);

  // Determine if query should be enabled
  // Only enable if: mounted, not on public route, and pathname is available
  const shouldEnableQuery = mounted && !isPublicRoute && pathname !== null && pathname !== '/';

  return useQuery({
    queryKey: userKeys.profile(),
    queryFn: () => usersApi.getProfile(),
    enabled: shouldEnableQuery, // Only fetch if mounted and not on public route
    retry: (failureCount, error: any) => {
      // Don't retry on 429 (Too Many Requests) or 401 (Unauthorized) errors
      if (error?.response?.status === 429 || error?.response?.status === 401) {
        return false;
      }
      // Retry up to 1 time for other errors
      return failureCount < 1;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
    staleTime: 5 * 60 * 1000, // 5 minutes - data is fresh for 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes - keep in cache for 10 minutes (formerly cacheTime)
    refetchOnMount: true, // Refetch on mount to get fresh data after login (respects enabled flag)
    refetchOnWindowFocus: false, // Don't refetch on window focus
    refetchOnReconnect: false, // Don't refetch on reconnect
  });
}

// Hook to refresh user profile
export function useRefreshUser() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: userKeys.profile() });
}
