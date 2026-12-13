export const queryKeys = {
  dailySummary: (date: string) => ['daily-summary', date] as const,
  mealLog: (id: string) => ['meal-log', id] as const,
  foods: (query: string, category: string) => ['foods', query, category] as const,
  foodById: (id: string) => ['food', id] as const,
  profile: ['user-profile'] as const,
  weightLogs: ['weight-logs'] as const,
  analytics: (days: number) => ['analytics', days] as const,
};
