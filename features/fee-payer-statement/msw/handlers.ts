/**
 * Offline tool — there is nothing to mock.
 *
 * Pasted records stay in memory. A request leaving this slice would be a bug
 * rather than something to intercept.
 */
export const handlers = [] as const;
