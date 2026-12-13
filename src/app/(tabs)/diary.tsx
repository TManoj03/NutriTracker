import { router } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { DateSelector } from '@/components/DateSelector';
import { DashboardSkeleton } from '@/components/Skeleton';
import { ErrorState } from '@/components/StateViews';
import { Spacing } from '@/constants/theme';
import { MealSectionCard } from '@/features/diary/MealSectionCard';
import { useTheme } from '@/hooks/use-theme';
import {
  useDailyDiary,
  useDeleteMealLogMutation,
  useDuplicateMealMutation,
} from '@/hooks/useDailyDiary';
import { useUserProfile } from '@/hooks/useUserProfile';
import { useAppStore } from '@/store/useAppStore';
import { MealLogEntry, MealType } from '@/types/nutrition';
import { toDateKey } from '@/utils/date';
import { MEAL_TYPE_LABELS, MEAL_TYPE_ORDER } from '@/utils/format';

export default function DiaryScreen() {
  const colors = useTheme();
  const { selectedDate, shiftSelectedDate, resetToToday, setActiveMealType } =
    useAppStore();

  const { data: profile } = useUserProfile();
  const { data: summary, isLoading, isError, refetch } = useDailyDiary(selectedDate);
  const deleteMeal = useDeleteMealLogMutation(selectedDate);
  const duplicateMeal = useDuplicateMealMutation();

  const handleAddFood = (mealType: MealType) => {
    setActiveMealType(mealType);
    router.push({ pathname: '/log-food', params: { mealType } });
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

  if (isError) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <ErrorState onRetry={() => refetch()} />
      </SafeAreaView>
    );
  }

  if (isLoading || !summary) {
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
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Food Diary</Text>
          <Button
            label="Add Food"
            size="sm"
            icon={<Plus size={16} color={colors.primaryText} />}
            onPress={() => handleAddFood('breakfast')}
          />
        </View>

        <DateSelector
          date={selectedDate}
          onPrev={() => shiftSelectedDate(-1)}
          onNext={() => shiftSelectedDate(1)}
          onResetToday={resetToToday}
        />

        <Card style={styles.summaryStrip}>
          <View style={styles.pill}>
            <Text style={[styles.pillValue, { color: colors.calories }]}>
              {summary.totals.calories}
            </Text>
            <Text style={[styles.pillLabel, { color: colors.textSecondary }]}>
              / {profile?.calorieTarget ?? 2100} kcal
            </Text>
          </View>
          <View style={styles.pill}>
            <Text style={[styles.pillValue, { color: colors.protein }]}>
              {summary.totals.protein}g
            </Text>
            <Text style={[styles.pillLabel, { color: colors.textSecondary }]}>
              Protein
            </Text>
          </View>
          <View style={styles.pill}>
            <Text style={[styles.pillValue, { color: colors.carbs }]}>
              {summary.totals.carbs}g
            </Text>
            <Text style={[styles.pillLabel, { color: colors.textSecondary }]}>
              Carbs
            </Text>
          </View>
          <View style={styles.pill}>
            <Text style={[styles.pillValue, { color: colors.fat }]}>
              {summary.totals.fat}g
            </Text>
            <Text style={[styles.pillLabel, { color: colors.textSecondary }]}>
              Fat
            </Text>
          </View>
        </Card>

        {MEAL_TYPE_ORDER.map((mealType) => (
          <MealSectionCard
            key={mealType}
            mealType={mealType}
            entries={summary.byMeal[mealType]}
            totalCalories={summary.mealCalories[mealType]}
            onAddFood={handleAddFood}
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  summaryStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  pill: {
    alignItems: 'center',
    gap: 2,
  },
  pillValue: {
    fontSize: 15,
    fontWeight: '800',
  },
  pillLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
});
