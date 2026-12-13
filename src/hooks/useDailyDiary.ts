import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { mealLogRepository } from '@/repositories/mealLogRepository';
import { diaryService } from '@/services/diaryService';
import { FoodItem, MealLogEntry, MealType, QuantityUnit } from '@/types/nutrition';

import { queryKeys } from './queryKeys';

export function useDailyDiary(date: string) {
  return useQuery({
    queryKey: queryKeys.dailySummary(date),
    queryFn: () => diaryService.getDailySummary(date),
  });
}

export function useMealLogById(id: string) {
  return useQuery({
    queryKey: queryKeys.mealLog(id),
    queryFn: () => mealLogRepository.getById(id),
    enabled: Boolean(id),
  });
}

export function useLogFoodMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: {
      date: string;
      mealType: MealType;
      food: FoodItem;
      quantity: number;
      quantityUnit: QuantityUnit;
    }) => diaryService.logFood(params),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.dailySummary(variables.date) });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
  });
}

export function useUpdateMealLogMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: {
      id: string;
      date: string;
      mealType: MealType;
      quantityGrams: number;
      servingsCount: number;
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
      fiber: number;
    }) =>
      mealLogRepository.update(params.id, {
        mealType: params.mealType,
        quantityGrams: params.quantityGrams,
        servingsCount: params.servingsCount,
        calories: params.calories,
        protein: params.protein,
        carbs: params.carbs,
        fat: params.fat,
        fiber: params.fiber,
      }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.dailySummary(variables.date) });
      queryClient.invalidateQueries({ queryKey: queryKeys.mealLog(variables.id) });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
  });
}

export function useDuplicateMealMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: {
      sourceEntries: MealLogEntry[];
      targetDate: string;
      targetMealType: MealType;
    }) => diaryService.duplicateMeal(params),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.dailySummary(variables.targetDate),
      });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
  });
}

export function useDeleteMealLogMutation(_date?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => mealLogRepository.deleteById(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['daily-summary'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
  });
}
