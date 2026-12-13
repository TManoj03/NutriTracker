import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { weightRepository } from '@/repositories/weightRepository';

import { queryKeys } from './queryKeys';

export function useWeightProgress() {
  const queryClient = useQueryClient();

  const weightQuery = useQuery({
    queryKey: queryKeys.weightLogs,
    queryFn: () => weightRepository.getAll(30),
  });

  const addWeight = useMutation({
    mutationFn: (params: { date: string; weightKg: number; note?: string }) =>
      weightRepository.addWeight(params.date, params.weightKg, params.note),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.weightLogs });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      queryClient.invalidateQueries({ queryKey: ['daily-summary'] });
    },
  });

  const deleteWeight = useMutation({
    mutationFn: (id: string) => weightRepository.deleteById(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.weightLogs });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
  });

  return { weightQuery, addWeight, deleteWeight };
}
