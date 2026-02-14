/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Stub API module. Run `npx convex dev` to generate real types.
 */
export const api: any = new Proxy(
  {},
  {
    get: (_target, prop) =>
      new Proxy(
        {},
        {
          get: (_t, method) => `${String(prop)}.${String(method)}` as any,
        }
      ),
  }
);

export const internal: any = api;
