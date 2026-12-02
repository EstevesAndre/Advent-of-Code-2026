export const lines = (input: string): string[] => input.trim() ? input.trim().split(/\r?\n/) : [];

export const numbers = (input: string): number[] => input.trim() ? input.trim().split(/\s+/).map(Number) : [];
