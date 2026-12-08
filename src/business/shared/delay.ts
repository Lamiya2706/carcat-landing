/** Resolves after `ms` milliseconds; mock services use it to feel like a network call. */
export const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
