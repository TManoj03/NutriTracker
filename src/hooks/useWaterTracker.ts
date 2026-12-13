import { useMutation, useQueryClient } from '@tanstack/react-query';

import { waterRepository } from '@/repositories/waterRepository';

import { queryKeys } from './queryKeys';

export function useWaterTracker(date: string) {
  const queryClient = useQueryClient();

  const addWater = useMutation({
    mutationFn: (amountMl: number) => waterRepository.addWater(date, amountMl),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.dailySummary(date) });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
  });

  const deleteWater = useMutation({
    mutationFn: (id: string) => waterRepository.deleteById(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.dailySummary(date) });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
  });

  return { addWater, deleteWater };
}
