'use client';

/**
 * Safe wrappers for Convex hooks that return undefined/noop
 * when no ConvexProvider is present (i.e., no CONVEX_URL configured).
 */

import { useQuery as convexUseQuery, useMutation as convexUseMutation } from 'convex/react';
import type { FunctionReference } from 'convex/server';

const hasConvex = !!(process.env.NEXT_PUBLIC_CONVEX_URL);

export function useSafeQuery(query: any, args?: any): any {
  if (!hasConvex) return undefined;
  // eslint-disable-next-line react-hooks/rules-of-hooks
  return convexUseQuery(query, args ?? {});
}

export function useSafeMutation(mutation: any): any {
  if (!hasConvex) {
    return async (..._args: any[]) => {
      console.warn('Convex not configured, mutation skipped');
    };
  }
  // eslint-disable-next-line react-hooks/rules-of-hooks
  return convexUseMutation(mutation);
}
