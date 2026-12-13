import { router, useFocusEffect } from 'expo-router';
import { Plus, Scale } from 'lucide-react-native';
import { useCallback } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { DateSelector } from '@/components/DateSelector';
import { NutriLogo } from '@/components/NutriLogo';
import { DashboardSkeleton } from '@/components/Skeleton';
import { ErrorState } from '@/components/StateViews';
import { Spacing } from '@/constants/theme';
import { CalorieSummaryCard } from '@/features/dashboard/CalorieSummaryCard';
import { QuickSouthIndianCard } from '@/features/dashboard/QuickSouthIndianCard';
import { WaterTrackerCard } from '@/features/dashboard/WaterTrackerCard';
import { MealSectionCard } from '@/features/diary/MealSectionCard';
import { useTheme } from '@/hooks/use-theme';
import {
  useDailyDiary,
  useDeleteMealLogMutation,
  useDuplicateMealMutation,
  useLogFoodMutation,
} from '@/hooks/useDailyDiary';
import { useFoodCatalog } from '@/hooks/useFoodCatalog';
import { useUserProfile } from '@/hooks/useUserProfile';
import { useWaterTracker } from '@/hooks/useWaterTracker';
import { useAppStore } from '@/store/useAppStore';
import { FoodItem, MealLogEntry, MealType } from '@/types/nutrition';
import { toDateKey } from '@/utils/date';
import { MEAL_TYPE_LABELS, MEAL_TYPE_ORDER } from '@/utils/format';

function getCurrentMealSlot(): MealType {
  const hour = new Date().getHours();
  if (hour < 10) return 'breakfast';
  if (hour < 12) return 'morning_snack';
  if (hour < 15) return 'lunch';
  if (hour < 19) return 'evening_snack';
  return 'dinner';
}

export default function DashboardScreen() {
  const colors = useTheme();
  const { selectedDate, shiftSelectedDate, resetToToday, setActiveMealType } =
    useAppStore();

  const {
    data: profile,
    isLoading: profileLoading,
    isError: profileError,
    refetch: refetchProfile,
  } = useUserProfile();
  const {
    data: summary,
    isLoading: summaryLoading,
    isError: summaryError,
    refetch: refetchSummary,
  } = useDailyDiary(selectedDate);
  const { data: favoriteFoods = [] } = useFoodCatalog('', 'favorites');
  const { addWater, deleteWater } = useWaterTracker(selectedDate);
  const logFood = useLogFoodMutation();
  const deleteMeal = useDeleteMealLogMutation(selectedDate);
  const duplicateMeal = useDuplicateMealMutation();

  useFocusEffect(
    useCallback(() => {
      refetchProfile();
      refetchSummary();
    }, [refetchProfile, refetchSummary])
  );

  const handleOpenLogFood = (mealType: MealType = getCurrentMealSlot()) => {
    setActiveMealType(mealType);
    router.push({ pathname: '/log-food', params: { mealType } });
  };

  const handleQuickLog = (food: FoodItem) => {
    logFood.mutate({
      date: selectedDate,
      mealType: getCurrentMealSlot(),
      food,
      quantity: 1,
      quantityUnit: 'serving',
    });
  };

  const handleEditEntry = (entry: MealLogEntry) => {
    router.push({ pathname: '/edit-meal', params: { id: entry.id } });
  };

  const handleDuplicateMeal = (mealType: MealType, entries: MealLogEntry[]) => {
    const todayKey = toDateKey();
    Alert.alert(
      'Duplicate Meal',
      `Copy ${entries.length} item(s) from ${MEAL_TYPE_LABELS[mealType]} to Today's ${MEAL_TYPE_LABELS[mealType]}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Copy to Today',
          onPress: () =>
            duplicateMeal.mutate({
              sourceEntries: entries,
              targetDate: todayKey,
              targetMealType: mealType,
            }),
        },
      ]
    );
  };

  if (profileError || summaryError) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <ErrorState
          onRetry={() => {
            refetchProfile();
            refetchSummary();
          }}
        />
      </SafeAreaView>
    );
  }

  if (profileLoading || summaryLoading || !profile || !summary) {
    return (
      <SafeAreaView
        edges={['top']}
        style={[styles.safe, { backgroundColor: colors.background }]}>
        <DashboardSkeleton />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        <View style={styles.topHeader}>
          <NutriLogo size={40} subtitle={`Namaste, ${profile.name}`} />
          <Button
            label="Quick Add"
            size="sm"
            icon={<Plus size={16} color={colors.primaryText} />}
            onPress={() => handleOpenLogFood()}
          />
        </View>

        <DateSelector
          date={selectedDate}
          onPrev={() => shiftSelectedDate(-1)}
          onNext={() => shiftSelectedDate(1)}
          onResetToday={resetToToday}
        />

        <Animated.View entering={FadeInDown.duration(320)}>
          <CalorieSummaryCard totals={summary.totals} profile={profile} />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(50).duration(320)}>
          <WaterTrackerCard
            waterMl={summary.waterMl}
            targetMl={profile.waterTargetMl}
            logs={summary.waterLogs}
            onAddWater={(amount) => addWater.mutate(amount)}
            onUndoLast={(id) => deleteWater.mutate(id)}
            isBusy={addWater.isPending || deleteWater.isPending}
          />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(320)}>
          <Pressable
            onPress={() => router.push('/(tabs)/analytics')}
            accessibilityRole="button"
            accessibilityLabel="View weight progress">
            <Card style={styles.weightBanner}>
              <View style={styles.weightLeft}>
                <Scale size={18} color={colors.primary} />
                <View>
                  <Text style={[styles.weightTitle, { color: colors.text }]}>
                    Current Weight: {profile.currentWeightKg} kg
                  </Text>
                  <Text style={[styles.weightSub, { color: colors.textSecondary }]}>
                    Target Weight: {profile.targetWeightKg} kg • Tap for check-in
                  </Text>
                </View>
              </View>
            </Card>
          </Pressable>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(140).duration(320)}>
          <QuickSouthIndianCard
            foods={favoriteFoods}
            onQuickLog={handleQuickLog}
            onSeeAll={() => handleOpenLogFood()}
          />
        </Animated.View>

        <Text style={[styles.sectionHeader, { color: colors.text }]}>
          Today&apos;s Meals
        </Text>

        {MEAL_TYPE_ORDER.map((mealType) => (
          <MealSectionCard
            key={mealType}
            mealType={mealType}
            entries={summary.byMeal[mealType]}
            totalCalories={summary.mealCalories[mealType]}
            onAddFood={handleOpenLogFood}
            onEditEntry={handleEditEntry}
            onDeleteEntry={(id) => deleteMeal.mutate(id)}
            onDuplicateMeal={handleDuplicateMeal}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scroll: {
    padding: Spacing.three,
    gap: Spacing.three,
    paddingBottom: 32,
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 13,
    fontWeight: '500',
  },
  appTitle: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  weightBanner: {
    paddingVertical: 14,
  },
  weightLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  weightTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  weightSub: {
    fontSize: 12,
    marginTop: 2,
  },
  sectionHeader: {
    fontSize: 17,
    fontWeight: '800',
    marginTop: 4,
  },
});
