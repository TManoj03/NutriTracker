import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { foodRepository } from '@/repositories/foodRepository';
import { FoodCategory, FoodItem } from '@/types/nutrition';

import { queryKeys } from './queryKeys';

export function useFoodCatalog(
  query: string,
  category: FoodCategory | 'all' | 'favorites'
) {
  return useQuery({
    queryKey: queryKeys.foods(query, category),
    queryFn: () => foodRepository.search({ query, category }),
  });
}

export function useCreateCustomFoodMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      input: Omit<FoodItem, 'id' | 'isCustom' | 'isFavorite' | 'createdAt'>
    ) => foodRepository.createCustom(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['foods'] });
    },
  });
}

export function useToggleFavoriteFoodMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, isFavorite }: { id: string; isFavorite: boolean }) =>
      foodRepository.toggleFavorite(id, isFavorite),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['foods'] });
    },
  });
}
