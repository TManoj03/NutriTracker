import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card } from '@/components/Card';
import { Radius, Spacing } from '@/constants/theme';
import { CalorieChartCard, WeightChartCard } from '@/features/analytics/ChartsSection';
import { WeightTrackerCard } from '@/features/weight/WeightTrackerCard';
import { useTheme } from '@/hooks/use-theme';
import { useAnalytics, useUserProfile } from '@/hooks/useUserProfile';
import { useWeightProgress } from '@/hooks/useWeightProgress';
import { WeightLogFormValues } from '@/schemas/forms';
import { useAppStore } from '@/store/useAppStore';
import { toDateKey } from '@/utils/date';
import { formatWater } from '@/utils/format';

export default function AnalyticsScreen() {
  const colors = useTheme();
  const { analyticsRangeDays, setAnalyticsRangeDays } = useAppStore();
  const { data: profile, isLoading: profileLoading } = useUserProfile();
  const { data: analytics, isLoading: analyticsLoading } = useAnalytics(
    analyticsRangeDays,
    profile?.calorieTarget ?? 2000
  );
  const { weightQuery, addWeight, deleteWeight } = useWeightProgress();

  const handleAddWeight = async (values: WeightLogFormValues) => {
    await addWeight.mutateAsync({
      date: toDateKey(),
      weightKg: values.weightKg,
      note: values.note || undefined,
    });
  };

  if (profileLoading || analyticsLoading || !profile || !analytics) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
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
          <Text style={[styles.title, { color: colors.text }]}>Progress</Text>
          <View
            style={[
              styles.rangeToggle,
              { backgroundColor: colors.backgroundElement },
            ]}>
            {([7, 14] as const).map((days) => {
              const active = analyticsRangeDays === days;
              return (
                <Pressable
                  key={days}
                  onPress={() => setAnalyticsRangeDays(days)}
                  style={[
                    styles.rangeBtn,
                    active && { backgroundColor: colors.card },
                  ]}>
                  <Text
                    style={[
                      styles.rangeText,
                      { color: active ? colors.text : colors.textSecondary },
                    ]}>
                    {days}D
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.kpiRow}>
          <Card style={styles.kpiCard}>
            <Text style={[styles.kpiLabel, { color: colors.textSecondary }]}>
              Avg Calories
            </Text>
            <Text style={[styles.kpiValue, { color: colors.calories }]}>
              {analytics.averageCalories} kcal
            </Text>
          </Card>
          <Card style={styles.kpiCard}>
            <Text style={[styles.kpiLabel, { color: colors.textSecondary }]}>
              Avg Protein
            </Text>
            <Text style={[styles.kpiValue, { color: colors.protein }]}>
              {analytics.averageProtein} g
            </Text>
          </Card>
        </View>

        <View style={styles.kpiRow}>
          <Card style={styles.kpiCard}>
            <Text style={[styles.kpiLabel, { color: colors.textSecondary }]}>
              Avg Water
            </Text>
            <Text style={[styles.kpiValue, { color: colors.water }]}>
              {formatWater(analytics.averageWaterMl)}
            </Text>
          </Card>
          <Card style={styles.kpiCard}>
            <Text style={[styles.kpiLabel, { color: colors.textSecondary }]}>
              Days On Target
            </Text>
            <Text style={[styles.kpiValue, { color: colors.primary }]}>
              {analytics.daysOnTrack} / {analyticsRangeDays}
            </Text>
          </Card>
        </View>

        <CalorieChartCard
          data={analytics.dailyPoints}
          calorieTarget={profile.calorieTarget}
        />

        <WeightChartCard
          data={analytics.weightPoints}
          targetWeightKg={profile.targetWeightKg}
        />

        <WeightTrackerCard
          currentWeightKg={profile.currentWeightKg}
          targetWeightKg={profile.targetWeightKg}
          logs={weightQuery.data ?? []}
          onAddWeight={handleAddWeight}
          onDeleteWeight={(id) => deleteWeight.mutate(id)}
          isSubmitting={addWeight.isPending}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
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
  rangeToggle: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: Radius.full,
    gap: 2,
  },
  rangeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  rangeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  kpiRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  kpiCard: {
    flex: 1,
    gap: 4,
    paddingVertical: 12,
  },
  kpiLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  kpiValue: {
    fontSize: 18,
    fontWeight: '800',
  },
});
