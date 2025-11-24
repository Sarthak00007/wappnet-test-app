'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactNode, useState } from 'react'

export function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () => {
      const client = new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 minute
            refetchOnMount: false, // Don't refetch if data exists
            refetchOnWindowFocus: false, // Don't refetch on window focus
            refetchOnReconnect: false, // Don't refetch on reconnect
            retry: (failureCount, error: any) => {
              // Don't retry on 429 (Too Many Requests) or 401 (Unauthorized) errors
              if (error?.response?.status === 429 || error?.response?.status === 401) {
                return false;
              }
              // Retry up to 1 time for other errors
              return failureCount < 1;
            },
            retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
          },
        },
      });
      
      // Store queryClient globally so API interceptor can access it
      if (typeof window !== 'undefined') {
        (window as any).__REACT_QUERY_CLIENT__ = client;
      }
      
      return client;
    }
  )

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

