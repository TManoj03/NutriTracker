import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { profileRepository } from '@/repositories/profileRepository';
import { analyticsService } from '@/services/analyticsService';
import { UserProfile } from '@/types/nutrition';

import { queryKeys } from './queryKeys';

export function useUserProfile() {
  return useQuery({
    queryKey: queryKeys.profile,
    queryFn: () => profileRepository.get(),
  });
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (profile: Omit<UserProfile, 'id' | 'updatedAt'>) =>
      profileRepository.update(profile),
    onSuccess: (updatedProfile) => {
      queryClient.setQueryData(queryKeys.profile, updatedProfile);
      queryClient.invalidateQueries({ queryKey: queryKeys.profile });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
  });
}

export function useAnalytics(days: number, calorieTarget: number) {
  return useQuery({
    queryKey: [...queryKeys.analytics(days), calorieTarget],
    queryFn: () => analyticsService.getOverview(days, calorieTarget),
  });
}
